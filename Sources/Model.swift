import AppKit
import SwiftUI

enum NotchState { case closed, open }

enum Tab: String, CaseIterable, Identifiable {
    case home, ai, shelf, activity, focus, clipboard, notes
    var id: String { rawValue }
    var icon: String {
        switch self {
        case .home: return "house.fill"
        case .ai: return "sparkles"
        case .shelf: return "folder.fill"
        case .activity: return "bell.fill"
        case .focus: return "timer"
        case .clipboard: return "doc.on.clipboard.fill"
        case .notes: return "checklist"
        }
    }
    var title: String {
        switch self {
        case .home: return "Ana"
        case .ai: return "Sor"
        case .shelf: return "Dosyalar"
        case .activity: return "Etkinlik"
        case .focus: return "Odak"
        case .clipboard: return "Pano"
        case .notes: return "Notlar"
        }
    }
}

struct NotchNotification: Identifiable, Equatable {
    let id = UUID()
    var title: String
    var body: String
    var icon: String = "bell.fill"
    var tint: Color = .blue
    var image: NSImage? = nil
    var date = Date()
    var duration: Double = 4
    var record = true        // Bildirimler sekmesine kaydedilsin mi
    var showBanner = true    // Çentikte animasyonlu gösterilsin mi
    var isMusic = false
}

struct NowPlaying: Equatable {
    var source: String     // Uygulama adı
    var bundleID: String
    var title: String
    var artist: String
    var album: String
    var duration: Double
    var position: Double
    var playing: Bool
    var artworkURL: String?
    var videoID: String?
}

struct BatteryInfo: Equatable {
    var level: Int = 100
    var charging = false
    var plugged = false
    var present = false
    var icon: String {
        if plugged { return "battery.100.bolt" }
        switch level {
        case ..<13: return "battery.0"
        case ..<38: return "battery.25"
        case ..<63: return "battery.50"
        case ..<88: return "battery.75"
        default: return "battery.100"
        }
    }
}

final class NotchModel: ObservableObject {
    @Published var state: NotchState = .closed
    @Published var tab: Tab = .home
    @Published var focusAI = false      // Sor sekmesindeki yazı alanına odaklan
    @Published var pinned = false       // kısayolla açıldı: fare uzaklaşınca kapanmasın
    let chat = AIChat()
    @Published var notch = CGSize(width: 200, height: 32)
    /// Çentiksiz ekranda (harici ekran) tepeden biraz aşağıda yüzen kapsül
    @Published var island = false
    var islandTop: CGFloat = 6
    @Published var banner: NotchNotification?
    @Published var batteryFlash = false
    @Published var battery = BatteryInfo()
    @Published var history: [NotchNotification] = []
    @Published var unread = 0
    @Published var shelf: [URL] = []
    @Published var nowPlaying: NowPlaying?
    @Published var artwork: NSImage?
    @Published var accent: Color = .white
    @Published var browserHint: String?   // Tarayıcıda JavaScript izni kapalıysa uygulama adı

    @Published var activities: [LiveActivity] = []
    @Published var clips: [ClipItem] = []
    @Published var notes: [NoteItem] = [] { didSet { saveNotes() } }
    @Published var focusDone = 0
    var lastClipChange = NSPasteboard.general.changeCount

    var positionStamp = Date()
    var media: MediaController!
    var requestClose: (() -> Void)?
    private var queue: [NotchNotification] = []

    // Görünen siyah alanın boyutu (yan kavisler hariç)
    var bodySize: CGSize {
        let n = notch
        switch state {
        case .open:
            return CGSize(width: 700, height: n.height + 215)
        case .closed:
            if banner != nil { return CGSize(width: max(n.width + 230, 410), height: n.height + 64) }
            if batteryFlash { return CGSize(width: n.width + 2 * 66, height: n.height) }
            if !activities.isEmpty { return CGSize(width: n.width + 2 * 70, height: n.height) }
            if nowPlaying?.playing == true { return CGSize(width: n.width + 2 * 42, height: n.height) }
            return n
        }
    }
    var topRadius: CGFloat { island ? 0 : (state == .open ? 14 : 6) }
    var bottomRadius: CGFloat {
        if island && state == .closed && banner == nil { return bodySize.height / 2 }
        if state == .open { return 28 }
        return banner != nil ? 24 : 12
    }

