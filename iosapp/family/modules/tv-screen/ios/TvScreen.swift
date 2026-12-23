import UIKit
import WebKit

/// The game's TV page, kept for as long as the app runs, so a dropped AirPlay connection picks up where it left off.
@MainActor
final class TvScreen: NSObject {
  static let shared = TvScreen()
  static let hosts: Set<String> = ["couchcommotion.com", "www.couchcommotion.com"]
  static let keys: Set<String> = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "Back"]

  var onTv: ((Bool) -> Void)?
  var onRoom: ((String) -> Void)?
  private(set) var isOn = false
  private var page: URL?
  private var web: WKWebView?
  private weak var stage: UIViewController?
  private var registration: AnyObject?

  /// iOS 26 and earlier offer the TV by themselves (Info.plist, see plugins/tv-screen.js). iOS 27 wants to be asked.
  func listen() {
    #if targetEnvironment(simulator)
    if ProcessInfo.processInfo.arguments.contains("-fakeTv") { fakeTv(); return }
    #endif
    #if compiler(>=6.4)
    if #available(iOS 27.0, *), registration == nil, let root = Self.phoneRoot() {
      let scene = UISceneConfiguration()
      scene.delegateClass = TvSceneDelegate.self
      registration = root.registerSceneAccessory(UISceneAccessory.externalNonInteractive(sceneConfiguration: scene))
    }
    #endif
  }

  #if targetEnvironment(simulator)
  /// For checking without a TV: the 1920×1080 TV picture, shrunk, in a window at the top of the simulated phone.
  private var fake: UIWindow?
  private func fakeTv() {
    guard fake == nil, let scene = Self.phoneRoot()?.view.window?.windowScene else { return }
    let wide = scene.coordinateSpace.bounds.width, stage = TvStage()
    let window = UIWindow(windowScene: scene)
    window.frame = CGRect(x: 0, y: 60, width: wide, height: wide * 9 / 16)
    window.clipsToBounds = true
    window.windowLevel = .alert
    let root = UIViewController()
    window.rootViewController = root
    window.isHidden = false
    root.addChild(stage)
    stage.view.bounds = CGRect(x: 0, y: 0, width: 1920, height: 1080)
    stage.view.center = CGPoint(x: wide / 2, y: wide * 9 / 32)
    stage.view.transform = CGAffineTransform(scaleX: wide / 1920, y: wide / 1920)
    root.view.addSubview(stage.view)
    fake = window
    appear(in: stage)
  }
  #endif

  private static func phoneRoot() -> UIViewController? {
    UIApplication.shared.connectedScenes
      .compactMap { $0 as? UIWindowScene }
      .filter { $0.session.role == .windowApplication }
      .flatMap { $0.windows }
      .first { $0.rootViewController != nil }?.rootViewController
  }

  // MARK: the TV comes and goes

  func appear(in controller: UIViewController) {
    stage = controller
    isOn = true
    attach()
    hush(false)
    onTv?(true)
  }

  func disappear(from controller: UIViewController?) {
    guard stage == nil || stage === controller else { return }
    hush(true)
    web?.removeFromSuperview()
    stage = nil
    isOn = false
    onTv?(false)
  }

  // MARK: the page

  func load(_ url: URL) {
    guard url.scheme == "https", Self.hosts.contains(url.host ?? "") else { return }
    if web != nil, page == url { attach(); return }
    page = url
    let view = web ?? makeWeb()
    web = view
    attach()
    view.load(URLRequest(url: url))
  }

  func key(_ name: String) {
    guard Self.keys.contains(name) else { return }
    web?.evaluateJavaScript("window.ccKey&&window.ccKey('\(name)');0")
  }

  func hush(_ on: Bool) {
    web?.evaluateJavaScript("window.partyHush&&window.partyHush(\(on));0")
  }

  private func attach() {
    guard let web, let box = stage?.view, web.superview !== box else { return }
    web.frame = box.bounds
    web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    box.addSubview(web)
  }

  private func makeWeb() -> WKWebView {
    let config = WKWebViewConfiguration()
    config.allowsInlineMediaPlayback = true
    config.mediaTypesRequiringUserActionForPlayback = []          // narration and music start by themselves
    config.applicationNameForUserAgent = "CouchCommotionApp/2 CCAirPlay"
    config.userContentController.add(self, name: "ccTv")
    let view = WKWebView(frame: .zero, configuration: config)
    view.navigationDelegate = self
    view.isOpaque = false
    view.backgroundColor = TvStage.night
    view.scrollView.isScrollEnabled = false
    view.scrollView.contentInsetAdjustmentBehavior = .never
    return view
  }

  private func retry() {
    DispatchQueue.main.asyncAfter(deadline: .now() + 6) { [weak self] in
      MainActor.assumeIsolated {
        guard let self, let page = self.page else { return }
        self.web?.load(URLRequest(url: page))
      }
    }
  }
}

extension TvScreen: WKScriptMessageHandler {
  func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
    guard message.frameInfo.isMainFrame, Self.hosts.contains(message.frameInfo.securityOrigin.host),
      let body = message.body as? [String: Any], body["t"] as? String == "room",
      let code = body["code"] as? String, code.range(of: "^[A-Z]{4}$", options: .regularExpression) != nil else { return }
    onRoom?(code)
  }
}

extension TvScreen: WKNavigationDelegate {
  func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
    let url = action.request.url
    let inFrame = action.targetFrame.map { !$0.isMainFrame } ?? false
    decisionHandler(inFrame || Self.hosts.contains(url?.host ?? "") ? .allow : .cancel)
  }

  func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { retry() }

  // iOS ended the page to save memory: the game is saved on the phone, so loading again brings it back.
  func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { if let page { webView.load(URLRequest(url: page)) } }
}

/// The plain dark screen the page sits on.
final class TvStage: UIViewController {
  static let night = UIColor(red: 0x14 / 255, green: 0x12 / 255, blue: 0x3A / 255, alpha: 1)
  override func viewDidLoad() {
    super.viewDidLoad()
    view.backgroundColor = Self.night
  }
}

/// iOS makes one of these when a TV connects. The name is used as text in Info.plist, so it is fixed here.
@objc(CCTvSceneDelegate)
final class TvSceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
    guard let tv = scene as? UIWindowScene else { return }
    tv.screen.overscanCompensation = .none
    let stage = TvStage()
    let window = UIWindow(windowScene: tv)
    window.rootViewController = stage
    window.isHidden = false          // not "make key": the keyboard belongs to the phone
    self.window = window
    TvScreen.shared.appear(in: stage)
  }

  func sceneDidDisconnect(_ scene: UIScene) {
    TvScreen.shared.disappear(from: window?.rootViewController)
    window = nil
  }
}
