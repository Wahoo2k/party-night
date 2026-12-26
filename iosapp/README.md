# Couch Commotion for iPhone and iPad

An Expo app: the phone's half of a game, full screen. The game runs on a TV or a computer.

**Status (23 Dec 2026):** the App Store edition is built from this folder and has run in the simulator only. The build in TestFlight
(internal group "Family") is older and is the kind Apple would question: never submit it. Nothing goes to Apple's review
without Tom's OK, and not before the developer account has moved to Toolshed Apps LLC (it is converted in place, same team id).

## Two editions

| | App Store edition (default) | Family edition (TestFlight only) |
|---|---|---|
| Code | `App.js`, `rules.js` | `family/` |
| Does | scan or type the code, name, play, rejoin | that, plus be the game screen, host on the phone, AirPlay |
| Switch on | `node edition.js store` | `node edition.js family` |

- After switching, make the Xcode project again: `npx expo prebuild --platform ios --clean`, then `cd ios && pod install`.
- The family parts are left out of the App Store build altogether, not hidden (Apple's rule 2.3.1). `test/iosapp.test.js` and the
  GitHub check both look for them.
- Both have the same bundle id, so a phone holds one or the other. TestFlight builds stop working after 90 days.

## The App Store edition

- The app's own: start screen, scanner with zoom, vibration, sound with the ringer off, "Back to room", screen kept awake in a game.
- `rules.js` lists what may open: the controller page (`play.html`) and, inside it, the picture of the TV (`watch.html`). The game
  screen, hosting, the shop and account pages are refused by the app itself, so a website change can't bring them in.
- The page and the app talk through `window.ccApp` (js/play.js): the app passes the name; the page reports its room (`room`) and hands
  back when the player leaves (`home`). `test/iphoneapp-e2e.mjs` checks the page's half.
- **The TV's code opens the app** (Universal Links): `.well-known/apple-app-site-association` on the website, and `CC_LINKS=1` when making
  the Xcode project. Needs the Associated Domains capability on Apple's Certificates, Identifiers & Profiles page, which is locked
  until the account move is finished. Without it everything else works.
- App Store text, reviewer notes and privacy answers: `STORE.md` in this folder.

The controls stay on the website, so game changes reach the app without a new App Store version. Only changes to this folder need a
new build.

## Never a blank screen (both editions)

- `watch.js` holds the rules, `page.js` ties them to React, `test/iosapp-page.test.js` runs them. Until the page says it has drawn
  something, the app shows the couch and a spinner; then a message with "Try again". It rebuilds a page that never came, that iOS ended
  or that stopped answering, and keeps trying while there is no connection.
- `plugins/launch.js`: the couch on blue while iOS starts the app (it was black).
- `WKAppBoundDomains` (app.json) is for the App Store edition only. With that list in Info.plist and a web view that doesn't keep to it,
  iOS cuts the page off from the app: no scan button, no vibration, no AirPlay. `app.config.js` takes it out of the family edition.
- React Native 0.88 has no `StyleSheet.absoluteFillObject`: spreading it does nothing, and a cover ends up under the page.

## AirPlay to a TV (family edition)

- Pieces: `family/modules/tv-screen` (Swift: the page shown on the TV), `family/plugins/tv-screen.js` (tells iOS about the TV and keeps the app
  to one window), `family/App.js` (the strip and remote under the page), and on the website `ccTvOn` / `ccTvRoom` (js/play.js,
  start.html) and `ccKey` / `tellApp` (js/tv.js). `test/airplay-e2e.mjs` checks the website half.
- The TV page and the phone page share storage, so a game the phone was already hosting carries on when the TV connects.
- The TV stops when the phone locks or another app is in front: iOS allows nothing else.
- iOS 27 apps have to ask for the TV (`registerSceneAccessory`); older versions offer it from Info.plist. Both are in.
- Push a branch named `airplay…` to compile it and get simulator pictures (`.github/workflows/ios-check.yml`, no signing, no Expo
  credits). `-fakeTv` puts a small stand-in TV on the simulated phone. A real Apple TV can only be tried on a real iPhone.

## First build (once, from a computer, about 10 minutes of typing plus a 20 to 30 minute build)

Apple signing needs a person to sign in, so the first build cannot be started from GitHub.

    cd iosapp
    npm install
    npx eas-cli@latest login            # the Expo account (wahoo2k)
    npx eas-cli@latest build --platform ios --profile production --auto-submit

Answer yes when it offers to manage certificates and to create the app in App Store Connect; sign in with the Apple
developer account when asked. When it finishes, the build shows up in TestFlight after Apple's processing.

## Later builds: from Tom's Mac with Xcode (no Expo credits) — the usual way

Tom's copy of the repo is `~/couch-commotion` on the Mac mini; the Xcode project is `iosapp/ios/` there (made by Expo
prebuild, not in git). Xcode must be signed in to the Apple developer account. Paste into Terminal:

```bash
cd ~/couch-commotion/iosapp && git pull && npm install && node edition.js && \
/usr/libexec/PlistBuddy -c "Set :CFBundleVersion $(date +%y%m%d%H%M)" ios/CouchCommotion/Info.plist && \
cat > /tmp/export.plist <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>method</key><string>app-store-connect</string>
  <key>destination</key><string>upload</string>
  <key>signingStyle</key><string>automatic</string>
</dict></plist>
EOF
cd ~/couch-commotion/iosapp && \
xcodebuild -workspace ios/CouchCommotion.xcworkspace -scheme CouchCommotion -configuration Release \
  -destination 'generic/platform=iOS' -archivePath /tmp/CouchCommotion.xcarchive -allowProvisioningUpdates archive && \
xcodebuild -exportArchive -archivePath /tmp/CouchCommotion.xcarchive -exportOptionsPlist /tmp/export.plist \
  -exportPath /tmp/cc-export -allowProvisioningUpdates && echo "UPLOADED - check TestFlight in ~10 min"
```

About 5 minutes; it ends with `EXPORT SUCCEEDED` and `UPLOADED`. The build number is the date and time, so it is
always higher than the last one. "Upload Symbols Failed ... dSYM" warnings are harmless. The build appears in
TestFlight about 10 minutes later.

**The family edition** needs its Xcode project made afresh first, because the parts differ; do this before the block above, and put
`DEVELOPMENT_TEAM=C3YYGV7Q8C` after the first `xcodebuild … archive` line (a fresh project has no team in it):
`node edition.js family && npx expo prebuild --platform ios --clean && (cd ios && pod install)`.

If a change adds a native module or changes `app.json` (permissions, icons, plugins), regenerate the Xcode project
first: `npx expo prebuild --platform ios` then `cd ios && pod install`, and re-check signing in Xcode.

## Later builds: GitHub (spends Expo credits)

GitHub → Actions → "iPhone app" → Run workflow. It needs the `EXPO_TOKEN` repository secret (made at
expo.dev → Account settings → Access tokens). Each run spends an Expo build.
