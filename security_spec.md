# MeritPath PK Security Specification

## 1. Data Invariants
1. **Identity Isolation (PII Guard)**: Every document under `/users/{userId}` and its subcollections (`setProgress`, `testHistory`, `bookmarks`) belongs strictly to `userId == request.auth.uid`. Cross-user reads, list queries, or writes are forbidden. Public rankings live in PII-free `/leaderboard/{userId}`.
2. **Email Verification Mandate**: All authenticated reads and writes require `request.auth.token.email_verified == true`.
3. **Points & Progression Integrity**:
   - `totalPoints == testPoints + adPoints + bonusPoints` on every profile write.
   - A single Ad click update can only increment `adPoints` by `20`, `adClicksCount` by `1`, and `totalPoints` by `20` (max 10/day).
   - A single Set Pass update can only increment `testPoints` by `0` or `50`, `highestUnlockedSet` by at most `1` (capped at `50`), and `completedSetsCount` by `0` or `1` (capped at `50`).
   - Daily Challenge completion increments `bonusPoints` by `30` and `streakCount` by `1` once per calendar date.
   - Referral Claims enforce 1-time creation per `claimantUid`, disallow self-referral, and require atomic `getAfter`/`existsAfter` state sync.
   - `highestUnlockedSet` can never exceed `50` or jump more than `+1` in one transaction.
4. **Master Gate & Immutability**: Subcollection documents validate parent user existence via `exists(/databases/$(database)/documents/users/$(userId))`, enforce immutable `userId` and `createdAt`, and require `request.time` for server timestamps.
5. **Strict Schema & ID Guards**: Every document ID matches `^[a-zA-Z0-9_-]+$` (`<= 128` chars) and every string/list field enforces explicit `.size()` bounds.

## 2. The Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Email Spoof**: Signed-in user with `email_verified: false` attempts to create `/users/{uid}`.
2. **UID Hijack**: User A writes `/users/{userB}` or sets `uid: userB` inside `/users/{userA}`.
3. **Self-Granted Arbitrary Points**: User updates `testPoints` from `0` to `100000` in one write.
4. **Point Sum Desync**: User updates `totalPoints` without matching `testPoints + adPoints + bonusPoints`.
5. **Ad Reward Inflation**: User updates `adPoints` by `+500` instead of `+20`.
6. **Set Lock Bypass**: User updates `highestUnlockedSet` from `1` directly to `50`.
7. **Shadow Field Injection**: User includes `isAdmin: true` or `vip: true` in `/users/{uid}` create/update.
8. **Forged Timestamp**: User passes a past/future `createdAt` instead of `request.time`.
9. **PII Cross-User Read**: User A reads or lists `/users/{userB}` or `/users/{userB}/testHistory`.
10. **ID Poisoning**: User writes a 500-character or special-character document ID in `bookmarks`.
11. **Malformed Array Injection**: User creates a bookmark with 100 options or non-string options.
12. **Set Progress Tampering**: User sets `status: "passed"` on `setProgress/set_2` with `lastScore: 40` (below 80%).
13. **Unauthorized Study Video Injection**: Non-admin student attempts to create `/studyVideos/{videoId}` or inject a `javascript:` URL.
14. **Unauthorized Author Profile Tampering**: Non-admin student attempts to overwrite `/siteSettings/author` or inject unsafe `photoUrl` schemes.
15. **Self-Referral or Double Claim**: User attempts to claim their own referral code or claim `/referralClaims/{uid}` twice.
16. **Fake Leaderboard Score**: User writes `totalPoints: 999999` to `/leaderboard/{uid}` without matching `/users/{uid}`.
