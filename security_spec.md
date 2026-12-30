# IGDMA CMS & CRM Security Specification

## 1. Data Invariants
1. **Posts (`/posts/{postId}`)**: Public visitors can only read posts with `status == 'published'`. Creating, editing, viewing drafts, or deleting posts requires a verified admin (`isAdmin()`).
2. **Services (`/services/{serviceId}`)**: Public visitors can only read services with `enabled == true`. Full management requires `isAdmin()`.
3. **CRM Leads (`/leads/{leadId}`)**: Contains PII (`email`, `phone`, `website`, `message`). Public visitors may ONLY `create` a new inquiry with `status == 'New'`, `source == 'Audit Form'`, empty `internalNotes`, and `request.time` timestamps. Reading, listing, updating, or deleting leads is strictly restricted to `isAdmin()`.
4. **Media (`/media/{mediaId}`)**: Restricted strictly to `isAdmin()` for reads and writes. URLs are bounded (`<= 2048` chars) to block 1MB blob poisoning.
5. **Site Settings (`/settings/{settingId}`)**: Public `get` allowed strictly for document `site`; `list` and all writes require `isAdmin()`.
6. **Admins (`/admins/{uid}`)**: Users may check their own grant (`isOwner(uid)`). Only verified admins can list or modify admin grants.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated `read` on `/leads/{leadId}` -> `PERMISSION_DENIED`
2. Non-admin authenticated `list` on `/leads` -> `PERMISSION_DENIED`
3. Public `create` on `/leads/{leadId}` with `status: 'Won'` (status spoofing) -> `PERMISSION_DENIED`
4. Public `create` on `/leads/{leadId}` with ghost field `isVerified: true` (shadow field) -> `PERMISSION_DENIED`
5. Public `create` on `/leads/{leadId}` with client-forged `createdAt` -> `PERMISSION_DENIED`
6. Non-admin `create` on `/posts/{postId}` -> `PERMISSION_DENIED`
7. Spoofed email `xpertechbd360@gmail.com` with `email_verified: false` -> `PERMISSION_DENIED`
8. Unauthenticated `get` on draft `/posts/{draftId}` -> `PERMISSION_DENIED`
9. Admin `create` on `/posts/{id}` with 2KB junk document ID -> `PERMISSION_DENIED`
10. Admin `update` on `/leads/{leadId}` changing immutable `createdAt` -> `PERMISSION_DENIED`
11. Self-promotion: non-admin `create` on `/admins/{ownUid}` -> `PERMISSION_DENIED`
12. Poisoned media upload with 500KB base64 string in `/media/{id}.url` -> `PERMISSION_DENIED`
