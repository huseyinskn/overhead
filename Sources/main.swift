import AppKit
import Carbon
import SwiftUI

// MARK: - Komut satırı: Overhead --bildir "Başlık" "Mesaj" [sf.symbol]
let bildirimAdi = Notification.Name("com.huseyinskn.overhead.bildirim")
let cliArgs = CommandLine.arguments
// Overhead <eylem> anahtar=değer ...   (eylemler: bildir, etkinlik, bitir, odak)
let cliActions: Set<String> = ["bildir", "etkinlik", "bitir", "odak", "notify", "activity", "end", "focus"]
if cliArgs.count > 1 && cliArgs[1] == "--kancalar" {
    print(NotchModel.claudeHooksJSON)
    exit(0)
}
if cliArgs.count > 1 {
    var info: [String: String]? = nil
    if cliArgs[1] == "--bildir" {
        info = ["action": "bildir",
                "baslik": cliArgs.count > 2 ? cliArgs[2] : "Bildirim",
                "mesaj": cliArgs.count > 3 ? cliArgs[3] : "",
                "ikon": cliArgs.count > 4 ? cliArgs[4] : "bell.fill"]
    } else if cliActions.contains(cliArgs[1]) {
        var d = ["action": cliArgs[1]]
        for a in cliArgs.dropFirst(2) {
            guard let eq = a.firstIndex(of: "=") else { continue }
            d[String(a[..<eq])] = String(a[a.index(after: eq)...])
        }
        info = d
    }
    if let info {
        DistributedNotificationCenter.default().postNotificationName(
            bildirimAdi, object: nil, userInfo: info, deliverImmediately: true)
        exit(0)
    }
}

// MARK: - Panel penceresi
final class NotchPanel: NSPanel {
    init() {
        super.init(contentRect: .zero,
                   styleMask: [.borderless, .nonactivatingPanel],
                   backing: .buffered, defer: false)
        isOpaque = false
        backgroundColor = .clear
        hasShadow = false
        collectionBehavior = [.canJoinAllSpaces, .stationary, .fullScreenAuxiliary, .ignoresCycle]
        isMovable = false
        hidesOnDeactivate = false
        isFloatingPanel = true
        // isFloatingPanel seviyeyi 3'e çektiği için seviye ondan SONRA ayarlanmalı:
        // menü çubuğunun (24) ve Dock katmanının (20) üstünde olsun
        level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.mainMenuWindow)) + 3)
        ignoresMouseEvents = true
    }
    override var canBecomeKey: Bool { true }
    override var canBecomeMain: Bool { false }
    // Menü çubuğunun üstüne yerleşebilmek için
    override func constrainFrameRect(_ frameRect: NSRect, to screen: NSScreen?) -> NSRect { frameRect }
}

// İlk tıklamayı da kabul eden SwiftUI görünümü (panel öne gelmeden tıklanabilsin)
final class ClickThroughHostingView<Content: View>: NSHostingView<Content> {
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
}

// MARK: - Uygulama
final class AppDelegate: NSObject, NSApplicationDelegate {
    let model = NotchModel()
    var panel: NotchPanel!
    var screen: NSScreen?
    var timer: Timer?
    var battery: BatteryMonitor!
    var slowTimer: Timer?
    var halfTicks = 0
    var hoverSince: Date?
    var leaveSince: Date?
    var hotKeyRef: EventHotKeyRef?

    func applicationWillFinishLaunching(_ notification: Notification) {
        NSAppleEventManager.shared().setEventHandler(
            self, andSelector: #selector(handleURL(_:reply:)),
            forEventClass: AEEventClass(kInternetEventClass), andEventID: AEEventID(kAEGetURL))
    }

