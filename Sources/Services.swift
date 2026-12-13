import AppKit
import SwiftUI
import IOKit.ps

// MARK: - Medya (Music, Spotify ve tarayıcılardaki YouTube, AppleScript ile)
struct MediaSource {
    enum Kind { case music, spotify, safari, chromium }
    let bundle: String
    let app: String
    let kind: Kind
}

final class MediaController {
    unowned let m: NotchModel
    private let q = DispatchQueue(label: "overhead.media")
    private var timer: Timer?
    private var lastKey = ""
    private var firstRead = true

    static let sources = [
        MediaSource(bundle: "com.spotify.client", app: "Spotify", kind: .spotify),
        MediaSource(bundle: "com.apple.Music", app: "Music", kind: .music),
        MediaSource(bundle: "com.apple.Safari", app: "Safari", kind: .safari),
        MediaSource(bundle: "com.google.Chrome", app: "Google Chrome", kind: .chromium),
        MediaSource(bundle: "com.brave.Browser", app: "Brave Browser", kind: .chromium),
    ]

    init(model: NotchModel) { m = model }

    static let musicScript = """
    tell application "Music"
      if player state is stopped then return "stopped"
      set t to current track
      return (player state as string) & "||" & (name of t) & "||" & (artist of t) & "||" & (album of t) & "||" & ((duration of t) as string) & "||" & ((player position) as string) & "||" & "" & "||"
    end tell
    """
    static let spotifyScript = """
    tell application "Spotify"
      if player state is stopped then return "stopped"
      set t to current track
      return (player state as string) & "||" & (name of t) & "||" & (artist of t) & "||" & (album of t) & "||" & (((duration of t) / 1000) as string) & "||" & ((player position) as string) & "||" & (artwork url of t) & "||"
    end tell
    """

    // YouTube sekmesindeki videoyu okuyan JavaScript (çift tırnak ve ters bölü kullanmıyor)
    static let ytReadJS = "(function(){var v=document.querySelector('video');if(!v||!v.duration)return '';var a=document.querySelector('#owner #channel-name a, ytd-channel-name a, .byline a');var id=new URLSearchParams(location.search).get('v')||'';var t=document.title;if(t.charAt(0)=='('){t=t.slice(t.indexOf(')')+2)}t=t.replace(' - YouTube Music','').replace(' - YouTube','');return (v.paused?'paused':'playing')+'||'+t+'||'+(a?a.textContent.trim():'YouTube')+'||YouTube||'+v.duration+'||'+v.currentTime+'||'+(id?'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg':'')+'||'+id;})()"

    static func browserScript(_ src: MediaSource, js: String, match: String) -> String {
        let exec = src.kind == .safari ? "do JavaScript \"\(js)\" in t" : "execute t javascript \"\(js)\""
        return """
        tell application "\(src.app)"
          set fb to "stopped"
          repeat with w in windows
            repeat with t in tabs of w
              if (URL of t) contains "\(match)" then
                set r to \(exec)
                if r is missing value then set r to ""
                if r starts with "playing" then return r
                if r is not "" and fb is "stopped" then set fb to r
              end if
            end repeat
          end repeat
          return fb
        end tell
        """
    }

    func start() {
        let t = Timer(timeInterval: 1, repeats: true) { [weak self] _ in self?.poll() }
        RunLoop.main.add(t, forMode: .common)
        timer = t
        poll()
    }

    private func runningIDs() -> Set<String> {
        Set(NSWorkspace.shared.runningApplications.compactMap(\.bundleIdentifier))
    }

