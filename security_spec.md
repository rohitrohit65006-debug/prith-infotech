# Security Specification — Prith Infotech Admin Panel

## 1. Data Invariants
1. **Private Customer PII Isolation**: Public visitors can create new `enquiries` (with `status == 'New'`) and `supportRequests` (with `status == 'New'` and `adminNotes == ''`), but public visitors and unauthenticated callers can NEVER `get`, `list`, `update`, or `delete` any customer enquiry or support request.
2. **Active Admin RBAC**: Only authenticated users whose `admins/{uid}` document exists with `status == 'active'` (and `role in ['admin', 'super_admin']`) can read/manage customer enquiries, support requests, services, gallery items, FAQs, or settings.
3. **Super-Admin Governance**: Only `super_admin` users (`status == 'active'`) can create, update, disable, or delete documents in `admins` or `adminInvites`. Self-signup/self-escalation to `admin` or `super_admin` is blocked unless matching the verified owner bootstrap email (`ahishekaddi@gmail.com` with `email_verified == true`) or claiming an explicit `pending` `adminInvites` doc whose verified email matches `request.auth.token.email` and whose role matches the invite.
4. **Public Content Integrity**: `services`, `galleryItems`, and `faqs` can only be listed or read publicly when `resource.data.active == true`; inactive items are readable only by active admins. `settings/business` and `settings/seo` contain strictly non-PII public website settings and can only be written by active admins.
5. **Payload & Timestamp Enforcement**: Every document ID matches `^[a-zA-Z0-9_-]{1,128}$`. Every string has bounded `.size()`, allowed keys are locked via `hasAll` + `hasOnly` / `affectedKeys().hasOnly(...)`, `createdAt` is immutable and equals `request.time` on creation, and `updatedAt == request.time` on all writes.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Public `list` or `get` on `/enquiries/{id}` without admin authentication.
2. Public `list` or `get` on `/supportRequests/{id}` without admin authentication.
3. Public `create` on `/enquiries/{id}` attempting to pre-set `status: 'Completed'` or forge `createdAt` in the past.
4. Public `create` on `/supportRequests/{id}` attempting to inject `adminNotes: 'spoofed'` or an extra shadow field `isAdminApproved: true`.
5. Non-admin authenticated user attempting `create` on `/admins/{uid}` with `role: 'super_admin'` and unverified email or non-matching invite.
6. Disabled admin (`admins/{uid}.status == 'disabled'`) attempting to read `/enquiries/{id}` or update `/settings/business`.
7. Standard `admin` (`role: 'admin'`) attempting to elevate themselves to `'super_admin'` via `/admins/{uid}` or create a new admin in `/admins/{otherUid}`.
8. Unauthenticated or non-admin user attempting `list` on `/services` without filtering `active == true` (attempting to read deactivated draft services).
9. Active admin attempting to mutate immutable `createdAt` during an `update` on `/enquiries/{id}` or `/services/{id}`.
10. Attacker injecting a >1KB document ID (`id.size() > 128`) or `/` characters into any path variable.
11. Public user attempting `create` or `update` on `/settings/business` or `/settings/seo` to deface WhatsApp number or SEO tags.
12. Invited user attempting to claim `/adminInvites/{inviteId}` while upgrading `role` from `'admin'` in the invite to `'super_admin'` in `/admins/{uid}`.
