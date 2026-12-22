# Couch Commotion for Fire TV with Vega OS

The newest Fire TV sticks run Vega OS, not Android, so the app in `tvapp/` does not run on them. This one shows the same
TV page (`https://couchcommotion.com/tv.html?app=vega`) full screen in Amazon's WebView. Fixes to the website reach it by
themselves; a new build is needed only when something in this folder changes.

## Build
Needs Amazon's Vega tools (SDK 2.0): developer.amazon.com/docs/vega/2.0/install-vega-sdk

    source ~/vega/env
    npm install
    npx tsc --noEmit && npx jest
    npm run build:release      # build/<chip>-release/couchcommotion_<chip>.vpkg

The virtual TV on an Apple silicon Mac takes the `aarch64` file. Which one a real stick takes has not been checked yet.

## Run on the virtual TV
    vega virtual-device start
    vega run-app build/aarch64-release/couchcommotion_aarch64.vpkg com.toolshedapps.couchcommotion.main -d VirtualDevice
    vega virtual-device stop

- Remote keys: `vega exec vda shell inputd-cli button_press KEY_RIGHT` (also `KEY_ENTER`, `KEY_BACK`, `KEY_HOMEPAGE`).
- Log: `vega exec vda shell loggingctl log -f`; the app's own lines start with `[cc]`.
- Page inspector and pictures: install the `build:debug` file, `vega exec vda forward tcp:9229 tcp:9229`, then
  `chrome://inspect` in Chrome. On the virtual TV the device's own `gwsi-tool-screenshooter` hung (22 Dec 2026), and its
  services restarted soon after each time.

## How it behaves
- `src/page.ts` holds what the app and the page say to each other; `src/App.tsx` is the screen.
- The first page (`assets/index.html`) only reports the browser's name, so the app can add ` CouchCommotionTV/… PartyNightTV/…`
  to the real one.
- Back asks the page (`window.partyBack()`); if the page has nowhere to go, or doesn't answer in 1.5 seconds, the app closes.
- Another app in front silences the page (`window.partyHush`).
- Only couchcommotion.com opens. If it can't load, the app says so and tries again every 6 seconds.
- Nothing here sells anything: `?app=` puts the page in its store-app mode (see `tvapp/STORE.md`).
- Raise `build-number` in `manifest.toml` for every upload to Amazon.
