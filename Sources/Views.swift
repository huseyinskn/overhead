import AppKit
import SwiftUI
import UniformTypeIdentifiers
import ServiceManagement

// MARK: - Çentik şekli (üstte dışa kıvrık, altta yuvarlak köşeler)
struct NotchShape: Shape {
    var topRadius: CGFloat
    var bottomRadius: CGFloat
    var allCorners = false
    var animatableData: AnimatablePair<CGFloat, CGFloat> {
        get { AnimatablePair(topRadius, bottomRadius) }
        set { topRadius = newValue.first; bottomRadius = newValue.second }
    }
    func path(in r: CGRect) -> Path {
        if allCorners {
            return Path(roundedRect: r, cornerRadius: min(bottomRadius, r.height / 2), style: .continuous)
        }
        let t = topRadius, b = bottomRadius, w = r.width, h = r.height
        var p = Path()
        p.move(to: CGPoint(x: 0, y: 0))
        p.addQuadCurve(to: CGPoint(x: t, y: t), control: CGPoint(x: t, y: 0))
        p.addLine(to: CGPoint(x: t, y: h - b))
        p.addQuadCurve(to: CGPoint(x: t + b, y: h), control: CGPoint(x: t, y: h))
        p.addLine(to: CGPoint(x: w - t - b, y: h))
        p.addQuadCurve(to: CGPoint(x: w - t, y: h - b), control: CGPoint(x: w - t, y: h))
        p.addLine(to: CGPoint(x: w - t, y: t))
        p.addQuadCurve(to: CGPoint(x: w, y: 0), control: CGPoint(x: w - t, y: 0))
        p.closeSubpath()
        return p
    }
}

struct BlurMod: ViewModifier {
    var r: CGFloat
    func body(content: Content) -> some View { content.blur(radius: r) }
}
extension AnyTransition {
    static var blurFade: AnyTransition {
        .modifier(active: BlurMod(r: 10), identity: BlurMod(r: 0))
            .combined(with: .opacity)
            .combined(with: .scale(scale: 0.88, anchor: .top))
    }
}

struct PressScale: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.85 : 1)
            .animation(.spring(response: 0.25, dampingFraction: 0.6), value: configuration.isPressed)
    }
}

// MARK: - Kök
struct NotchRootView: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        let size = m.bodySize
        let t = m.topRadius
        VStack(spacing: 0) {
            NotchContent(m: m)
                .padding(.horizontal, t)
                .frame(width: size.width + 2 * t, height: size.height, alignment: .top)
                .background(Color.black)
                .clipShape(NotchShape(topRadius: t, bottomRadius: m.bottomRadius, allCorners: m.island))
                .overlay {
                    // Adada siyah duvar kâğıdında da seçilsin diye çok ince kenar
                    if m.island {
                        NotchShape(topRadius: t, bottomRadius: m.bottomRadius, allCorners: true)
                            .stroke(.white.opacity(0.16), lineWidth: 1)
                    }
                }
                .shadow(color: .black.opacity(m.island || m.state == .open || m.banner != nil ? 0.55 : 0),
                        radius: m.island && m.state == .closed && m.banner == nil ? 8 : 14, y: 4)
                .padding(.top, m.island ? m.islandTop : 0)
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
        .animation(.spring(response: 0.42, dampingFraction: 0.8), value: size)
        .environment(\.colorScheme, .dark)
        .foregroundStyle(.white)
        .ignoresSafeArea()
    }
}

struct NotchContent: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        ZStack(alignment: .top) {
            if m.state == .open {
                OpenView(m: m).transition(.blurFade)
            } else if let b = m.banner {
                BannerView(m: m, n: b).id(b.id).transition(.blurFade)
            } else if m.batteryFlash {
                BatterySide(m: m).transition(.blurFade)
            } else if let a = m.activities.first {
                ActivitySide(m: m, a: a).id(a.id).transition(.blurFade)
            } else if m.nowPlaying?.playing == true {
                MusicSide(m: m).transition(.blurFade)
            }
        }
    }
}

