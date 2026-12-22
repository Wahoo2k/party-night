# Couch Commotion for iPhone and iPad

An Expo app that shows couchcommotion.com full screen and adds what a browser on iOS cannot do:

- no browser bars, and the screen stays awake during a game
- vibration (the page asks the app; web pages on iOS cannot vibrate)
- sound even with the ringer switch off
- a camera button on the join screen to scan the code on the TV
- links like `couchcommotion://join?code=ABCD` open straight into that room
- AirPlay: with Screen Mirroring on, the TV shows the game's TV page while this phone joins the room as a player and doubles
  as the TV remote (details below)

The game itself stays on the website, so game changes reach the app without a new App Store version. Only changes to
this folder need a new build.

**Status: in TestFlight (internal group "Family"). Builds so far were made on Tom's Mac with Xcode.**

## AirPlay to a TV

- Pieces: `modules/tv-screen` (Swift: the page shown on the TV), `plugins/tv-screen.js` (tells iOS about the TV and keeps the app
  to one window), `App.js` (the strip and remote under the page), and on the website `ccTvOn` / `ccTvRoom` (js/play.js,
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
cd ~/couch-commotion/iosapp && git pull && npm install && \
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

If a change adds a native module or changes `app.json` (permissions, icons, plugins), regenerate the Xcode project
first: `npx expo prebuild --platform ios` then `cd ios && pod install`, and re-check signing in Xcode.

## Later builds: GitHub (spends Expo credits)

GitHub → Actions → "iPhone app" → Run workflow. It needs the `EXPO_TOKEN` repository secret (made at
expo.dev → Account settings → Access tokens). Each run spends an Expo build.

## Before the App Store

- Apple can reject apps that are only a website in a wrapper. What this app adds is listed at the top; say so in the
  review notes, and mention that an iPad can be the shared screen.
- Selling inside an iPhone app normally has to go through Apple's own purchase system. Until that is decided the app
  must not show prices or a buy button. The shop is off everywhere today.
- Motion games ask for motion permission from a tap; confirm on a real phone.
- The bundle id is `com.toolshedapps.couchcommotion`. It cannot be changed after the first App Store submission.
