// Which edition the next build makes: `node edition.js store` (the App Store controller, the default) or
// `node edition.js family` (TestFlight only: also the game screen and AirPlay). `node edition.js` says which is on.
// The family edition is on when modules/tv-screen exists. That copy is git-ignored, so a fresh checkout is always the
// App Store edition and the AirPlay code is left out of it altogether, not hidden.
const fs = require('fs');
const path = require('path');
const live = path.join(__dirname, 'modules');
const isFamily = () => fs.existsSync(path.join(live, 'tv-screen', 'expo-module.config.json'));
module.exports = { isFamily };
if (require.main === module) {
  const want = process.argv[2];
  if (want && !['store', 'family'].includes(want)) { console.error('Use: node edition.js [store|family]'); process.exit(1); }
  if (want) {
    fs.rmSync(live, { recursive: true, force: true });
    if (want === 'family') fs.cpSync(path.join(__dirname, 'family', 'modules'), live, { recursive: true });
    console.log('Now make the Xcode project again: npx expo prebuild --platform ios --clean');
  }
  console.log('Edition: ' + (isFamily() ? 'family (TestFlight only)' : 'store (App Store controller)'));
}