// MARK: - Kapalıyken yan aktiviteler
struct AudioBars: View {
    var playing: Bool
    var color: Color
    var body: some View {
        TimelineView(.animation(minimumInterval: 0.1, paused: !playing)) { ctx in
            let tt = ctx.date.timeIntervalSinceReferenceDate
            HStack(spacing: 2) {
                ForEach(0..<4, id: \.self) { i in
                    let v = playing ? (sin(tt * (4.0 + Double(i) * 1.3) + Double(i) * 1.7) + 1) / 2 : 0.1
                    Capsule().fill(color)
                        .frame(width: 3, height: 3 + 11 * v)
                        .animation(.easeInOut(duration: 0.1), value: v)
                }
            }
            .frame(height: 14)
        }
    }
}

struct ArtworkView: View {
    var image: NSImage?
    var size: CGFloat
    var radius: CGFloat
    var body: some View {
        Group {
            if let image {
                Image(nsImage: image).resizable().aspectRatio(contentMode: .fill)
            } else {
                ZStack {
                    LinearGradient(colors: [.purple.opacity(0.7), .blue.opacity(0.5)],
                                   startPoint: .topLeading, endPoint: .bottomTrailing)
                    Image(systemName: "music.note").font(.system(size: size * 0.42, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.85))
                }
            }
        }
        .frame(width: size, height: size)
        .clipShape(RoundedRectangle(cornerRadius: radius, style: .continuous))
    }
}

struct MusicSide: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        HStack {
            ArtworkView(image: m.artwork, size: 22, radius: 6)
            Spacer()
            AudioBars(playing: true, color: .white.opacity(0.8))
        }
        .padding(.horizontal, 10)
        .frame(height: m.notch.height)
    }
}

struct BatterySide: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        HStack {
            Image(systemName: m.battery.plugged ? "bolt.fill" : "powerplug")
                .font(.system(size: 13, weight: .bold))
                .foregroundStyle(m.battery.plugged ? .green : .orange)
                .symbolEffect(.bounce, value: m.battery.plugged)
            Spacer()
            HStack(spacing: 4) {
                Text("%\(m.battery.level)").font(.system(size: 12, weight: .semibold).monospacedDigit())
                Image(systemName: m.battery.icon).font(.system(size: 13))
                    .foregroundStyle(m.battery.plugged ? .green : .white)
            }
        }
        .padding(.horizontal, 12)
        .frame(height: m.notch.height)
    }
}

// MARK: - Animasyonlu bildirim
struct BannerView: View {
    @ObservedObject var m: NotchModel
    let n: NotchNotification
    @State private var progress: CGFloat = 1
    @State private var appeared = false

    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Image(systemName: n.icon).font(.system(size: 12, weight: .bold)).foregroundStyle(n.tint)
                    .symbolEffect(.bounce, value: appeared)
                Spacer()
                Text(n.isMusic ? "Şimdi çalıyor" : "şimdi").font(.system(size: 11, weight: .medium)).foregroundStyle(.gray)
            }
            .padding(.horizontal, 16)
            .frame(height: m.notch.height)

            HStack(spacing: 12) {
                if let img = n.image {
                    Image(nsImage: img).resizable().aspectRatio(contentMode: .fill)
                        .frame(width: 40, height: 40)
                        .clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))
                } else {
                    ZStack {
                        Circle().fill(n.tint.opacity(0.22))
                        Image(systemName: n.icon).font(.system(size: 16, weight: .semibold)).foregroundStyle(n.tint)
                    }
                    .frame(width: 38, height: 38)
                }
                VStack(alignment: .leading, spacing: 2) {
                    Text(n.title).font(.system(size: 13, weight: .semibold)).lineLimit(1)
                    if !n.body.isEmpty {
                        Text(n.body).font(.system(size: 12)).foregroundStyle(.gray).lineLimit(2)
                    }
                }
                Spacer(minLength: 0)
                if n.isMusic { AudioBars(playing: true, color: n.tint) }
            }
            .padding(.horizontal, 18)
            .offset(y: appeared ? 0 : -8)
            .opacity(appeared ? 1 : 0)

            Spacer(minLength: 0)
            // Kalan süre çizgisi
            GeometryReader { g in
                Capsule().fill(.white.opacity(0.25))
                    .frame(width: g.size.width * progress, height: 2)
                    .frame(maxWidth: .infinity, alignment: .center)
            }
            .frame(height: 2)
            .padding(.horizontal, 40)
            .padding(.bottom, 6)
        }
        .contentShape(Rectangle())
        .onTapGesture { m.dismissBanner() }
        .onAppear {
            withAnimation(.spring(response: 0.5, dampingFraction: 0.7).delay(0.08)) { appeared = true }
            withAnimation(.linear(duration: n.duration)) { progress = 0 }
        }
    }
}

