// Expo config plugin for modules/tv-screen: tells iOS the app has something of its own to show on a TV, and keeps the
// app to one window (iOS wants "several scenes" allowed for the TV, which on an iPad would also allow a second app window).
const { withInfoPlist, withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

const DELEGATE = `internal import Expo
import UIKit

@objc(SceneDelegate)
class SceneDelegate: ExpoAppSceneDelegate {
  // Written by plugins/tv-screen.js: a second app window (iPad) closes itself; one phone page is one player.
  override func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
    let others = UIApplication.shared.connectedScenes.filter { $0 !== scene && $0.session.role == .windowApplication }
    if !others.isEmpty {
      UIApplication.shared.requestSceneSessionDestruction(session, options: nil)
      return
    }
    super.scene(scene, willConnectTo: session, options: connectionOptions)
  }
}
`;

module.exports = config => {
  config = withInfoPlist(config, c => {
    const m = c.modResults.UIApplicationSceneManifest;
    if (!m?.UISceneConfigurations?.UIWindowSceneSessionRoleApplication) throw new Error('tv-screen: Expo no longer writes a scene manifest; check SceneDelegate.');
    m.UIApplicationSupportsMultipleScenes = true;
    m.UISceneConfigurations.UIWindowSceneSessionRoleExternalDisplayNonInteractive = [
      { UISceneConfigurationName: 'TV', UISceneDelegateClassName: 'CCTvSceneDelegate' },
    ];
    return c;
  });
  return withDangerousMod(config, ['ios', c => {
    const file = path.join(c.modRequest.platformProjectRoot, c.modRequest.projectName, 'SceneDelegate.swift');
    if (!fs.existsSync(file)) throw new Error('tv-screen: SceneDelegate.swift is missing; check the Expo version.');
    fs.writeFileSync(file, DELEGATE);
    return c;
  }]);
};