    // overhead://<eylem>?anahtar=değer   örn. overhead://etkinlik?id=derleme&baslik=Derleniyor&ilerleme=40
    @objc func handleURL(_ event: NSAppleEventDescriptor, reply: NSAppleEventDescriptor) {
        guard var str = event.paramDescriptor(forKeyword: keyDirectObject)?.stringValue else { return }
        str = str.replacingOccurrences(of: "+", with: "%20")
        let comps = URLComponents(string: str)
            ?? URLComponents(string: str.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? "")
        guard let comps else { return }
        let q = Dictionary((comps.queryItems ?? []).map { ($0.name, $0.value ?? "") }, uniquingKeysWith: { a, _ in a })
        model.handle(action: comps.host ?? "bildir", q)
    }

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)

        panel = NotchPanel()
        let host = ClickThroughHostingView(rootView: NotchRootView(m: model))
        host.sizingOptions = []
        panel.contentView = host
        layoutPanel()
        panel.orderFrontRegardless()

        model.requestClose = { [weak self] in self?.close() }
        model.chat.onReply = { [weak self] text in
            guard let self, self.model.state == .closed || self.model.tab != .ai else { return }
            let one = text.replacingOccurrences(of: "\n", with: " ")
            self.model.post(NotchNotification(title: "Yanıt hazır", body: String(one.prefix(80)),
                                              icon: "sparkles", tint: .orange))
        }
        NotificationCenter.default.addObserver(forName: NSWindow.didResignKeyNotification, object: panel, queue: .main) { [weak self] _ in
            self?.model.pinned = false
        }
        registerHotKey()
        model.media = MediaController(model: model)
        model.media.start()
        battery = BatteryMonitor(model: model)
        battery.start()
        model.loadShelf()
        model.loadNotes()
        let slow = Timer(timeInterval: 0.5, repeats: true) { [weak self] _ in
            guard let self else { return }
            self.model.pollClipboard()
            self.halfTicks += 1
            if self.halfTicks % 2 == 0 { self.model.tickActivities() }
        }
        RunLoop.main.add(slow, forMode: .common)
        slowTimer = slow

        NotificationCenter.default.addObserver(
            self, selector: #selector(screensChanged),
            name: NSApplication.didChangeScreenParametersNotification, object: nil)
        DistributedNotificationCenter.default().addObserver(
            self, selector: #selector(remoteNotification(_:)),
            name: bildirimAdi, object: nil, suspensionBehavior: .deliverImmediately)

        let t = Timer(timeInterval: 1.0 / 30.0, repeats: true) { [weak self] _ in self?.tick() }
        RunLoop.main.add(t, forMode: .common)
        timer = t

        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self] in
            self?.model.post(NotchNotification(
                title: "Overhead hazır", body: self?.model.island == true ? "Fareyi ekranın üstündeki adaya getir" : "Fareyi çentiğin üstüne getir",
                icon: "sparkles", tint: .white, record: false))
        }
    }

    @objc func screensChanged() { layoutPanel() }

    @objc func remoteNotification(_ n: Notification) {
        var q: [String: String] = [:]
        for (k, v) in n.userInfo ?? [:] { if let k = k as? String { q[k] = "\(v)" } }
        model.handle(action: q.removeValue(forKey: "action") ?? "bildir", q)
    }

    /// Farenin bulunduğu ekran (bulunamazsa ana ekran)
    func screenUnderMouse() -> NSScreen {
        let p = NSEvent.mouseLocation
        return NSScreen.screens.first(where: { NSMouseInRect(p, $0.frame, false) }) ?? NSScreen.main ?? NSScreen.screens[0]
    }

    func layoutPanel(on target: NSScreen? = nil) {
        let s = target ?? screenUnderMouse()
        screen = s
        // Çentikli ekranda gerçek çentiğin ölçüsü; çentiksiz ekranda Dynamic Island benzeri yüzen kapsül
        // Test için: OVERHEAD_ISLAND=1 ile çentikli ekranda da ada gösterilir
        let forceIsland = ProcessInfo.processInfo.environment["OVERHEAD_ISLAND"] == "1"
        if !forceIsland, s.safeAreaInsets.top > 0, let l = s.auxiliaryTopLeftArea, let r = s.auxiliaryTopRightArea {
            model.island = false
            model.notch = CGSize(width: s.frame.width - l.width - r.width, height: s.safeAreaInsets.top)
        } else {
            model.island = true
            model.notch = CGSize(width: 150, height: 30)
            // Testte gerçek çentiğin arkasında kalmasın diye altına iner
            model.islandTop = forceIsland ? s.safeAreaInsets.top + 6 : 6
        }
        let W: CGFloat = 800, H: CGFloat = 340
        panel.setFrame(NSRect(x: s.frame.midX - W / 2, y: s.frame.maxY - H, width: W, height: H), display: true)
    }

    func visibleRect() -> CGRect {
        guard let s = screen else { return .zero }
        let size = model.bodySize
        let top = model.island ? model.islandTop : 0
        return CGRect(x: s.frame.midX - size.width / 2, y: s.frame.maxY - top - size.height,
                      width: size.width, height: size.height)
    }

    func tick() {
        // Fare başka ekrana geçtiyse (panel kapalıyken) ada/çentik o ekrana taşınır
        if model.state == .closed {
            let under = screenUnderMouse()
            if under != screen { layoutPanel(on: under) }
        }
        guard let s = screen else { return }
        let p = NSEvent.mouseLocation
        let visible = visibleRect()
        let pressed = NSEvent.pressedMouseButtons & 1 != 0

        switch model.state {
        case .closed:
            leaveSince = nil
            let n = model.notch
            let top = model.island ? model.islandTop : 0
            // Adada kapsülün üstündeki boşluk da (ekranın en tepesi) tetikler
            let notchRect = CGRect(x: s.frame.midX - n.width / 2 - 10, y: s.frame.maxY - top - n.height - 4,
                                   width: n.width + 20, height: n.height + top + 8)
            let hover = notchRect.union(visible).insetBy(dx: 0, dy: -2)
            if hover.contains(p) {
                if let since = hoverSince {
                    if Date().timeIntervalSince(since) > 0.1 { open(dragging: pressed) }
                } else { hoverSince = Date() }
            } else { hoverSince = nil }
        case .open:
            hoverSince = nil
            if model.pinned || pressed || visible.insetBy(dx: -14, dy: -14).contains(p) {
                leaveSince = nil
            } else if let since = leaveSince {
                // Sohbet ederken fare biraz kaçarsa hemen kapanmasın
                if Date().timeIntervalSince(since) > (model.tab == .ai ? 1.0 : 0.3) { close() }
            } else { leaveSince = Date() }
        }
        let shouldIgnore = !visible.contains(p)
        if panel.ignoresMouseEvents != shouldIgnore { panel.ignoresMouseEvents = shouldIgnore }
    }

    func open(dragging: Bool) {
        hoverSince = nil
        withAnimation(.spring(response: 0.42, dampingFraction: 0.8)) {
            if dragging { model.tab = .shelf }
            model.state = .open
        }
        NSHapticFeedbackManager.defaultPerformer.perform(.levelChange, performanceTime: .now)
    }

    // ⌥ Boşluk: her yerden Sor sekmesini açar, tekrar basınca kapatır
    func registerHotKey() {
        var spec = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
        InstallEventHandler(GetApplicationEventTarget(), { _, _, ud in
            guard let ud else { return noErr }
            let me = Unmanaged<AppDelegate>.fromOpaque(ud).takeUnretainedValue()
            DispatchQueue.main.async { me.toggleAI() }
            return noErr
        }, 1, &spec, Unmanaged.passUnretained(self).toOpaque(), nil)
        let id = EventHotKeyID(signature: OSType(0x4F564844), id: 1)
        RegisterEventHotKey(UInt32(kVK_Space), UInt32(optionKey), id, GetApplicationEventTarget(), 0, &hotKeyRef)
    }

    func toggleAI() {
        if model.state == .open && (model.pinned || model.tab == .ai) { model.pinned = false; close(); return }
        if model.state == .closed { layoutPanel(on: screenUnderMouse()) }
        withAnimation(.spring(response: 0.42, dampingFraction: 0.8)) {
            model.tab = .ai
            model.state = .open
        }
        NSApp.activate(ignoringOtherApps: true)
        panel.makeKeyAndOrderFront(nil)
        model.pinned = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self] in self?.model.focusAI = true }
    }

    func close() {
        leaveSince = nil
        model.pinned = false
        if panel.isKeyWindow {
            // Not yazarken klavyeyi aldıysak öndeki uygulamaya geri ver
            panel.orderOut(nil)
            panel.orderFrontRegardless()
            NSWorkspace.shared.frontmostApplication?.activate()
        }
        withAnimation(.spring(response: 0.38, dampingFraction: 0.85)) { model.state = .closed }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { [weak self] in self?.model.showNext() }
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.run()