// MARK: - Açık panel (alt kapsül sekme çubuğu)
struct OpenView: View {
    @ObservedObject var m: NotchModel
    @Namespace private var ns

    var body: some View {
        VStack(spacing: 8) {
            HStack(spacing: 0) {
                TimelineView(.periodic(from: .now, by: 30)) { ctx in
                    Text(ctx.date.formatted(.dateTime.weekday(.wide).day().month(.wide)))
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.7))
                        .lineLimit(1)
                }
                .frame(maxWidth: .infinity, alignment: .leading)

                Color.clear.frame(width: m.island ? 16 : m.notch.width)

                HStack(spacing: 10) {
                    if m.battery.present {
                        HStack(spacing: 4) {
                            Text("%\(m.battery.level)").font(.system(size: 12, weight: .medium).monospacedDigit())
                            Image(systemName: m.battery.icon).font(.system(size: 14))
                                .foregroundStyle(m.battery.plugged ? .green : (m.battery.level <= 20 ? .red : .white))
                        }
                    }
                    SettingsMenu(m: m)
                }
                .frame(maxWidth: .infinity, alignment: .trailing)
            }
            .frame(height: m.notch.height)

            Group {
                switch m.tab {
                case .home: HomeView(m: m)
                case .ai: AIView(m: m, chat: m.chat)
                case .shelf: ShelfView(m: m)
                case .activity: ActivityTab(m: m)
                case .focus: FocusView(m: m)
                case .clipboard: ClipboardView(m: m)
                case .notes: NotesView(m: m)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .transition(.opacity)

            tabBar
        }
        .padding(.horizontal, 16)
        .padding(.bottom, 10)
    }

    var tabBar: some View {
        HStack(spacing: 2) {
            ForEach(Tab.allCases) { t in
                let sel = m.tab == t
                Button {
                    withAnimation(.spring(response: 0.35, dampingFraction: 0.8)) { m.tab = t }
                    if t == .activity { m.unread = 0 }
                } label: {
                    HStack(spacing: 5) {
                        Image(systemName: t.icon).font(.system(size: 11, weight: .semibold))
                        if sel {
                            Text(t.title).font(.system(size: 11, weight: .semibold))
                                .transition(.opacity.combined(with: .scale(scale: 0.6, anchor: .leading)))
                        }
                    }
                    .foregroundStyle(sel ? .white : .white.opacity(0.45))
                    .padding(.horizontal, sel ? 12 : 9)
                    .frame(height: 26)
                    .background {
                        if sel { Capsule().fill(.white.opacity(0.12)).matchedGeometryEffect(id: "sekme", in: ns) }
                    }
                    .overlay(alignment: .topTrailing) {
                        if t == .activity && m.unread > 0 && !sel {
                            Circle().fill(.red).frame(width: 6, height: 6).offset(x: -3, y: 3)
                        } else if t == .activity && !m.activities.isEmpty && !sel {
                            Circle().fill(m.activities[0].tint).frame(width: 6, height: 6).offset(x: -3, y: 3)
                        }
                    }
                    .contentShape(Capsule())
                }
                .buttonStyle(PressScale())
            }
        }
        .padding(3)
    }
}

