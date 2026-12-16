# Cinema: movies and series app (Android + iOS, English + Arabic)

## What is inside
- Home: trending, now in cinemas, coming soon, series airing now, top rated series
- Search movies and series
- Title page: photo, trailer video, ratings, year, release date, director/creator, genres,
  length or seasons, story, cast with photos, similar titles
- Favorites (saved on the phone) and "For You" recommendations based on them
- English and Arabic with right-to-left layout

## Daily updates
Movies, series, ratings and trailers are loaded live from the data services, so no new app version
is needed to see new content. The home and "For You" screens reload by themselves on a new day, and
you can pull down on the home screen to reload at any time. Changes to the app itself (design or
features) need a new build and store update.

## 1. Get your free keys
1. TMDB (required): create an account at themoviedb.org, then Settings > API. Copy the "API Key" (v3).
2. OMDb (optional, adds IMDb / Rotten Tomatoes / Metacritic): https://www.omdbapi.com/apikey.aspx

Copy `.env.example` to `.env` and paste the keys there.

## 2. Try it on your phone
1. Install Node.js (LTS) on your computer.
2. In this folder run: `npm install` then `npx expo start`
3. Install "Expo Go" from Google Play or the App Store and scan the QR code
   (phone and computer on the same Wi-Fi).

## 3. Make the installable app
Before the first store upload you can change the app ID `com.cinemaguide.app` (two places in `app.json`).

    npm install -g eas-cli
    eas login
    eas env:create    # add EXPO_PUBLIC_TMDB_KEY (and the OMDb one) for preview and production

- Android file you can install directly (APK): `eas build -p android --profile preview`
- Google Play: `eas build -p android --profile production`
- iPhone / App Store (needs an Apple Developer account): `eas build -p ios --profile production`
  then `eas submit -p ios`

## Before publishing
- **Accounts:** Google Play costs $25 once; Apple costs $99 per year. New personal Google Play
  accounts must first run a test with 12 people for 14 days.
- **Data licences:** the free TMDB key is for non-commercial use. If the app will earn money
  (ads, subscriptions), ask TMDB for a commercial agreement, and check OMDb's terms too.
- **Credit:** TMDB also requires its official logo in an About/Credits section. Download it from
  themoviedb.org and add it next to the credit line at the bottom of Home.
- **Keys:** they are packaged inside the app, so someone could extract them. For a large public
  launch, put a small server between the app and the data services.
- Replace the icon in `assets/` if you have your own logo.

## Checks
`npm test` and `npm run typecheck`
