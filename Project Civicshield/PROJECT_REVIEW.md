# CivicShield Project Review

## Summary
This review captures the key issues found in the backend and frontend of the CivicShield project. It focuses on security, access control, data protection, logic bugs, documentation mismatches, and maintainability concerns.

## 1) Security and Access Control
- `backend/controllers/reportController.js`
  - `submitReport` accepts `tenantId` from client input but does not verify authenticated reporter tenant membership.
  - Authenticated reporters may be able to submit reports to any tenant.
- `backend/controllers/conversationController.js`
  - `sendMessage` does not verify that a staff user belongs to the report's tenant before sending a message.
  - `approveAIDraft` lacks tenant authorization.
- `backend/routes/reports.js`
  - `uploadEvidence` is protected only by `optionalAuth`, so file uploads may be accepted from anonymous or unauthorized users.
- `backend/controllers/policyController.js`
  - `deletePolicy` does not constrain by tenant ID, even though it is a protected route.
- `backend/controllers/staffController.js`
  - `updateStaff` updates staff records without tenant membership checks, enabling OrgAdmin cross-tenant updates.
- `backend/middleware/auth.js`
  - `tenantGuard` middleware exists but is not used in routes.

## 2) Data Privacy and Encryption
- `backend/utils/crypto.js`
  - `encrypt()` silently returns plaintext when encryption fails, risking storage of unencrypted sensitive content.
- `backend/models/Conversation.js`
  - Stores both `encryptedMessage` and plaintext `message`, which defeats encryption and leaks chat content.
- `backend/controllers/reportController.js`
  - `trackReport` exposes report status, resolution note, AI summary, and org name publicly.
  - It does not require the secret phrase when one is available.

## 3) Logic and Validation Bugs
- `backend/controllers/reportController.js`
  - Public tracking flow only validates `secretPhrase` when the query includes it; missing phrase can still allow access.
- `backend/services/deepseekService.js`
  - Service expects `DEEPSEEK_API_KEY` but README refers to `GEMINI_API_KEY`.
- `backend/controllers/chatController.js`
  - `POST /api/chat` is public and has no request rate limiting.

## 4) Documentation and Environment Issues
- `README.md`
  - Environment variable guidance is inconsistent with backend code.
  - `GEMINI_API_KEY` in docs does not match `DEEPSEEK_API_KEY` in backend service.
- Nested project folder layout adds confusion: `Project Civicshield final/Project Civicshield/`.

## 5) Maintainability and Quality
- No automated tests or lint scripts were found.
- Frontend stores JWT in `localStorage`, which is a security risk if XSS exists.
- The backend startup script uses `shell: true` for development convenience, but it is not a production-ready process manager.

## Highest Priority Fixes
1. Fix `trackReport` secret phrase logic so protected reports cannot be read without the phrase.
2. Eliminate plaintext storage of conversation messages or stop saving raw `message`.
3. Add tenant/role authorization checks for `sendMessage`, `approveAIDraft`, `uploadEvidence`, `updateStaff`, and `deletePolicy`.
4. Prevent `encrypt()` from returning plaintext on failure.
5. Correct README environment variable names to match code.

## Fixes Applied
- `backend/utils/crypto.js`: encryption now fails loudly instead of storing plaintext on fallback.
- `backend/controllers/reportController.js`: `trackReport` now requires correct `secretPhrase` when a claim hash exists.
- `backend/controllers/conversationController.js`: enforced tenant and reporter access checks; removed plaintext `message` storage from conversations.
- `backend/routes/conversations.js`: approval endpoint now restricts to staff roles.
- `backend/controllers/staffController.js`: `updateStaff` now enforces tenant ownership and SuperAdmin protections.
- `backend/controllers/policyController.js`: `deletePolicy` now scopes deactivation to the authenticated tenant.
- `backend/routes/reports.js` and `backend/controllers/reportController.js`: evidence upload now requires authentication and authorization.
- `backend/server.js`: added chat request rate limiting.
- `backend/services/deepseekService.js` and `README.md`: environment variable naming aligned around `DEEPSEEK_API_KEY`.

## Notes
- `backend/middleware/offlineMock.js` contains mock authentication and mock data for offline mode. This is useful for testing but should not be used in production without clear separation.
- The backend current security model relies heavily on roles and trusting JWT payloads, so adding tenant checks at each route is essential.
