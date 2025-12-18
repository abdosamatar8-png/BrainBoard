## StudyPilot – AI-Powered Quiz & Study Companion

**StudyPilot** is a quiz-first, offline-friendly study companion built with **Expo**, **React Native**, and **TypeScript** for iOS and Android.

It focuses on:

- **AI Quiz Maker** with MCQs, explanations, and exam mode
- **Offline quiz review** and **local persistence**
- **Manual-first Study Planner** with streak tracking
- **AI Assistant** for explanations and study strategies
- **RevenueCat subscriptions** (Free vs Premium)

---

### 1. Getting started locally

- **Install prerequisites**
  - Node.js LTS
  - `npm` or `yarn`
  - Install Expo CLI globally (optional but recommended): `npm install -g expo`

- **Install dependencies**

```bash
npm install
```

- **Configure environment variables**

Create a `.env` file in the project root:

```bash
API_BASE_URL=https://your-backend.example.com
AI_API_KEY=your-ai-key-if-needed
REVENUECAT_API_KEY_IOS=your-ios-revenuecat-sdk-key
REVENUECAT_API_KEY_ANDROID=your-android-revenuecat-sdk-key
```

Make sure your API implements the following endpoints:

- `POST /auth/login`
- `POST /auth/signup`
- `POST /auth/upgrade-from-guest`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /ai/generate-quiz`
- `POST /ai/explain-answer`
- `POST /ai/study-plan`
- `POST /ai/chat`

Each endpoint should enforce **server-side limits** for free vs premium users.

- **Run the app**

```bash
npm run start
```

Use the Expo Dev Tools to open the app:

- On a physical device: Scan the QR code with the **Expo Go** app.
- On iOS Simulator: Press `i` in the terminal.
- On Android Emulator: Press `a` in the terminal.

---

### 2. Core architecture

- `app/` – Expo Router navigation and screens
  - `onboarding.tsx`, `login.tsx`, `signup.tsx`
  - `(main)/index.tsx` – dashboard
  - `(main)/quiz` – quiz generator & review
  - `(main)/planner.tsx` – planner & tasks
  - `(main)/assistant.tsx` – AI assistant chat
  - `(main)/subscription.tsx` – RevenueCat paywall
  - `(main)/profile.tsx` – account & settings
- `src/state` – Zustand stores for auth, quizzes, planner, subscription, usage limits
- `src/services/ai` – AI provider abstraction (HTTP-based, easily swappable)
- `src/services/apiClient.ts` – Axios client configured with `API_BASE_URL`
- `src/storage/asyncStorage.ts` – AsyncStorage helpers & keys
- `src/theme` – light/dark theme & hook
- `src/providers` – app-level providers (React Query, theme, auth bootstrap)

Offline-first behavior:

- Quizzes, quiz sessions, planner tasks, and usage counters are persisted via **AsyncStorage**
- Quiz review, explanations (once fetched), and planner access work **without network**
- New AI quiz generation and AI explanations require network and are **rate-limited client-side** for free/guest users

---

### 3. Subscriptions with RevenueCat

This project uses `react-native-purchases` and the Expo config plugin.

1. In RevenueCat, configure:
   - Entitlements for `Premium`
   - Products:
     - `studypilot_premium_monthly`
     - `studypilot_premium_yearly`
2. Add the iOS and Android SDK keys to `.env` as shown above.
3. Ensure bundle identifiers in `app.json` match the ones configured in App Store Connect and Google Play Console.

The `subscriptionStore` encapsulates:

- SDK initialization
- Loading customer info
- Purchasing monthly/yearly plans
- Mapping active entitlements to **free vs premium** tier

Free vs Premium limits are enforced on-device via `usageStore` and should also be enforced on the backend.

---

### 4. AI provider layer

All AI calls go through the `IAIProvider` interface:

- `generateQuiz`
- `explainAnswer`
- `generateStudyPlan`
- `chat`

The default implementation `HttpAIProvider` calls REST endpoints under `/ai/*`.

To swap providers (e.g., different model or vendor), implement `IAIProvider` and change the binding in `src/services/ai/index.ts`.

Prompt conditioning for the chat assistant ensures:

- Quiz-first behavior
- Support for **general education** and **medical** topics
- Emphasis on explanations, stepwise reasoning, and active recall

---

### 5. Running on device & testing

- Install **Expo Go** on your iOS/Android device.
- Ensure your phone and dev machine are on the same network.
- Run `npm run start` and scan the QR code with Expo Go.
- Test:
  - Onboarding, login/signup, and guest mode
  - Quiz generation (online), then force airplane mode to test offline review
  - Planner task creation, completion, and streak updates
  - AI assistant chat responses and typing indicator
  - Hitting free limits to see paywall prompts, then purchasing Premium via RevenueCat sandbox

---

### 6. Store submission (high level)

**iOS (App Store):**

1. Install EAS CLI: `npm install -g eas-cli`
2. Configure `eas.json` and your Apple account in Expo/EAS.
3. Ensure `app.json` `ios.bundleIdentifier` is unique and matches App Store settings.
4. Run `eas build --platform ios` and submit via Transporter or `eas submit`.

**Android (Google Play):**

1. Configure `android.package` in `app.json`.
2. Run `eas build --platform android --profile production`.
3. Upload the generated AAB to Google Play Console.

Make sure to:

- Provide a clear **privacy policy** (AI + analytics + subscriptions).
- Declare **in-app purchases** and link RevenueCat products.
- Test all purchase flows using sandbox/test accounts before going live.

---

### 7. Next steps / Customization

- Replace `assets/icon.png`, `assets/splash.png`, and `assets/adaptive-icon.png` with branded artwork.
- Hook your real backend implementation into the expected REST endpoints.
- Add analytics (e.g., Segment, Amplitude) if needed.
- Expand educational domains or specialization (e.g., USMLE, MCAT) by tweaking prompt conditioning and backend logic.