    /// Panelin vurgu rengi: şarkı çalıyorsa kapağın rengi, yoksa varsayılan mor
    var glow: Color { nowPlaying != nil ? accent : Color(red: 0.62, green: 0.52, blue: 1.0) }

    func elapsed(at date: Date) -> Double {
        guard let np = nowPlaying else { return 0 }
        let p = np.position + (np.playing ? date.timeIntervalSince(positionStamp) : 0)
        return max(0, min(p, np.duration))
    }

    // MARK: Bildirimler
    func post(_ n: NotchNotification) {
        if n.record {
            history.insert(n, at: 0)
            if history.count > 50 { history.removeLast() }
            if state == .closed || tab != .activity { unread += 1 }
        }
        guard n.showBanner else { return }
        if state == .open {
            return   // Panel açıkken kullanıcı zaten görüyor
        }
        if n.isMusic { queue.removeAll { $0.isMusic } }
        queue.append(n)
        showNext()
    }

    func showNext() {
        guard banner == nil, state == .closed, !queue.isEmpty else { return }
        let n = queue.removeFirst()
        withAnimation(.spring(response: 0.45, dampingFraction: 0.72)) { banner = n }
        DispatchQueue.main.asyncAfter(deadline: .now() + n.duration) { [weak self] in
            guard let self, self.banner?.id == n.id else { return }
            withAnimation(.spring(response: 0.4, dampingFraction: 0.85)) { self.banner = nil }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) { self.showNext() }
        }
    }

    func dismissBanner() {
        withAnimation(.spring(response: 0.4, dampingFraction: 0.85)) { banner = nil }
    }

    func flashBattery() {
        withAnimation(.spring(response: 0.45, dampingFraction: 0.75)) { batteryFlash = true }
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
            withAnimation(.spring(response: 0.4, dampingFraction: 0.85)) { self?.batteryFlash = false }
        }
    }

    func sendTest() {
        requestClose?()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { [weak self] in
            self?.post(NotchNotification(title: "Merhaba", body: "Bu bir test bildirimi",
                                         icon: "sparkles", tint: .purple))
        }
    }

    // MARK: Dosyalar
    func addToShelf(_ url: URL) {
        guard !shelf.contains(url) else { return }
        withAnimation(.spring(response: 0.35, dampingFraction: 0.75)) { shelf.append(url) }
        saveShelf()
    }
    func removeFromShelf(_ url: URL) {
        withAnimation { shelf.removeAll { $0 == url } }
        saveShelf()
    }
    func clearShelf() { withAnimation { shelf.removeAll() }; saveShelf() }
    func saveShelf() { UserDefaults.standard.set(shelf.map(\.path), forKey: "shelf") }
    func loadShelf() {
        let paths = UserDefaults.standard.stringArray(forKey: "shelf") ?? []
        shelf = paths.filter { FileManager.default.fileExists(atPath: $0) }.map { URL(fileURLWithPath: $0) }
    }
}

func averageColor(_ img: NSImage) -> Color {
    guard let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return .white }
    var px = [UInt8](repeating: 0, count: 4)
    px.withUnsafeMutableBytes { buf in
        guard let ctx = CGContext(data: buf.baseAddress, width: 1, height: 1, bitsPerComponent: 8, bytesPerRow: 4,
                                  space: CGColorSpaceCreateDeviceRGB(),
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return }
        ctx.interpolationQuality = .medium
        ctx.draw(cg, in: CGRect(x: 0, y: 0, width: 1, height: 1))
    }
    let c = NSColor(red: CGFloat(px[0]) / 255, green: CGFloat(px[1]) / 255, blue: CGFloat(px[2]) / 255, alpha: 1)
    var h: CGFloat = 0, s: CGFloat = 0, b: CGFloat = 0, a: CGFloat = 0
    c.getHue(&h, saturation: &s, brightness: &b, alpha: &a)
    return Color(nsColor: NSColor(hue: h, saturation: min(1, s * 1.3), brightness: max(b, 0.8), alpha: 1))
}
