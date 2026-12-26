# Couch Commotion in the app stores

Written 29 Nov 2026. Store rules change often: re-read the linked policy pages before each submission.
Not legal advice.

## The approach: the apps play, the website sells
Every store wants its own billing (and its cut) for anything bought inside an app, and most also forbid an app
from pointing to another place to pay. The one model all of them accept without a commission is an app in which
nothing can be bought and nothing leads to a purchase: people sign in to an account they already have and play
what it owns. Google calls this "consumption-only" and allows any app to be one.

So, inside any of our apps (`IN_APP` in `js/packs.js`, set by the app's browser marker or `?app=`):
- No prices, no Buy buttons, no pricing page, no code that leads to checkout.
- A locked game says it is not on this screen and offers "Link this screen". Its code opens the account page in a
  link-only form (`?applink=1`): sign in to an existing account, link, done. No shop, no site menu, no new accounts.
- The words "buy", "price" and the website's shop never appear in the app. (Google allows a plain mention such as
  "go to our website"; Amazon's wording, "may not direct customers to use other methods of paying", is stricter,
  so we say nothing.)
- Buying happens at couchcommotion.com in a browser, which people reach from outside the app: the website, search,
  emails, the box art on social posts, the QR on a laptop-hosted game.

Cost of this choice: someone who finds the app first and never visits the website cannot buy from the TV. The free
games and the one free try of each paid game are the advertisement; the website is the till.

### What each store says (checked 29 Nov 2026)
| Store | Billing rule | Fee if we sold in the app | Our status |
|---|---|---|---|
| Google Play | Play billing required for digital goods bought in the app. Consumption-only apps allowed; may not link to a page that leads to another way to pay. US, UK and EEA programs allow outside links and other billing, for a fee. | 10% on the first $1M a year, plus 5% if Play billing is used. A purchase within 24 hours of an in-app link to the website also pays the fee, and needs program enrollment and transaction reporting. | Consumption-only: no fee. |
| Amazon Appstore (Fire TV, Fire tablets) | Amazon's purchasing required for digital content usable in the app; no directing customers elsewhere to pay; no account creation in the app without it. | Amazon's share (20-30% by program). | Consumption-only: no fee. Linking never creates an account. |
| Apple App Store | Same family of rules; the iPhone app already follows this model. | 15-30%. | Consumption-only today; see "Apple" below, not enough for a game. |
| Roku | Roku Pay required for any channel with purchases; sign-in must happen on the device (no phone linking). No web view: channels are written in Roku's own language. | 20%. | Not a fit. Would need the game rewritten, and its rules forbid our phone-link sign-in. Roku owners can cast or use a laptop. |

Later option if TV-first buyers matter: enroll in Google's US external-links program and pay 10% on purchases
made within a day of an in-app link. That only helps on Google; the other stores still need the quiet version.

### Fire TV has two kinds of device
Older and current Fire TV models run Fire OS (Android): our Android app works on them through the Amazon Appstore.
The newest sticks (4K Select, the 2026 Stick HD and Stick 4K) run Vega OS, which does not run Android apps
and blocks side-loading; reaching those needs a separate Vega app (see "Vega OS" below).

## One Android app
Package `com.toolshedapps.couchcommotion` (permanent once uploaded). One app for TVs, phones and tablets: it opens
the shared screen on a TV and the start page elsewhere. Targets Android 16 (API 36), which Play requires for phone
apps. Test builds use the id `…couchcommotion.test` and the public test key, and install beside the store app.
On phones and tablets (from 1.0.13) it matches the iPhone app: vibration, a "Scan the TV" button (Google's code
scanner, no camera permission), and `couchcommotion://join?code=ABCD` links. TVs don't get the bridge.

