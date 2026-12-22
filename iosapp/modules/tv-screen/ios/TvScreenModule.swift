import ExpoModulesCore
import UIKit

/// What App.js can do with the TV: start(), load(url), key(name), hush(on), and two events: onTv { on } and onRoom { code }.
public class TvScreenModule: Module {
  public func definition() -> ModuleDefinition {
    Name("TvScreen")
    Events("onTv", "onRoom")

    // Listen for a TV. Called once the app's own screen is up, because iOS 27 ties the request to a view controller.
    AsyncFunction("start") { () -> Bool in
      MainActor.assumeIsolated {
        let tv = TvScreen.shared
        tv.onTv = { [weak self] on in self?.sendEvent("onTv", ["on": on]) }
        tv.onRoom = { [weak self] code in self?.sendEvent("onRoom", ["code": code]) }
        tv.listen()
        return tv.isOn
      }
    }.runOnQueue(.main)

    AsyncFunction("load") { (url: URL) in
      MainActor.assumeIsolated { TvScreen.shared.load(url) }
    }.runOnQueue(.main)

    AsyncFunction("key") { (name: String) in
      MainActor.assumeIsolated { TvScreen.shared.key(name) }
    }.runOnQueue(.main)

    AsyncFunction("hush") { (on: Bool) in
      MainActor.assumeIsolated { TvScreen.shared.hush(on) }
    }.runOnQueue(.main)
  }
}
