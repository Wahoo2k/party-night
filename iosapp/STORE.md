# App Store: listing, reviewer notes, privacy answers

For the App Store edition only (`node edition.js store`). Written 23 Dec 2026. Nothing is submitted without Tom's OK, and not before the
Apple account carries the Toolshed Apps LLC name. No prices, shop links or other phone brands in any of this text.

## Listing

**Name** (30 max)

```
Couch Commotion
```

**Subtitle** (30 max)

```
The controller for game night
```

**Promotional text** (170 max)

```
Scan the code on the TV and you're in. Your phone becomes your buzzer, answer sheet and sketchpad for party games everyone plays at once.
```

**Description**

```
Couch Commotion puts party games on the TV and a controller in everyone's hand. This app is the controller.

Someone opens Couch Commotion on a TV or computer. You scan the code on the screen, type your name, and your phone turns into whatever the game needs: buttons, answers, a drawing pad, a secret only you can see.

Everyone plays at the same time, so nobody sits and watches.

- Scan the code from the couch, with zoom for a TV across the room
- Full screen, with nothing in the way of the game
- Feel it when it's your turn or time is running out
- Lock your phone or take a call, then go straight back to your seat
- No account and no ads

You need a TV or computer running Couch Commotion in the same game. This app does not run the games on its own.
```

**Keywords** (100 max)

```
party game,game night,family game,trivia,drawing,bluff,controller,buzzer,group,tv,friends,quiz
```

- **Category:** Games (Family, Trivia). **Price:** free. **In-app purchases:** none. **Countries:** United States (the 11 Dec plan).
- **Support address:** https://toolshedapps.com · **Privacy address:** https://couchcommotion.com/site/privacy.html
- **Copyright:** 2026 Toolshed Apps LLC
- **Pictures:** a 6.9-inch iPhone set and a 13-inch iPad set, taken in the app. Show the start screen and real controls next to a TV.

## Notes for the reviewer

```
Couch Commotion is the phone controller for party games that run on a TV or computer. It does not run a game by itself, so please have a computer next to the iPhone. One person can test everything.

1. On a computer, open https://couchcommotion.com/tv.html in Chrome, Edge or Safari. This is the TV side.
2. Choose "Real or Rubbish". It is free. The screen shows a QR code and a four-letter room code.
3. In the app, type any name, tap "Scan the code on the TV" and point the phone at the QR code. Or type the four letters and tap Join.
4. On the computer, click "Add a bot" twice so there are other players, then start the game. The host explains the rules first, then the phone shows the answer buttons.
5. To see rejoining: lock the phone for a minute and unlock it, or close the app and tap "Back to room".

A video of a real iPhone and TV is attached.

Purchases: the app is free, has no in-app purchases and unlocks nothing. Some games on the TV side are sold on our website to the person who runs the TV. Players never pay, and the app contains no prices, purchase links or account sign-in.

What is built into the app: the start screen, the QR scanner with zoom, haptic feedback, rejoining a game, and links that open a room. The game controls come from our own website so that a new game's controls match the TV. The app opens only its controller page.

Camera: used to scan the code, and for a selfie character if the host allows it and the player chooses it.
Motion: a game may use tilting or shaking.
What players type: names are checked for rude words, the host can remove a player, and each phone has a "Report something" button.
```

Tom fills in the contact name, phone and email there. Attach the video. No sign-in is needed, so leave the demo account empty.

## Privacy answers (App Store Connect, "App Privacy")

Check these against `site/privacy.html` on the day; the page wins. None of it is used for tracking.

| Apple's name | Collect? | Linked to the person | Why |
|---|---|---|---|
| Product interaction | Yes | No | counts of what is opened and played |
| Device ID (our own random id) | Yes | No | telling 20 visits from 20 visitors |
| Crash data, other diagnostic data | Yes | No | error messages from the page |
| Other user content | Yes | No | "Report something" text; survey answers and A to Boom words, saved without who typed them |
| Name, photos | No | | nicknames and selfies pass through to the TV and are not kept |
| Email, purchases, location, contacts | No | | the app has no accounts or shop |

## Before submitting

- [ ] The account shows Toolshed Apps LLC, and the Certificates, Identifiers & Profiles page works again.
- [ ] Associated Domains switched on for the app id; build made with `CC_LINKS=1`; the iPhone camera on the TV's code opens the app.
- [ ] Tried on a real iPhone and iPad with the real TV: scan, zoom, a whole game, lock and unlock, leave, rejoin, vibration, sound,
      save a picture, selfie, Shake Break style motion.
- [ ] Video recorded; pictures made; age rating questions answered (match the Google Play answers in `tvapp/STORE.md`).
- [ ] An attorney has read the listing and privacy page, if Tom wants that before release.
- [ ] Tom says to submit.
