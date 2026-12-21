import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  AppHistoryRecord,
  AppUpdateRecord,
  AutoControllerConfig,
  RoomDailyRewardRecord,
} from './types';

const app = initializeApp(firebaseConfig);

function createFirestoreClient() {
  if (typeof window !== 'undefined') {
    try {
      return initializeFirestore(
        app,
        {
          experimentalForceLongPolling: true,
          ignoreUndefinedProperties: true,
        },
        firebaseConfig.firestoreDatabaseId
      );
    } catch {
      // Fallback if Firestore instance was already initialized (e.g., HMR)
    }
  }
  return getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export const db = createFirestoreClient();
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function isOfflineOrUnavailableError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const msg =
    error instanceof Error
      ? error.message.toLowerCase()
      : String(error).toLowerCase();
  return (
    code === 'unavailable' ||
    msg.includes('the client is offline') ||
    msg.includes('could not reach cloud firestore backend') ||
    msg.includes('failed to get document because the client is offline')
  );
}

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    if (typeof window !== 'undefined') {
      window.addEventListener(
        'online',
        () => {
          void testConnection();
        },
        { once: true }
      );
    }
    return;
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      await waitMs(1500);
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (retryError) {
        if (
          isOfflineOrUnavailableError(retryError) &&
          (typeof navigator === 'undefined' || navigator.onLine !== false)
        ) {
          console.error('Please check your Firebase configuration.');
        }
      }
    }
  }
}

void testConnection();

