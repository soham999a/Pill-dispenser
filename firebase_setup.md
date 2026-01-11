# Firebase Configuration Instructions

I have integrated Firebase Authentication and Firestore into your project. To ensure it works correctly in development and after deployment (Vercel), follow these steps:

## 1. Local Development
I have already created a `.env` file in your root directory. Make sure it stays updated if you change your Firebase project:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

## 2. Vercel Deployment
When you deploy to Vercel, you must add these variables to your Vercel Project Settings:

1. Go to your **Vercel Dashboard** -> **Project Settings** -> **Environment Variables**.
2. Add each variable listed above (starting with `VITE_`).
3. Redeploy your project.

## 3. Firebase Console Setup
Ensure the following are enabled in your [Firebase Console](https://console.firebase.google.com/):

### Authentication
- Go to **Build** -> **Authentication** -> **Get Started**.
- Enable **Email/Password** as a Sign-in method.

### Firestore Database
- Go to **Build** -> **Firestore Database** -> **Create Database**.
- Select **Production Mode** or **Test Mode** (ensure rules allow reading/writing to `users/{uid}`).
- Recommended Rules for production:
```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /devices/{deviceId} {
      allow read: if request.auth != null; // Add more granular checks as needed
      allow write: if false; // Only manageable via hardware/admin
    }
  }
}
```

## Architecture Summary
| File | Responsibility |
| :--- | :--- |
| `src/firebase.js` | Initializes Firebase services using VITE_ env vars. |
| `src/context/AuthContext.jsx` | Manages real auth state, signup, login, and user profile sync. |
| `src/components/layout/ProtectedRoute.jsx` | Guards routes from unauthenticated access. |
| `src/pages/Auth/Signup.jsx` | New page for user registration. |
| `src/pages/Auth/Login.jsx` | Updated to handle real Firebase auth errors. |
