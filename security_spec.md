# Dapur Rasa — Security Specification & Dirty Dozen Payloads

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied (`match /{document=**} { allow read, write: if false; }`).
2. **PII Isolation**: User profiles (`/users/{userId}`) containing `email` are strictly readable and writable only by the profile owner (`request.auth.uid == userId`) or a verified admin (`isAdmin()`). Public collections (`/recipes`, `/categories`, `/reviews`) never expose `email`.
3. **No Self-Assigned Roles**: On `/users/{userId}` creation, `role` must be `'user'` (unless the caller is already `isAdmin()`), and users cannot escalate `role` on update.
4. **Master Gate on Subcollections**: `/users/{userId}/favorites/{recipeId}` and `/users/{userId}/history/{recipeId}` validate `userId` ownership, verified email (`email_verified == true`), ID format (`isValidId`), and exact schema keys.
5. **Strict Server Timestamps & Immutability**: `createdAt` / `savedAt` / `viewedAt` / `subscribedAt` must equal `request.time` on creation and `createdAt`/`uid`/`userId`/`recipeId` remain immutable on update.
6. **Public Read / Admin Write Catalog**: `/recipes` and `/categories` are publicly readable for guests and visitors, while all writes require `isAdmin()`.
7. **Review Ownership**: Users may only create, update, or delete reviews where `userId == request.auth.uid` and `rating` is between 1 and 5. Admins may delete any review for moderation.

## 2. The "Dirty Dozen" Payloads (Expected `PERMISSION_DENIED`)
1. **Self-Privilege Escalation on Signup**: `POST /users/u1` with `{ uid: "u1", role: "admin", ... }` by non-admin -> DENIED.
2. **Shadow Field Injection on Profile**: `POST /users/u1` with `{ ..., isVerifiedAdmin: true }` -> DENIED via `keys().hasOnly(...)`.
3. **Cross-User PII Read**: `GET /users/u2` authenticated as `u1` (non-admin) -> DENIED.
4. **Unverified Email Spoofing**: Admin check with `request.auth.token.email == "devioktavia39@gmail.com"` and `email_verified == false` -> DENIED.
5. **Poisoned Document ID**: `PUT /users/u1/favorites/<1500-char-string>` -> DENIED via `isValidId()`.
6. **Review Impersonation**: `POST /reviews/r1` as `u1` with `{ userId: "u2", ... }` -> DENIED.
7. **Invalid Rating Out-of-Bounds**: `POST /reviews/r1` with `{ rating: 99, ... }` -> DENIED.
8. **Fake Backdated Timestamp**: `POST /reviews/r1` with `{ createdAt: "2020-01-01T00:00:00Z" }` instead of `request.time` -> DENIED.
9. **Non-Admin Recipe Tampering**: `PATCH /recipes/nasi-goreng` as regular user `u1` -> DENIED.
10. **Unbounded Array Bomb on Recipe**: `POST /recipes/r_new` as admin with `ingredients.size() > 60` -> DENIED.
11. **Newsletter PII Scraping**: `LIST /newsletterSubscribers` as regular user `u1` -> DENIED.
12. **Profile Role Mutation on Update**: `PATCH /users/u1` by `u1` changing `role` from `"user"` to `"admin"` -> DENIED via `affectedKeys().hasOnly(...)`.