    func poll() {
        let ids = runningIDs()
        let current = m.nowPlaying?.bundleID
        q.async { [weak self] in
            var cands: [NowPlaying] = []
            var hint: String?
            // Yalnızca açık olan uygulamalara sor; yoksa AppleScript onları başlatır
            for src in Self.sources where ids.contains(src.bundle) {
                let script: String
                switch src.kind {
                case .music: script = Self.musicScript
                case .spotify: script = Self.spotifyScript
                case .safari, .chromium: script = Self.browserScript(src, js: Self.ytReadJS, match: "youtube.com/watch")
                }
                let (desc, err) = Self.run(script)
                if let err, err.contains("JavaScript") { hint = src.app }
                if let s = desc?.stringValue, let np = Self.parse(s, src: src) { cands.append(np) }
            }
            let np = cands.first(where: \.playing) ?? cands.first(where: { $0.bundleID == current }) ?? cands.first
            DispatchQueue.main.async {
                if self?.m.browserHint != hint { self?.m.browserHint = hint }
                self?.apply(np)
            }
        }
    }

    static func run(_ src: String) -> (NSAppleEventDescriptor?, String?) {
        var err: NSDictionary?
        let r = NSAppleScript(source: src)?.executeAndReturnError(&err)
        if let err { return (nil, err[NSAppleScript.errorMessage] as? String ?? "hata") }
        return (r, nil)
    }

    static func parse(_ str: String, src: MediaSource) -> NowPlaying? {
        guard str != "stopped" else { return nil }
        let p = str.components(separatedBy: "||")
        guard p.count >= 8 else { return nil }
        func num(_ s: String) -> Double {
            let d = Double(s.replacingOccurrences(of: ",", with: ".")) ?? 0
            return d.isFinite ? d : 0
        }
        return NowPlaying(source: src.app, bundleID: src.bundle, title: p[1], artist: p[2], album: p[3],
                          duration: num(p[4]), position: num(p[5]), playing: p[0] == "playing",
                          artworkURL: p[6].isEmpty ? nil : p[6], videoID: p[7].isEmpty ? nil : p[7])
    }

    private func apply(_ np: NowPlaying?) {
        let wasPlaying = m.nowPlaying?.playing
        if m.nowPlaying != np {
            if wasPlaying != np?.playing {
                withAnimation(.spring(response: 0.45, dampingFraction: 0.8)) { m.nowPlaying = np }
            } else {
                m.nowPlaying = np
            }
        }
        m.positionStamp = Date()
        guard let np else { lastKey = ""; return }
        let key = np.bundleID + np.title + np.artist
        guard key != lastKey else { return }
        lastKey = key
        let announce = np.playing && !firstRead
        firstRead = false
        loadArtwork(np) { [weak self] img in
            guard let self, self.lastKey == key else { return }
            withAnimation(.easeInOut(duration: 0.3)) {
                self.m.artwork = img
                self.m.accent = img.map(averageColor) ?? .white
            }
            if announce {
                self.m.post(NotchNotification(title: np.title, body: np.artist, icon: "music.note",
                                              tint: self.m.accent, image: img, duration: 3,
                                              record: false, isMusic: true))
            }
        }
    }

    private func loadArtwork(_ np: NowPlaying, done: @escaping (NSImage?) -> Void) {
        if let s = np.artworkURL, let url = URL(string: s) {
            URLSession.shared.dataTask(with: url) { data, _, _ in
                let img = data.flatMap(NSImage.init(data:))
                DispatchQueue.main.async { done(img) }
            }.resume()
        } else if np.bundleID == "com.apple.Music" {
            q.async {
                let d = Self.run("tell application \"Music\" to get raw data of artwork 1 of current track").0?.data
                let img = d.flatMap(NSImage.init(data:))
                DispatchQueue.main.async { done(img) }
            }
        } else {
            done(nil)
        }
    }

    private enum Cmd { case toggle, next, prev, seek(Double) }