struct SettingsMenu: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        Menu {
            Button("Test bildirimi gönder") { m.sendTest() }
            Button("Canlı etkinlik demosu") { m.runDemo() }
            Button("Claude Code kancalarını kopyala") { m.copyClaudeHooks() }
            Toggle("Girişte başlat", isOn: Binding(
                get: { SMAppService.mainApp.status == .enabled },
                set: { on in
                    do { if on { try SMAppService.mainApp.register() } else { try SMAppService.mainApp.unregister() } }
                    catch { NSLog("Girişte başlat hatası: \(error)") }
                }))
            Divider()
            Button("Overhead'den çık") { NSApp.terminate(nil) }
        } label: {
            Image(systemName: "gearshape.fill").font(.system(size: 13)).foregroundStyle(.gray)
        }
        .menuStyle(.borderlessButton)
        .menuIndicator(.hidden)
        .fixedSize()
    }
}

// MARK: Ana sayfa (bento kartlar)
extension View {
    func card(_ radius: CGFloat = 18) -> some View {
        self
            .background(RoundedRectangle(cornerRadius: radius, style: .continuous).fill(.white.opacity(0.05)))
            .clipShape(RoundedRectangle(cornerRadius: radius, style: .continuous))
    }
}

func greeting(_ d: Date) -> String {
    switch Calendar.current.component(.hour, from: d) {
    case 5..<12: return "Günaydın"
    case 12..<18: return "İyi günler"
    case 18..<23: return "İyi akşamlar"
    default: return "İyi geceler"
    }
}

struct HomeView: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        HStack(spacing: 10) {
            MediaPlayerView(m: m)
            VStack(spacing: 10) {
                ClockCard()
                StatusCard(m: m)
            }
            .frame(width: 210)
        }
    }
}

struct MediaPlayerView: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        let np = m.nowPlaying
        HStack(spacing: 12) {
            ArtworkView(image: np == nil ? nil : m.artwork, size: 84, radius: 14)
                .overlay(alignment: .bottomTrailing) {
                    if let np, let icon = appIcon(np.bundleID) {
                        Image(nsImage: icon).resizable().frame(width: 22, height: 22).offset(x: 5, y: 5)
                    }
                }
                .scaleEffect(np?.playing == false ? 0.92 : 1)
                .animation(.spring(response: 0.4, dampingFraction: 0.7), value: np?.playing)

            VStack(alignment: .leading, spacing: 5) {
                if let np {
                    Text(np.title).font(.system(size: 14, weight: .semibold)).lineLimit(1)
                    Text(np.artist).font(.system(size: 12)).foregroundStyle(.white.opacity(0.6)).lineLimit(1)
                    ProgressScrubber(m: m)
                    HStack(spacing: 14) {
                        ctrl("backward.fill", 13) { m.media.previous() }
                        Button { m.media.playPause() } label: {
                            Image(systemName: np.playing ? "pause.fill" : "play.fill")
                                .font(.system(size: 14, weight: .bold)).foregroundStyle(.black)
                                .contentTransition(.symbolEffect(.replace))
                                .frame(width: 32, height: 32)
                                .background(Circle().fill(.white))
                        }
                        .buttonStyle(PressScale())
                        ctrl("forward.fill", 13) { m.media.next() }
                        Spacer()
                        AudioBars(playing: np.playing, color: .white.opacity(0.6))
                    }
                } else {
                    Text("Bir şey çalmıyor").font(.system(size: 14, weight: .semibold))
                    if let app = m.browserHint {
                        Text("\(app)'de YouTube için JavaScript iznini aç")
                            .font(.system(size: 11)).foregroundStyle(.orange).lineLimit(2)
                    } else {
                        Text("Music, Spotify ya da tarayıcıda YouTube aç")
                            .font(.system(size: 11)).foregroundStyle(.white.opacity(0.6)).lineLimit(2)
                    }
                    HStack(spacing: 8) {
                        launchButton("Music", "com.apple.Music")
                        launchButton("Spotify", "com.spotify.client")
                    }
                    .padding(.top, 4)
                }
            }
        }
        .padding(12)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .card()
    }

    func ctrl(_ icon: String, _ size: CGFloat, _ action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: icon).font(.system(size: size, weight: .semibold))
                .frame(width: 28, height: 28).contentShape(Rectangle())
        }
        .buttonStyle(PressScale())
    }

    func launchButton(_ title: String, _ id: String) -> some View {
        Button { m.media.launch(id) } label: {
            HStack(spacing: 5) {
                if let icon = appIcon(id) { Image(nsImage: icon).resizable().frame(width: 16, height: 16) }
                Text(title).font(.system(size: 12, weight: .medium))
            }
            .padding(.horizontal, 10).padding(.vertical, 6)
            .background(Capsule().fill(.white.opacity(0.1)))
        }
        .buttonStyle(PressScale())
        .disabled(NSWorkspace.shared.urlForApplication(withBundleIdentifier: id) == nil)
    }

    func appIcon(_ id: String) -> NSImage? {
        guard let url = NSWorkspace.shared.urlForApplication(withBundleIdentifier: id) else { return nil }
        return NSWorkspace.shared.icon(forFile: url.path)
    }
}

