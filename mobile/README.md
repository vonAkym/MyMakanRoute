# MyMakanRoute mobile app

React Native app built with Expo. It has the same four modules, screens and look as the web app in `web/`, laid out for a phone with five bottom tabs: Discover, Trip, My Trips, Analytics and Profile.

## Run it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. On your computer (Node 20 or newer):

   ```bash
   cd mobile
   npm install
   npx expo install expo-splash-screen react-native-reanimated react-native-worklets
   npx expo install --fix   # lines the package versions up with the Expo SDK
   npx expo start
   ```

3. Scan the QR code in the terminal with Expo Go (Android) or the Camera app (iPhone). The phone and the computer must be on the same Wi-Fi. If they are not, run `npx expo start --tunnel`.

## Splash and loading screens

- **Native splash** (`app.json`, `expo-splash-screen` plugin): the mascot (`assets/splash-icon.png`) on `#0b0b0b`. Expo Go may show its own splash first; a development or store build shows ours.
- **Animated splash** (`src/components/AnimatedSplashScreen.js`): takes over from the native splash with the same mascot at the same size, then plays the logo reveal over the app (about 6.5 s in total with the native splash, timed to match the reference video). `App.js` loads the fonts in `try / catch / finally`, so the app always leaves the splash, even if fonts fail.
- **Loading screen** (`src/components/LoadingScreen.js`): `<LoadingScreen visible={busy} variant="fullscreen" | "overlay" message="..." />`. `message` can be a list that rotates. Used on the Trip tab while ACO plans the route.
- **Preview:** in development, the home page has a "Preview splash and loader" button (`ScreensDemoPage`).
- The mascot comes from the SRD slides: `assets/mascot.svg` (source) and `assets/mascot.png` (840 x 1040, used in the app). The web uses the same SVG at `web/src/assets/mascot.svg`.

## Demo mode

If `EXPO_PUBLIC_API_URL` is empty (the default), the app runs in **demo mode**, like the GitHub Pages web demo. The 55 SAMPLE places and all the logic run on the phone:

- the hidden gem rule
- Dijkstra and ACO with opening hours
- the nearest neighbour and brute force baselines
- DBSCAN food clusters
- the suggestion recommender

The code for this is in `src/demo/`, the same files as `web/src/demo/`. Keep the two copies in step.

To use the real backend, copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the server's address on your network, for example `http://192.168.1.10:3000`.

Login, registration, profile and saved trips are kept on the phone only. They work in demo mode until Phase 2B adds real accounts.

## Screens and submodules

| Page (bottom tab) | Module: submodules |
| --- | --- |
| HomePage | Landing page |
| FoodDiscoveryPage, PlaceDetailPage | Food Discovery: Food Place Searching (with filters), Hidden Gem Highlighting, Food Place Visualisation |
| ItineraryPlannerPage | Food Hopping: Itinerary Planner, Route Planner, Itinerary Review and Customisation |
| PastFoodHoppingPage | Food Hopping: Past Food Hopping Visualisation |
| FoodStallsAnalyticsPage | Food Stalls Analytics: Food Places Visualisation, Food Places Analysis, Food Place Suggestion |
| LoginPage, RegistrationPage, ProfilePreferencePage | User Management: Login, Registration, Profile and Preference Setup |

## Folders

The same layout as `web/src/`, so a file on one side has a twin on the other:

```
index.js            Expo entry: shows src/App.js
src/App.js          providers + navigation (stack + bottom tabs); web: main.jsx + App.jsx
src/api/            client.js + one file per module (foodDiscovery, foodHopping,
                    foodStallsAnalytics, userManagement): the same code as web/src/api
src/context/        AuthContext (demo user), TripBasketContext (trip basket), as on the web
src/pages/          one page per screen, named like the web pages
src/components/     shared UI with the web names (AppShell, PlaceCard, PlaceMap, LabelBadge,
                    FilterPanel, SuggestionsCard, AlgorithmComparisonCard, FoodClustersCard ...)
                    + ui.js (small building blocks: text, card, button, chip, field)
src/lib/            constants.js, format.js (as on the web), storage.js (kept in memory on the phone)
src/styles/         theme.js: colours, fonts and spacing from the web design tokens
src/demo/           demo mode: the same files as web/src/demo + the 55 SAMPLE places
```

Only `api/client.js` (reads `EXPO_PUBLIC_API_URL`) and `lib/storage.js` (no localStorage on a phone) differ from the web copies; `demo/discovery.js` and `demo/timeWindows.js` add a Malaysia-time fallback for phones without time zone data.