export async function signInWithGoogleAccount(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function subscribeToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export interface CloudUserSnapshot {
  displayName: string;
  aishaId: string;
  city: string;
  country: string;
  coinBalance: number;
  diamondBalance: number;
  vipLevel: number;
  svipLevel: number;
  showOnlineStatus: boolean;
  blockedUserIds: string[];
  lastCheckInDate: string;
  referralCode: string;
  referredBy?: string;
  avatarUrl?: string;
}

export async function syncUserProfileToFirestore(
  user: User,
  payload: CloudUserSnapshot
): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  const safeId = user.uid.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId) return;
  const path = `users/${safeId}`;
  const docRef = doc(db, 'users', safeId);

  const sanitizedBlocked = payload.blockedUserIds
    .slice(0, 50)
    .map((id) => String(id).slice(0, 128));

  const safeAvatar =
    payload.avatarUrl && payload.avatarUrl.length <= 200000
      ? payload.avatarUrl
      : undefined;

  const baseFields: Record<string, unknown> = {
    ownerId: user.uid,
    displayName: (payload.displayName || 'Abir').slice(0, 64),
    aishaId:
      (payload.aishaId || '1000')
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 32) || '1000',
    city: (payload.city || 'Dhaka').slice(0, 64),
    country: (payload.country || 'Bangladesh').slice(0, 64),
    coinBalance: Math.max(0, Math.round(payload.coinBalance)),
    diamondBalance: Math.max(0, Math.round(payload.diamondBalance)),
    vipLevel: Math.max(1, Math.min(12, Math.round(payload.vipLevel))),
    svipLevel: Math.max(1, Math.min(12, Math.round(payload.svipLevel))),
    showOnlineStatus: Boolean(payload.showOnlineStatus),
    blockedUserIds: sanitizedBlocked,
    lastCheckInDate: (payload.lastCheckInDate || '').slice(0, 16),
    referralCode:
      (payload.referralCode || '1000')
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 32) || '1000',
    updatedAt: serverTimestamp(),
  };

  if (payload.referredBy) {
    baseFields.referredBy = payload.referredBy.slice(0, 32);
  }
  if (safeAvatar) {
    baseFields.avatarUrl = safeAvatar;
  }

  const runSync = async () => {
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      await setDoc(docRef, {
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    } else {
      const updatePayload = { ...baseFields };
      delete updatePayload.ownerId;
      delete updatePayload.aishaId;
      delete updatePayload.referralCode;
      await updateDoc(docRef, updatePayload);
    }
  };

  try {
    await runSync();
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      await waitMs(1500);
      try {
        await runSync();
        return;
      } catch (retryError) {
        if (isOfflineOrUnavailableError(retryError)) {
          // Transient mobile/network disconnect; App.tsx will re-sync on online event
          return;
        }
        handleFirestoreError(retryError, OperationType.WRITE, path);
      }
    }
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordReferralClaimInFirestore(
  user: User,
  referrerCode: string
): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }
  const cleanCode = referrerCode.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const cleanUid = user.uid.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
  if (!cleanCode || !cleanUid) return;
  const docId = `ref_${cleanUid}`;
  const path = `referrals/${docId}`;
  try {
    await setDoc(doc(db, 'referrals', docId), {
      referrerCode: cleanCode,
      referredUid: user.uid,
      rewardCoins: 100,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) {
      return;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function sanitizeIdField(val: string, fallback: string, maxLen = 32): string {
  const clean = val.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, maxLen);
  return clean || fallback;
}

export async function loadAutoControllerConfigFromFirestore(): Promise<AutoControllerConfig | null> {
  if (
    !auth.currentUser ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    return null;
  }
  const path = 'appConfig/autoController';
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'autoController'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      playerWinPercent: Number(d.playerWinPercent ?? 15),
      companySharePercent: Number(d.companySharePercent ?? 85),
      roomRewardPercent: Number(d.roomRewardPercent ?? 15),
      autoCreditRoomRewards: Boolean(d.autoCreditRoomRewards ?? true),
      autoCompanyCollection: Boolean(d.autoCompanyCollection ?? true),
      gamesEnabled: Boolean(d.gamesEnabled ?? true),
      appVersion: String(d.appVersion || '2.4.0'),
      updatedAt: 'Synced from Server',
    };
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return null;
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function syncAutoControllerConfigToFirestore(
  config: AutoControllerConfig,
  updatedBy: string
): Promise<void> {
  if (
    !auth.currentUser ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    return;
  }
  const path = 'appConfig/autoController';
  const playerWinPercent = Math.max(
    1,
    Math.min(95, Math.round(config.playerWinPercent))
  );
  const companySharePercent = Math.max(
    5,
    Math.min(99, 100 - playerWinPercent)
  );
  const roomRewardPercent = Math.max(
    0,
    Math.min(50, Math.round(config.roomRewardPercent))
  );
  try {
    await setDoc(doc(db, 'appConfig', 'autoController'), {
      playerWinPercent,
      companySharePercent,
      roomRewardPercent,
      autoCreditRoomRewards: Boolean(config.autoCreditRoomRewards),
      autoCompanyCollection: Boolean(config.autoCompanyCollection),
      gamesEnabled: Boolean(config.gamesEnabled),
      appVersion: (config.appVersion || '2.4.0').slice(0, 24),
      updatedBy: (updatedBy || 'Admin').slice(0, 64),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncRoomDailyRewardToFirestore(
  user: User,
  record: RoomDailyRewardRecord
): Promise<void> {
  if (
    !user.emailVerified ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    return;
  }
  const docId = sanitizeIdField(
    `${record.dateStr}_${record.roomNumber}`,
    `rr_${Date.now()}`,
    64
  );
  const path = `roomRewards/${docId}`;
  const docRef = doc(db, 'roomRewards', docId);
  const payload = {
    ownerId: sanitizeIdField(user.uid, user.uid, 128),
    dateStr: record.dateStr.slice(0, 16),
    roomNumber: sanitizeIdField(record.roomNumber, '1000', 32),
    roomTitle: (record.roomTitle || 'Live Room').slice(0, 80),
    hostId: sanitizeIdField(record.hostId, '1000', 32),
    hostName: (record.hostName || 'Host').slice(0, 64),
    coinsDropped: Math.max(0, Math.round(record.coinsDropped)),
    rewardPercent: Math.max(0, Math.min(50, Math.round(record.rewardPercent))),
    rewardCoins: Math.max(0, Math.round(record.rewardCoins)),
    creditedCoins: Math.max(0, Math.round(record.creditedCoins)),
    status: record.status === 'pending' ? 'pending' : 'auto-credited',
    updatedAt: serverTimestamp(),
  };

  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      await setDoc(docRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        coinsDropped: payload.coinsDropped,
        rewardPercent: payload.rewardPercent,
        rewardCoins: payload.rewardCoins,
        creditedCoins: payload.creditedCoins,
        status: payload.status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return;
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function appendAppHistoryToFirestore(
  user: User,
  entry: AppHistoryRecord
): Promise<void> {
  if (
    !user.emailVerified ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    return;
  }
  const docId = sanitizeIdField(entry.id, `hist_${Date.now()}`, 64);
  const path = `appHistory/${docId}`;
  try {
    await setDoc(doc(db, 'appHistory', docId), {
      ownerId: sanitizeIdField(user.uid, user.uid, 128),
      category: entry.category,
      title: (entry.title || 'Event').slice(0, 120),
      detail: (entry.detail || 'Recorded').slice(0, 240),
      actorId: (entry.actorId || '1000').slice(0, 64),
      amountCoins: Math.max(0, Math.round(entry.amountCoins)),
      companyCoins: Math.max(0, Math.round(entry.companyCoins)),
      dateStr: (entry.dateStr || '').slice(0, 16) || '2026-11-24',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return;
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadAppHistoryFromFirestore(
  user: User
): Promise<AppHistoryRecord[]> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return [];
  }
  const path = 'appHistory';
  try {
    const q = query(
      collection(db, 'appHistory'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        category: d.category,
        title: String(d.title || ''),
        detail: String(d.detail || ''),
        actorId: String(d.actorId || '1000'),
        amountCoins: Number(d.amountCoins || 0),
        companyCoins: Number(d.companyCoins || 0),
        dateStr: String(d.dateStr || ''),
        createdAtLabel: 'Server Synced',
      };
    });
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return [];
    // If index/permission fallback occurs for non-owner, fail cleanly
    return [];
  }
}

export async function publishAppUpdateToFirestore(
  updateItem: AppUpdateRecord
): Promise<void> {
  if (
    !auth.currentUser ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    return;
  }
  const docId = sanitizeIdField(updateItem.id, `upd_${Date.now()}`, 64);
  const path = `appUpdates/${docId}`;
  try {
    await setDoc(doc(db, 'appUpdates', docId), {
      version: (updateItem.version || '2.4.0').slice(0, 24),
      title: (updateItem.title || 'App Update').slice(0, 100),
      notes: (updateItem.notes || '').slice(0, 400),
      featureTag: (updateItem.featureTag || 'Update').slice(0, 40),
      isActive: Boolean(updateItem.isActive),
      publishedBy: (updateItem.publishedBy || 'Admin').slice(0, 64),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return;
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleAppUpdateInFirestore(
  updateId: string,
  isActive: boolean
): Promise<void> {
  if (
    !auth.currentUser ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    return;
  }
  const docId = sanitizeIdField(updateId, updateId, 64);
  const path = `appUpdates/${docId}`;
  try {
    await updateDoc(doc(db, 'appUpdates', docId), {
      isActive: Boolean(isActive),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return;
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppUpdateFromFirestore(
  updateId: string
): Promise<void> {
  if (
    !auth.currentUser ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    return;
  }
  const docId = sanitizeIdField(updateId, updateId, 64);
  const path = `appUpdates/${docId}`;
  try {
    await deleteDoc(doc(db, 'appUpdates', docId));
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return;
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadAppUpdatesFromFirestore(): Promise<AppUpdateRecord[]> {
  if (
    !auth.currentUser ||
    (typeof navigator !== 'undefined' && navigator.onLine === false)
  ) {
    return [];
  }
  const path = 'appUpdates';
  try {
    const q = query(
      collection(db, 'appUpdates'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        version: String(d.version || '2.4.0'),
        title: String(d.title || ''),
        notes: String(d.notes || ''),
        featureTag: String(d.featureTag || 'Update'),
        isActive: Boolean(d.isActive),
        publishedBy: String(d.publishedBy || 'Admin'),
        publishedAt: 'Server Synced',
      };
    });
  } catch (error) {
    if (isOfflineOrUnavailableError(error)) return [];
    return [];
  }
}