struct ClockCard: View {
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            VStack(alignment: .leading, spacing: 2) {
                Text(ctx.date.formatted(date: .omitted, time: .shortened))
                    .font(.system(size: 26, weight: .medium).monospacedDigit())
                    .contentTransition(.numericText())
                Text(greeting(ctx.date)).font(.system(size: 11)).foregroundStyle(.white.opacity(0.6))
            }
            .padding(.horizontal, 14)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .card()
        }
    }
}

struct MiniRing: View {
    var fraction: Double
    var tint: Color
    var icon: String
    var label: String
    var body: some View {
        VStack(spacing: 3) {
            ZStack {
                Circle().stroke(tint.opacity(0.2), lineWidth: 3.5)
                Circle().trim(from: 0, to: max(0, min(1, fraction)))
                    .stroke(tint, style: StrokeStyle(lineWidth: 3.5, lineCap: .round))
                    .rotationEffect(.degrees(-90))
                    .animation(.easeInOut(duration: 0.4), value: fraction)
                Image(systemName: icon).font(.system(size: 11, weight: .bold)).foregroundStyle(tint)
            }
            .frame(width: 32, height: 32)
            Text(label).font(.system(size: 10, weight: .semibold).monospacedDigit())
                .foregroundStyle(.white.opacity(0.75)).lineLimit(1)
        }
        .frame(maxWidth: .infinity)
    }
}

struct StatusCard: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            let focus = m.activities.first { $0.id == "odak" }
            let b = m.battery
            HStack(spacing: 0) {
                MiniRing(fraction: Double(b.level) / 100,
                         tint: b.plugged ? .green : (b.level <= 20 ? .red : .white),
                         icon: b.plugged ? "bolt.fill" : "battery.75", label: "%\(b.level)")
                Button {
                    if focus == nil { m.startFocus(minutes: 25, isBreak: false) }
                    withAnimation(.spring(response: 0.35)) { m.tab = .focus }
                } label: {
                    MiniRing(fraction: focus?.fraction(at: ctx.date) ?? 0, tint: .white,
                             icon: "brain.head.profile",
                             label: focus.map { $0.trailingText(at: ctx.date) } ?? "Odak")
                }
                .buttonStyle(PressScale())
                Button { withAnimation(.spring(response: 0.35)) { m.tab = .activity; m.unread = 0 } } label: {
                    MiniRing(fraction: m.activities.isEmpty ? 0 : 1,
                             tint: .white,
                             icon: "bolt.fill", label: "\(m.activities.count) canlı")
                }
                .buttonStyle(PressScale())
            }
            .padding(.horizontal, 6)
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .card()
        }
    }
}

