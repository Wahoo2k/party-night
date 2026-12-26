// Expo config plugin: the picture iOS shows while the app itself is still starting. Expo's own is plain black without another
// package, which looks like an app that didn't open (Tom, 25 Dec). This puts the couch on the app's blue, like the next screen.
const { withDangerousMod, withInfoPlist } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');
const info = { version: 1, author: 'expo' };
module.exports = config => {
  config = withInfoPlist(config, c => {
    delete c.modResults.UILaunchStoryboardName;
    c.modResults.UILaunchScreen = { UIColorName: 'LaunchBlue', UIImageName: 'LaunchCouch' };
    return c;
  });
  return withDangerousMod(config, ['ios', c => {
    const art = path.join(c.modRequest.platformProjectRoot, c.modRequest.projectName, 'Images.xcassets');
    const put = (name, json) => { fs.mkdirSync(path.join(art, name), { recursive: true }); fs.writeFileSync(path.join(art, name, 'Contents.json'), JSON.stringify({ ...json, info })); };
    put('LaunchBlue.colorset', { colors: [{ idiom: 'universal', color: { 'color-space': 'srgb', components: { red: '0x14', green: '0x12', blue: '0x3A', alpha: '1.000' } } }] });
    put('LaunchCouch.imageset', { images: [{ idiom: 'universal', filename: 'couch.png', scale: '3x' }] });
    fs.copyFileSync(path.join(c.modRequest.projectRoot, 'assets', 'couch.png'), path.join(art, 'LaunchCouch.imageset', 'couch.png'));
    return c;
  }]);
};
