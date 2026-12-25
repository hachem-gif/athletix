# ATHLETIX — Deployment & Android Packaging Guide

ATHLETIX is pre-configured as a **Progressive Web App (PWA)** ready for free deployment on **Cloudflare Pages** and packaging into an **Android APK** via **Capacitor**.

## 1. Export the Project
- **GitHub Repository**: Use the inline **GitHub** button in chat (or the AI Studio GitHub menu) to push/sync this codebase directly to your GitHub account.
- **ZIP Download**: In AI Studio, open the project menu (top-right / export options) and select **Download ZIP** to save the full source code locally.

## 2. Deploy Free on Cloudflare Pages
1. Push the repository to GitHub.
2. Open [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select your repository and use these build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. *(Optional)* Under **Settings → Environment variables**, add:
   - `VITE_GOOGLE_MAPS_API_KEY` — your Google Maps JS API key for live route maps.
5. Click **Save and Deploy**.

Included files in `public/` automatically handle Cloudflare Pages routing and PWA caching:
- `public/_redirects` — SPA fallback (`/* /index.html 200`) so routes like `/run`, `/gym`, `/ai`, `/nutrition`, `/community`, `/progress`, `/profile` work on refresh.
- `public/_headers` — security headers, `no-cache` on `/sw.js` & `/manifest.json`, and immutable caching for `/assets/*`.
- `public/manifest.json` — valid Web App Manifest with `192x192`, `512x512`, maskable icons, and app shortcuts.

> **Note on AI Coach API (`/api/coach/*`)**: Cloudflare Pages serves static files from `dist/`. All fitness tracking, live GPS running, 10K coaching, workouts, nutrition, community, charts, and local persistence work fully on static hosting. To enable the live server-side Gemini AI Coach endpoints (`/api/coach/chat`, `/api/coach/analyze`, `/api/coach/plan`) outside AI Studio, deploy `server.ts` on a Node.js host (or adapt those 3 routes to Cloudflare Pages Functions) with `GEMINI_API_KEY` set as a server secret.

## 3. Build an Android APK with Capacitor
Prerequisites on your computer: **Node.js 20+** and **Android Studio** (with Android SDK installed).

```bash
# 1. Install project dependencies
npm install

# 2. Install Capacitor core, CLI, Android platform, and Geolocation plugin
npm install @capacitor/core @capacitor/android @capacitor/geolocation
npm install -D @capacitor/cli

# 3. Create the Android native project (first time only)
npx cap add android

# 4. Build web bundle and sync into Android project
npm run cap:sync

# 5. Open in Android Studio to run or build APK
npm run cap:android
```

In **Android Studio**:
- Wait for Gradle sync to finish.
- Ensure `android/app/src/main/AndroidManifest.xml` includes location permissions for GPS tracking:
  ```xml
  <uses-permission android:name="android.permission.INTERNET" />
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  ```
- Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)** to generate a testable APK, or **Generate Signed Bundle / APK** for Play Store release.

## 4. PWA & Local Storage
- All user data, workouts, runs, saved routes, nutrition logs, and preferences are persisted locally in `localStorage` with JSON Export/Import backup inside **Profile → Settings**.
- Smartphone users on Android/Chrome can install ATHLETIX directly using the in-app **Install App** banner, sidebar button, or Profile Settings button.
- iOS Safari users see an inline guide to add ATHLETIX to their Home Screen.