## Publishing to Google Play (steps that are Tom's are marked)
1. **Tom:** Play Console account as an organization, Toolshed Apps LLC ($25 once), owned by the Google account
   tom@toolshedapps.com (needs 2-step verification on). Needs the LLC's D-U-N-S number
   (the LLC already has one; it is in Tom's Apple developer enrollment email of 10 Nov 2026) and identity checks. Organization accounts skip the
   12-testers-for-14-days rule that personal accounts have.
2. **Tom:** make the upload key once and store it as two GitHub secrets (never in chat, never in the repo):
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`, then
   `PLAY_UPLOAD_KEYSTORE_B64` = the output of `base64 -i upload.jks`, and `PLAY_UPLOAD_PASSWORD` = its password.
   Keep `upload.jks` somewhere safe. Use Play App Signing (the default), so a lost upload key can be replaced.
3. Run the "TV app" workflow by hand with "Store build" ticked. It produces `app-release.aab` (Google) and
   `couch-commotion-amazon.apk` (Amazon) as a download on the run's page.
4. In Play Console: create the app (App, Free, name "Couch Commotion"), add the Android TV form factor, upload the
   bundle to Internal testing first, then Production.
5. Fill in: store listing (below), content rating questionnaire, target audience (13+; not directed at children),
   data safety (below), privacy policy URL https://couchcommotion.com/site/privacy.html, ads: none.
6. Review usually takes a few days; TV review checks that everything works with a remote.

## Amazon Appstore (Fire TV; rules checked 22 Dec 2026)
Which Fire TVs: this Android app runs on Fire OS 6 and later (Android 7.1 up). Fire OS 5 sticks (1st and 2nd generation) are
too old for it. Sticks with Vega OS (4K Select 2025, Stick HD 2026, Stick 4K 2026) need the Vega app below; most sticks
Amazon sells new today are Vega.

1. **Tom:** Amazon developer account (free) for Toolshed Apps LLC, with the tax and payout questions it asks.
2. Run the "TV app" workflow with "Store build" ticked. `couch-commotion-amazon.apk` in the download is Amazon's file: the
   same app without Google's code scanner. (Amazon signs it again with its own key; that is normal.)
3. Try it on a real Fire TV first (nobody has run the app on one yet).
4. Add new app > Android. Title Couch Commotion, category Games > Party or Casual, free, all countries we sell in.
   Devices: **Fire TV only** to start. Fire tablets can follow after a try on one.
5. Images, all in `tvapp/store/`: Fire TV icon `tv-banner-1280x720.png`, background `background-1920x1080.png`, TV screenshots
   `tv-*.jpg` (3 to 10), icon `icon-512.png` (and a 114 px copy, `icon-114.png`).
6. Text: the listing below, with "Works on Fire TV" in place of the Google TV line. Fire TV shows only the first 200
   characters of the short description, so it stands alone. Never mention buying, prices or the website's shop.
7. DRM: No (the app is free; the games are opened by our own server). Uses in-app purchasing: No. Ads: No.
8. Content rating and privacy: same answers as Google Play, minus the line about Google's scanner (not in this file).
9. Testing instructions for the reviewer:

```
Couch Commotion is a party game for one TV and several phones. The TV app shows the game; players join in a phone's web browser.

1. Open the app on Fire TV. The menu shows a four-letter room code and a QR code.
2. On a phone, scan the QR code, type a name and press Join. Most games need three or more players: open the same link on another phone or in another browser.
3. Choose a game with the remote and press the center button to start. Hands Up, GOAT Toss, A to Boom, Real or Rubbish, Noise Complaint and Picture Charades are free.
4. To open every game, go to Settings on the TV, then This screen, choose "Enter an access code" and type the code given with this submission.

Back returns to the previous screen. On the menu, pressing Back twice leaves the app. The app has no purchases and no ads.
```

   **Tom** adds the reviewer access code himself (Supabase, `party.screen_codes`); it is never kept here.
10. When it is approved: change "Fire TV is next" on `site/tv-setup.html` and the FAQ to the store link.

### Vega OS (the newest sticks)
Built 22 Dec in `vegaapp/` and run on Amazon's virtual TV only; not on a real stick, not submitted. See `vegaapp/README.md`. Vega apps may be a full-screen web page (Amazon's WebView part for React Native), so the TV page
carries over; arrows and OK work as they are, Back needs `allowSystemKeyEvents`. The file (.vpkg) can be added to the same
Amazon listing if the package name matches. It is built with Amazon's Vega tools on a Mac or Ubuntu.
Docs: developer.amazon.com/docs/vega (WebView guide, app-submission).

## Apple: selling on the website does not cover a game (checked 22 Dec 2026)
Guideline 3.1.3(b) lets an app open things bought on a website only "provided those items are also available as in-app purchases
within the app". The quiet, nothing-for-sale version that Google and Amazon accept is not on Apple's list for games. This
applies to the iPhone app as well as any Apple TV app, so the "Consumption-only" line for Apple in the table above is a
rejection risk. Ways out: sell the packs as in-app purchases too, or ship only the free games with no "Link this screen".
Apple TV has no web view (Human Interface Guidelines, "Web views": not supported in tvOS), so a real Apple TV app means
redrawing each game's TV screens.

## Listing (current text, 9 Dec 2026)
Counts are what the store app shows: the free games and the three launch packs. Today that is 24 party games, 6 of
them free, plus two quick games and a five-game Kids' corner. The website says the same (Control Room joined
Family Night and Picture Charades went free on 26 Dec). Held-back packs are not mentioned until they go on sale. Recount from
`js/packs.js` whenever a pack goes on sale, a game is renamed, or one is shelved.

- **Name:** Couch Commotion
- **Short description (80 max):** Party games for the TV. Everyone plays along on their own phone.
- **Full description:**

```
Couch Commotion turns the TV into game night. Put a game on the big screen and everyone joins from their own phone by scanning a code. No controllers, and nothing for players to install.

Everyone plays at once, so nobody sits and watches.

• 24 party games: drawing, bluffing, trivia, word games, voting and quick reactions. Most take 3 to 12 players, and some take up to 20.
• Six free games to start: Hands Up, GOAT Toss, A to Boom, Real or Rubbish, Noise Complaint and Picture Charades.
• Two one-minute quick games, and a Kids' corner of five short games for little ones.
• A recorded host voice that keeps the night moving.
• Family-friendly, with Kid mode and settings for volume, less motion and no timers.
• Other games open on a screen linked to your Couch Commotion account.
• Works on Google TV and Android TV, and on phones and tablets as the shared screen or a player's controller.

Players need a phone with a web browser and the game code. An internet connection is required.
```

- **Category:** Games > Party (or Casual). **Tags:** party, family, trivia, drawing.
- **Contact:** support@toolshedapps.com, https://couchcommotion.com

Do not use other companies' game names in the listing or keywords, and never "One Night" or "Ultimate Werewolf".
No prices, no "buy", no link to the shop in the listing (the store's rules for an app with no in-app billing).

History: 30 Nov text (with "Hot Potato") was live until 9 Dec. 5 and 8 Dec renames (Top Floor, Crack the Safe,
Light It Up, then Real or Rubbish, Flicker Phrase; Color Clash and Crack the Safe removed; card classics shelved
except Blackjack, which the store apps hide) are folded into the text above.
All screenshots were retaken 25 Dec in the current look: five TV (`tv-*.jpg`) and five phone (`phone-*.jpg`). What Google Play shows is noted in BACKLOG.md.
To retake them: `STORE=1 node tools/promo/screens.mjs <out>` (menu, join, two phone screens) and, with the local server running,
`STORE=1 NOFINGER=1 KEYS=8 node tools/gamevideo/film.mjs <funny|pindrop|trivia> <out>`, then pick frames.

## Data safety answers (match the privacy page)
- Collected: app activity (which games start and end, page opens, button presses), diagnostics (error messages),
  device type. Linked to a random id, not to a person. Purpose: analytics and app functionality. Not sold, not
  shared for advertising. Encrypted in transit.
- Optional account: email address (sign-in), purchase history (made on the website). Deletion by emailing support.
- Players' names and what they type are sent to the other screens in the room and not kept.
- No ads. No location, contacts, photos, or microphone.
- From 1.0.13: Google's code scanner (ML Kit, in Google Play services) sends device information (model, system
  version) to Google for diagnostics, encrypted, not shared with third parties
  (developers.google.com/ml-kit/android-data-disclosure). Checked 30 Nov: the Play form already declares
  Diagnostics and Device or other IDs as collected, so no change was needed.

### To check at the next submission (found 5 Dec, launch-readiness run; not legal advice)
The answers above were written on 29–30 Nov. Three things the product does now are not in them. Read Google's
definitions before changing the form; these may or may not count as "collected":
- **Selfie characters** (1 Dec): a player can take a photo for their character. A 128-pixel copy goes from the phone
  to the TV through the game-room relay and is kept in the TV's memory for the night only. The line "No ... photos"
  above is no longer the whole story. Google exempts data that is only processed in passing, but the form should be
  answered knowingly. Phones mostly play in a browser, not in the app; the Android app on a phone (1.0.13) can do it too.
- **Typed answers kept without names**: survey-game answers (question, answer, a count) and A to Boom words the room
  accepted (word, category, a scrambled TV code). The line "what they type ... not kept" is true for everything else.
  The privacy page describes both.
- **Tester flags** (admin-linked screens only, so not customers): a note plus a picture of the TV and the phone screen.

Also checked 5 Dec in a browser set up like the app (`?app=1`): the launcher, a locked game's screen and the "Link
this screen" sheet show no price and no word about buying (the only web address is the one for joining); Blackjack
and Bingo are absent; the account page opened from the code is the link-only form; a phone hosting with no TV is
offered only games on this screen's menu. `test/shop-e2e.mjs` now checks the launcher and the lock screen on every run.
Not checked: the installed app itself on a TV.

## Images
In `tvapp/store/`: `icon-512.png`, `feature-1024x500.png`, `tv-banner-1280x720.png`, `background-1920x1080.png`
(Amazon), five TV screenshots (1920x1080) and five phone screenshots (1080x1920), all retaken 25 Dec. The screenshots are the real
game in test mode with the test-only buttons removed and the address shown as couchcommotion.com.

## Still to do
- A check on a real phone that the app looks right edge to edge under Android 15/16.
