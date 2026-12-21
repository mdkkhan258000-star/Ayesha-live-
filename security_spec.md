# AISHA Live Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: All unmatched paths under `/databases/{database}/documents` are rejected.
2. **Owner-Isolated Profiles (`/users/{userId}`)**: A user profile can only be read, listed, created, or updated by the authenticated user whose `request.auth.uid == userId` (and `ownerId == request.auth.uid`) or a verified admin (`email_verified == true`).
3. **Immutable Ownership & Timestamps**: `ownerId` and `createdAt` are immutable after creation; `createdAt == request.time` on create and `updatedAt == request.time` on update.
4. **Master Gate Subcollection (`/users/{userId}/transactions/{transactionId}`)**: Transaction records verify parent document `/users/$(userId)` exists and `ownerId == request.auth.uid`.
5. **PII Isolation (`/adminContacts/{contactId}`)**: Phone and Telegram contact records are strictly restricted to verified admins (`isAdmin()`).
6. **VIP Assignments (`/vipAssignments/{assignmentId}`)**: Signed-in users can read/list VIP tiers (`1 <= vipLevel <= 12`), while only verified admins can create, update, or delete VIP assignments.
7. **Referrals (`/referrals/{referralId}`)**: Only verified signed-in users can record their own referral claim (`referredUid == request.auth.uid`, `rewardCoins == 100`).

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Shadow Field Injection on Profile**: Creating `/users/u1` with `{ ..., isAdmin: true }`.
2. **Identity Spoofing on Profile**: User `u1` attempting to create `/users/u2` with `ownerId: "u1"` or `/users/u1` with `ownerId: "u2"`.
3. **Client Timestamp Forgery**: Creating `/users/u1` with backdated `createdAt` not equal to `request.time`.
4. **Cross-User Profile Read**: User `u1` calling `get` on `/users/u2`.
5. **Unbounded Array Poisoning**: Updating `blockedUserIds` with > 50 entries or non-string element.
6. **Admin Contact PII Scraping**: Non-admin user calling `get` or `list` on `/adminContacts`.
7. **VIP Privilege Escalation**: Non-admin user creating `/vipAssignments/v1` with `vipLevel: 12`.
8. **Out-of-Range VIP Level**: Admin attempting to write `vipLevel: 99` or `vipLevel: 0`.
9. **Spoofed Admin Email (Unverified)**: Request with `email: "mdkkhan25800@gmail.com"` and `email_verified: false`.
10. **Path ID Poisoning**: Creating `/users/invalid$id*123` or 1.5KB doc ID.
11. **Orphaned Transaction**: Writing `/users/missingUser/transactions/tx1` without an existing parent `/users/missingUser`.
12. **Inflated Referral Reward**: Creating `/referrals/r1` with `rewardCoins: 999999`.