struct ProgressScrubber: View {
    @ObservedObject var m: NotchModel
    @State private var dragValue: Double?

    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.5)) { ctx in
            let dur = m.nowPlaying?.duration ?? 0
            let pos = dragValue ?? m.elapsed(at: ctx.date)
            VStack(spacing: 3) {
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(.white.opacity(0.15))
                        Capsule().fill(m.accent)
                            .frame(width: dur > 0 ? g.size.width * CGFloat(min(1, pos / dur)) : 0)
                    }
                    .frame(height: dragValue == nil ? 5 : 8)
                    .frame(maxHeight: .infinity)
                    .contentShape(Rectangle())
                    .gesture(DragGesture(minimumDistance: 0)
                        .onChanged { v in
                            guard dur > 0 else { return }
                            dragValue = max(0, min(dur, Double(v.location.x / g.size.width) * dur))
                        }
                        .onEnded { _ in
                            if let d = dragValue { m.media.seek(d) }
                            dragValue = nil
                        })
                    .animation(.spring(response: 0.25), value: dragValue == nil)
                }
                .frame(height: 10)
                HStack {
                    Text(fmt(pos))
                    Spacer()
                    Text("-" + fmt(max(0, dur - pos)))
                }
                .font(.system(size: 10, weight: .medium).monospacedDigit())
                .foregroundStyle(.gray)
            }
        }
    }

    func fmt(_ s: Double) -> String {
        let t = Int(s.rounded(.down))
        return String(format: "%d:%02d", t / 60, t % 60)
    }
}

// MARK: Dosyalar
struct ShelfView: View {
    @ObservedObject var m: NotchModel
    @State private var targeted = false

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(.white.opacity(targeted ? 0.07 : 0.02))
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .strokeBorder(style: StrokeStyle(lineWidth: 1.5, dash: [6, 5]))
                .foregroundStyle(.white.opacity(targeted ? 0.5 : 0.18))

            if m.shelf.isEmpty {
                VStack(spacing: 6) {
                    Image(systemName: "tray.and.arrow.down.fill").font(.system(size: 26))
                        .symbolEffect(.bounce, value: targeted)
                    Text("Dosyaları buraya sürükle").font(.system(size: 13, weight: .medium))
                    Text("Sonra istediğin yere geri sürükleyebilirsin").font(.system(size: 11)).foregroundStyle(.gray)
                }
            } else {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 10) {
                        ForEach(m.shelf, id: \.self) { url in
                            ShelfItem(m: m, url: url).transition(.scale.combined(with: .opacity))
                        }
                    }
                    .padding(12)
                }
                .overlay(alignment: .topTrailing) {
                    Button { m.clearShelf() } label: {
                        Image(systemName: "xmark.circle.fill").font(.system(size: 14)).foregroundStyle(.gray)
                    }
                    .buttonStyle(PressScale()).padding(8)
                }
            }
        }
        .scaleEffect(targeted ? 1.02 : 1)
        .animation(.spring(response: 0.3, dampingFraction: 0.7), value: targeted)
        .onDrop(of: [.fileURL], isTargeted: $targeted) { providers in
            for p in providers {
                _ = p.loadObject(ofClass: URL.self) { url, _ in
                    if let url { DispatchQueue.main.async { m.addToShelf(url) } }
                }
            }
            return true
        }
    }
}

struct ShelfItem: View {
    @ObservedObject var m: NotchModel
    let url: URL
    @State private var hover = false
    var body: some View {
        VStack(spacing: 4) {
            Image(nsImage: NSWorkspace.shared.icon(forFile: url.path)).resizable().frame(width: 44, height: 44)
            Text(url.lastPathComponent).font(.system(size: 10)).lineLimit(2)
                .multilineTextAlignment(.center).frame(width: 72)
        }
        .padding(6)
        .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(.white.opacity(hover ? 0.12 : 0.05)))
        .onHover { hover = $0 }
        .onDrag { NSItemProvider(object: url as NSURL) }
        .onTapGesture(count: 2) { NSWorkspace.shared.open(url) }
        .contextMenu {
            Button("Aç") { NSWorkspace.shared.open(url) }
            Button("Finder'da göster") { NSWorkspace.shared.activateFileViewerSelecting([url]) }
            Divider()
            Button("Listeden kaldır") { m.removeFromShelf(url) }
        }
    }
}

