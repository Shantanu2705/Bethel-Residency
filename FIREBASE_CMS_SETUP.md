# Bethel Residency — Firebase CMS & Admin Setup

## 1. Environment Variables (`.env.local` & Vercel)
Copy `.env.example` and configure:
- Firebase Client (`NEXT_PUBLIC_FIREBASE_*`)
- Firebase Admin (`FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET`)
- Initial Admin Bootstrap Email (`ADMIN_BOOTSTRAP_EMAILS=your-admin@example.com`) — server-only variable, never exposed to browser.
- ICICI Payment Gateway (`ICICI_PG_ENV`, `ICICI_PG_MERCHANT_ID`, `ICICI_PG_AGGREGATOR_ID`, `ICICI_PG_SECRET_KEY`)

## 2. Create Your First Administrator
1. In **Firebase Console → Authentication → Users**, create (or locate) your administrator user with Email/Password.
2. Add that email to `ADMIN_BOOTSTRAP_EMAILS` in `.env.local` (and Vercel Environment Variables).
3. Visit `/admin/login` and sign in with that Firebase email & password.
4. On first login, the server automatically:
   - Verifies the Firebase ID token via `firebase-admin`.
   - Creates the `admins/{uid}` record in Firestore.
   - Sets the Firebase Auth custom claim `{ admin: true, role: "super_admin" }`.
   - Issues an `httpOnly` Firebase session cookie (`admin_session`).
5. Inside `/admin/dashboard`, click **"Sync Defaults to Firestore"** once to populate Firestore with all default rooms, dining, celebrations, travel packages, gallery, navigation, SEO, and site content so you can edit everything live.

## 3. Deploy Firestore & Storage Security Rules
Install Firebase CLI (`npm install -g firebase-tools`), log in (`firebase login`), and deploy the included rules & indexes:
```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```