    private func send(_ cmd: Cmd) {
        guard let np = m.nowPlaying,
              let src = Self.sources.first(where: { $0.bundle == np.bundleID }) else { return }
        let script: String
        switch src.kind {
        case .music, .spotify:
            let c: String
            switch cmd {
            case .toggle: c = "playpause"
            case .next: c = "next track"
            case .prev: c = "previous track"
            case .seek(let s): c = "set player position to \(String(format: "%.2f", s))"
            }
            script = "tell application \"\(src.app)\" to \(c)"
        case .safari, .chromium:
            let js: String
            switch cmd {
            case .toggle: js = "(function(){var v=document.querySelector('video');if(v.paused){v.play()}else{v.pause()}return 'ok';})()"
            case .next: js = "(function(){var b=document.querySelector('.ytp-next-button');if(b){b.click()}return 'ok';})()"
            case .prev: js = "(function(){var v=document.querySelector('video');if(v.currentTime>3){v.currentTime=0}else{history.back()}return 'ok';})()"
            case .seek(let s): js = "(function(){document.querySelector('video').currentTime=\(String(format: "%.2f", s));return 'ok';})()"
            }
            script = Self.browserScript(src, js: js, match: np.videoID ?? "youtube.com/watch")
        }
        q.async { [weak self] in
            _ = Self.run(script)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self?.poll() }
        }
    }

    func playPause() {
        m.nowPlaying?.position = m.elapsed(at: Date())
        m.positionStamp = Date()
        m.nowPlaying?.playing.toggle()
        send(.toggle)
    }
    func next() { send(.next) }
    func previous() { send(.prev) }
    func seek(_ sec: Double) {
        m.nowPlaying?.position = sec
        m.positionStamp = Date()
        send(.seek(sec))
    }

    func launch(_ bundleID: String) {
        guard let url = NSWorkspace.shared.urlForApplication(withBundleIdentifier: bundleID) else { return }
        NSWorkspace.shared.openApplication(at: url, configuration: NSWorkspace.OpenConfiguration())
    }
}

// MARK: - Pil
final class BatteryMonitor {
    unowned let m: NotchModel
    private var timer: Timer?
    private var last: BatteryInfo?
    private var warned: Set<Int> = []

    init(model: NotchModel) { m = model }

    func start() {
        read()
        let t = Timer(timeInterval: 3, repeats: true) { [weak self] _ in self?.read() }
        RunLoop.main.add(t, forMode: .common)
        timer = t
    }

    static func current() -> BatteryInfo? {
        guard let blob = IOPSCopyPowerSourcesInfo()?.takeRetainedValue(),
              let list = IOPSCopyPowerSourcesList(blob)?.takeRetainedValue() as? [CFTypeRef] else { return nil }
        for ps in list {
            guard let d = IOPSGetPowerSourceDescription(blob, ps)?.takeUnretainedValue() as? [String: Any] else { continue }
            let cap = d[kIOPSCurrentCapacityKey] as? Int ?? 0
            let max = d[kIOPSMaxCapacityKey] as? Int ?? 100
            let charging = d[kIOPSIsChargingKey] as? Bool ?? false
            let plugged = (d[kIOPSPowerSourceStateKey] as? String) == kIOPSACPowerValue
            return BatteryInfo(level: max > 0 ? cap * 100 / max : cap, charging: charging, plugged: plugged, present: true)
        }
        return nil
    }

    func read() {
        guard let b = Self.current() else { return }
        if m.battery != b { m.battery = b }
        if let last, last.plugged != b.plugged {
            m.flashBattery()
            m.post(NotchNotification(title: b.plugged ? "Şarj oluyor" : "Şarj kablosu çıkarıldı",
                                     body: "Pil %\(b.level)", icon: b.plugged ? "bolt.fill" : "powerplug",
                                     tint: b.plugged ? .green : .orange, showBanner: false))
        }
        if b.plugged {
            warned.removeAll()
        } else {
            for t in [20, 10] where b.level <= t && !warned.contains(t) {
                warned.insert(t)
                m.post(NotchNotification(title: "Pil azaldı", body: "%\(b.level) kaldı, şarja takmayı unutma",
                                         icon: "battery.25", tint: .red, duration: 5))
            }
        }
        last = b
    }
}
