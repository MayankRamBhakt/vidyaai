# VidyaAI: Smart Teacher Portal (RSBVP 2026-27)

React Native (Expo) Android app with real-time attendance, marks, notices, an on-device ML
"AI Insights" engine and an optional Claude-powered teaching assistant. The APK is built online by
GitHub Actions, so you do not need Android Studio or any local tools.

RSBVP mapping: Main theme "Science, Technology and Innovation for a Sustainable and Viksit Bharat".
Sub-theme 1 (AI for Better Life) and Sub-theme 3 (Mathematical Modelling and Computational Thinking).

## 1. Put the code on GitHub and get the APK (no setup needed)
1. Create a free account at github.com, click **New repository**, name it `vidyaai`, keep it Public or Private.
2. Unzip this project. In the new repo click **Add file > Upload files** and drag in EVERYTHING inside the
   unzipped folder (including the hidden `.github` folder; if your file manager hides it, enable "show hidden files").
   Commit to the `main` branch.
3. Open the **Actions** tab. The workflow "Build Android APK" starts by itself (about 15-25 minutes the first time).
4. When it turns green, open the repo's **Releases** (right sidebar). Download `VidyaAI.apk`.
   (Also under the run's **Artifacts**.)
5. Copy the APK to your phone, allow "Install unknown apps", and install. The app opens in **Demo mode** with sample data.

If the build fails, open the failed run, copy the red error text and send it to me.

## 2. Turn on real-time cloud data (Firebase, free tier)
1. Go to console.firebase.google.com > **Add project**.
2. **Build > Firestore Database > Create database** (start in test mode for the exhibition).
3. **Project settings > Your apps > Web (</>)**: register an app and copy the config values.
4. In GitHub: **Settings > Secrets and variables > Actions > New repository secret**. Add:
   `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`,
   `FIREBASE_MESSAGING_SENDER_ID`, `FIREBASE_APP_ID`, and `TEACHER_PIN` (your own PIN).
5. **Actions > Build Android APK > Run workflow**. Install the new APK. The header now shows **LIVE**.
6. Log in as Teacher and tap **Load demo class** once. Install the app on two phones: marking attendance
   on one updates the other instantly.

Security note: for a real school deployment replace test-mode rules with authenticated rules.

## 3. Turn on the AI Tutor (optional)
1. Create a free Netlify account, **Add new site > Import from Git**, choose this repo.
2. In Netlify **Site settings > Environment variables** add `ANTHROPIC_API_KEY` (from console.anthropic.com)
   and `APP_TOKEN` (any random string).
3. Your endpoint is `https://YOUR-SITE.netlify.app/.netlify/functions/ai`.
4. In GitHub add secrets `AI_ENDPOINT` (that URL) and `AI_TOKEN` (the same random string). Re-run the workflow.
Without this the Tutor still works in offline template mode.

## 4. Run locally (optional)
`npm install`, then `npx expo start` and scan the QR code with the Expo Go app.

## How the AI works (for judges)
- `src/services/ml.js` trains a regression model on the class's own data with gradient descent.
  Features: attendance rate and previous test average. Target: next test average.
  It is retrained every time data changes, and it reports R² and the learned effect of attendance.
- Risk levels: High below 40 percent, Medium below 55 percent, Low otherwise, with reasons.
- Class attendance trend uses a least-squares line to forecast the next day.
- The Tutor calls Claude through a small serverless function so no API key is stored in the app.
