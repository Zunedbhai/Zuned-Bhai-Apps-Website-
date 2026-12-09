# Firestore Security Specification

## 1. Data Invariants

1. **Global Default-Deny**: All undefined paths under `/databases/{database}/documents` are rejected for read and write.
2. **Public Catalog Readability**: `/apps/{appId}` documents contain zero PII and are publicly readable (`get`, `list`) so any website visitor can browse the Android app catalog.
3. **Verified Admin Writes Only**: Creating, updating, or deleting `/apps/{appId}` or writing `/meta/catalog` requires `request.auth != null` AND either a verified primary admin Google account (`request.auth.token.email == 'zunedbhai20@gmail.com' && request.auth.token.email_verified == true`) or membership in `/admins/$(request.auth.uid)`.
4. **Strict Key & Size Blueprint**: Every write to `/apps/{appId}` must pass `isValidApp(incoming())` enforcing exact allowed keys (`hasAll` + `hasOnly`), string length bounds, bounded list sizes (`screenshots <= 10`, `whatsNew <= 20`, `features <= 20`), valid `category` and `status` enums, URL scheme restrictions on `icon`/`apkUrl` (`^$|^https?://|^/`), and server-generated `createdAt`/`updatedAt == request.time`.
5. **Immutable Identity & Creation Timestamp**: On update, `ownerUid` and `createdAt` must equal `existing()` values, and `affectedKeys()` must only touch permitted mutable fields.

## 2. Adversarial Test Payloads (Dirty Dozen)

1. Unauthenticated `create` on `/apps/test-app` -> `PERMISSION_DENIED`
2. Non-admin authenticated user `create` on `/apps/test-app` -> `PERMISSION_DENIED`
3. Unverified email spoof (`email: zunedbhai20@gmail.com`, `email_verified: false`) `create` -> `PERMISSION_DENIED`
4. Shadow/ghost field injection (`isFeatured: true`) on `create` -> `PERMISSION_DENIED`
5. Shadow/ghost field injection (`role: 'admin'`) on `update` -> `PERMISSION_DENIED`
6. Oversized `appId` (> 128 chars or invalid characters `../bad`) -> `PERMISSION_DENIED`
7. Oversized `fullDescription` (> 5000 chars) -> `PERMISSION_DENIED`
8. Unsafe `javascript:alert(1)` URI in `apkUrl` or `icon` -> `PERMISSION_DENIED`
9. Client-forged `createdAt` timestamp != `request.time` -> `PERMISSION_DENIED`
10. Mutating immutable `ownerUid` or `createdAt` during `update` -> `PERMISSION_DENIED`
11. Unbounded `whatsNew` array (> 20 items) -> `PERMISSION_DENIED`
12. Non-admin `delete` on `/apps/solved-and-easy-earn` or `write` on `/admins/attacker` -> `PERMISSION_DENIED`
