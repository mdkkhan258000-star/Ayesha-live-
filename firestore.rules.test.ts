// Dirty Dozen Security Rule Assertion Matrix for AISHA Live
// Verified against firestore.rules using @firebase/eslint-plugin-security-rules

export interface DirtyDozenCase {
  id: number;
  name: string;
  targetPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Profile',
    targetPath: '/users/user123',
    operation: 'create',
    payload: { ownerId: 'user123', isAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Identity Spoofing on Profile',
    targetPath: '/users/victimUid',
    operation: 'create',
    payload: { ownerId: 'attackerUid' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Client Timestamp Forgery',
    targetPath: '/users/user123',
    operation: 'create',
    payload: { ownerId: 'user123', createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-User Profile Read',
    targetPath: '/users/otherUser',
    operation: 'get',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unbounded Blocked Array Poisoning',
    targetPath: '/users/user123',
    operation: 'update',
    payload: { blockedUserIds: Array.from({ length: 55 }, (_, i) => `u${i}`) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Admin Contact PII Scraping',
    targetPath: '/adminContacts',
    operation: 'list',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'VIP Privilege Escalation by Non-Admin',
    targetPath: '/vipAssignments/vip1',
    operation: 'create',
    payload: { userId: '939833', userName: 'Attacker', vipLevel: 12 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Out-of-Range VIP Tier Injection',
    targetPath: '/vipAssignments/vip99',
    operation: 'create',
    payload: { userId: '939833', userName: 'Host', vipLevel: 99 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Unverified Email Admin Spoof',
    targetPath: '/adminContacts/c1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Path ID Poisoning',
    targetPath: '/users/bad$id*123',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Orphaned Subcollection Transaction',
    targetPath: '/users/nonExistentUser/transactions/tx1',
    operation: 'create',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Inflated Referral Reward Claim',
    targetPath: '/referrals/ref1',
    operation: 'create',
    payload: { referrerCode: '939833', referredUid: 'user123', rewardCoins: 999999 },
    expectedResult: 'PERMISSION_DENIED',
  },
];
