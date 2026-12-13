import AppKit
import SwiftUI

// MARK: - Canlı Etkinlik modeli
struct LiveActivity: Identifiable, Equatable {
    enum Style: String { case normal, agent }
    var id: String
    var title: String
    var detail: String = ""
    var icon: String = "bolt.fill"
    var tint: Color = .blue
    var progress: Double? = nil      // 0...1
    var endDate: Date? = nil         // geri sayım
    var total: Double? = nil         // geri sayımın toplam süresi
    var style: Style = .normal
    var started = Date()
    var updated = Date()
    var timeout: Double = 1800       // güncellenmezse kaç saniye sonra kaybolsun
    var isFocus = false
    var isBreak = false

    func fraction(at date: Date) -> Double? {
        if let p = progress { return max(0, min(1, p)) }
        if let e = endDate, let t = total, t > 0 { return max(0, min(1, e.timeIntervalSince(date) / t)) }
        return nil
    }
    func trailingText(at date: Date) -> String {
        if let e = endDate { return fmtTime(max(0, e.timeIntervalSince(date))) }
        if let p = progress { return "%\(Int((max(0, min(1, p)) * 100).rounded()))" }
        return fmtTime(date.timeIntervalSince(started))
    }
}

struct ClipItem: Identifiable, Equatable {
    let id = UUID()
    var text: String
    var date = Date()
}

struct NoteItem: Identifiable, Codable, Equatable {
    var id = UUID()
    var text: String
    var done = false
}

func fmtTime(_ s: Double) -> String {
    let t = Int(s.rounded(.down))
    if t >= 3600 { return String(format: "%d:%02d:%02d", t / 3600, (t % 3600) / 60, t % 60) }
    return String(format: "%d:%02d", t / 60, t % 60)
}

func parseColor(_ raw: String?) -> Color? {
    guard var s = raw?.lowercased().trimmingCharacters(in: .whitespaces), !s.isEmpty else { return nil }
    let names: [String: Color] = [
        "red": .red, "kirmizi": .red, "kırmızı": .red, "orange": .orange, "turuncu": .orange,
        "yellow": .yellow, "sari": .yellow, "sarı": .yellow, "green": .green, "yesil": .green, "yeşil": .green,
        "blue": .blue, "mavi": .blue, "purple": .purple, "mor": .purple, "pink": .pink, "pembe": .pink,
        "white": .white, "beyaz": .white, "teal": .teal, "mint": .mint,
        "claude": Color(red: 0.85, green: 0.47, blue: 0.34),
    ]
    if let c = names[s] { return c }
    if s.hasPrefix("#") { s.removeFirst() }
    guard s.count == 6, let v = UInt32(s, radix: 16) else { return nil }
    return Color(red: Double((v >> 16) & 0xff) / 255, green: Double((v >> 8) & 0xff) / 255, blue: Double(v & 0xff) / 255)
}

private let spring = Animation.spring(response: 0.45, dampingFraction: 0.78)

// MARK: - API: overhead://<eylem>?anahtar=değer  ve  Overhead <eylem> anahtar=değer
extension NotchModel {
    func handle(action: String, _ q: [String: String]) {
        switch action.lowercased() {
        case "bildir", "notify":
            post(NotchNotification(
                title: q["baslik"] ?? q["title"] ?? "Bildirim",
                body: q["mesaj"] ?? q["body"] ?? "",
                icon: q["ikon"] ?? q["icon"] ?? "bell.fill",
                tint: parseColor(q["renk"] ?? q["color"]) ?? .blue))
        case "etkinlik", "activity":
            upsertActivity(q)
        case "bitir", "end":
            endActivity(q)
        case "odak", "focus":
            startFocus(minutes: Double(q["dakika"] ?? q["minutes"] ?? "25") ?? 25, isBreak: q["mola"] == "1")
        default:
            post(NotchNotification(title: "Bilinmeyen komut", body: action, icon: "questionmark.circle", tint: .gray))
        }
    }

    func upsertActivity(_ q: [String: String]) {
        let id = q["id"] ?? "varsayilan"
        var a = activities.first { $0.id == id } ?? LiveActivity(id: id, title: id)
        if let v = q["baslik"] ?? q["title"] { a.title = v }
        if let v = q["detay"] ?? q["detail"] { a.detail = v }
        if let v = q["ikon"] ?? q["icon"] { a.icon = v }
        if let c = parseColor(q["renk"] ?? q["color"]) { a.tint = c }
        if let raw = q["ilerleme"] ?? q["progress"], let v = Double(raw.replacingOccurrences(of: ",", with: ".")) {
            a.progress = v > 1 ? v / 100 : v
        }
        if let raw = q["sure"] ?? q["duration"], let v = Double(raw) {
            a.endDate = Date().addingTimeInterval(v)
            a.total = v
        }
        if let v = q["stil"] ?? q["style"] { a.style = (v == "ajan" || v == "agent") ? .agent : .normal }
        if let raw = q["zamanasimi"] ?? q["timeout"], let v = Double(raw) { a.timeout = v }
        if q["sifirla"] == "1" || q["reset"] == "1" { a.started = Date() }
        a.updated = Date()
        withAnimation(spring) {
            activities.removeAll { $0.id == id }
            activities.insert(a, at: 0)
        }
        if q["bildir"] == "1" || q["notify"] == "1" {
            post(NotchNotification(title: a.title, body: a.detail, icon: a.icon, tint: a.tint))
        }
    }

    func endActivity(_ q: [String: String]) {
        let id = q["id"] ?? "varsayilan"
        let a = activities.first { $0.id == id }
        withAnimation(spring) { activities.removeAll { $0.id == id } }
        guard q["sessiz"] != "1" && q["silent"] != "1" else { return }
        let failed = q["durum"] == "hata" || q["status"] == "error"
        post(NotchNotification(
            title: q["baslik"] ?? q["title"] ?? (a.map { "\($0.title) bitti" } ?? "Bitti"),
            body: q["mesaj"] ?? q["body"] ?? "",
            icon: q["ikon"] ?? q["icon"] ?? (failed ? "xmark.octagon.fill" : "checkmark.circle.fill"),
            tint: parseColor(q["renk"] ?? q["color"]) ?? (failed ? .red : .green)))
        NSSound(named: failed ? "Basso" : "Glass")?.play()
    }

    func removeActivity(_ id: String) {
        withAnimation(spring) { activities.removeAll { $0.id == id } }
    }

    /// Her saniye: biten geri sayımları ve güncellenmeyen etkinlikleri temizle
    func tickActivities() {
        let now = Date()
        for a in activities {
            if let e = a.endDate, e <= now {
                if a.isFocus { focusFinished(a) } else { endActivity(["id": a.id]) }
            } else if a.endDate == nil, now.timeIntervalSince(a.updated) > a.timeout {
                removeActivity(a.id)
            }
        }
    }

    // MARK: Odak (Pomodoro)
    func startFocus(minutes: Double, isBreak: Bool) {
        var a = LiveActivity(id: "odak", title: isBreak ? "Mola" : "Odak",
                             icon: isBreak ? "cup.and.saucer.fill" : "brain.head.profile",
                             tint: isBreak ? .green : .orange)
        a.endDate = Date().addingTimeInterval(minutes * 60)
        a.total = minutes * 60
        a.isFocus = true
        a.isBreak = isBreak
        a.timeout = .infinity
        withAnimation(spring) {
            activities.removeAll { $0.id == "odak" }
            activities.insert(a, at: 0)
        }
    }
    func stopFocus() { removeActivity("odak") }

    func focusFinished(_ a: LiveActivity) {
        removeActivity(a.id)
        if !a.isBreak { focusDone += 1 }
        post(NotchNotification(
            title: a.isBreak ? "Mola bitti" : "Odak süresi bitti",
            body: a.isBreak ? "Hadi tekrar başlayalım" : "5 dakika mola vermeyi hak ettin",
            icon: "timer", tint: a.tint, duration: 6))
        NSSound(named: "Glass")?.play()
    }

    // MARK: Demo
    func runDemo() {
        requestClose?()
        var p = 0.0
        upsertActivity(["id": "demo", "baslik": "Dosya indiriliyor", "detay": "overhead-demo.zip",
                        "ikon": "arrow.down", "renk": "blue", "ilerleme": "0"])
        Timer.scheduledTimer(withTimeInterval: 0.25, repeats: true) { [weak self] t in
            guard let self else { t.invalidate(); return }
            p += 0.025
            if p >= 1 {
                t.invalidate()
                self.endActivity(["id": "demo", "baslik": "İndirme tamamlandı", "mesaj": "overhead-demo.zip hazır"])
            } else {
                self.upsertActivity(["id": "demo", "ilerleme": String(p)])
            }
        }
    }

    // MARK: Pano
    func pollClipboard() {
        let pb = NSPasteboard.general
        guard pb.changeCount != lastClipChange else { return }
        lastClipChange = pb.changeCount
        let types = pb.types?.map(\.rawValue) ?? []
        // Parola yöneticilerinin gizli kopyalarını kaydetme
        if types.contains(where: { $0.contains("ConcealedType") || $0.contains("TransientType") || $0.contains("onepassword") }) { return }
        guard let s = pb.string(forType: .string), !s.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else { return }
        clips.removeAll { $0.text == s }
        clips.insert(ClipItem(text: s), at: 0)
        if clips.count > 30 { clips.removeLast() }
    }
    func copyClip(_ c: ClipItem) {
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(c.text, forType: .string)
    }

    // MARK: Notlar
    func addNote(_ text: String) {
        let t = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !t.isEmpty else { return }
        withAnimation(spring) { notes.insert(NoteItem(text: t), at: 0) }
    }
    func saveNotes() {
        if let d = try? JSONEncoder().encode(notes) { UserDefaults.standard.set(d, forKey: "notes") }
    }
    func loadNotes() {
        if let d = UserDefaults.standard.data(forKey: "notes"), let n = try? JSONDecoder().decode([NoteItem].self, from: d) {
            notes = n
        }
    }

    // MARK: Claude Code kancaları
    static func url(_ action: String, _ items: [(String, String)]) -> String {
        var c = URLComponents()
        c.scheme = "overhead"
        c.host = action
        c.queryItems = items.map { URLQueryItem(name: $0.0, value: $0.1) }
        return c.url?.absoluteString ?? ""
    }

    static var claudeHooksJSON: String {
        func cmd(_ u: String) -> [String: Any] { ["type": "command", "command": "open -g '\(u)'"] }
        let start = url("etkinlik", [("id", "claude"), ("baslik", "Claude çalışıyor"), ("stil", "ajan"),
                                     ("ikon", "sparkle"), ("renk", "claude"), ("sifirla", "1"), ("zamanasimi", "3600")])
        let wait = url("etkinlik", [("id", "claude"), ("baslik", "Claude seni bekliyor"), ("detay", "İzin ya da cevap gerekiyor"),
                                    ("stil", "ajan"), ("ikon", "hand.raised.fill"), ("renk", "yellow"), ("bildir", "1")])
        let stop = url("bitir", [("id", "claude"), ("baslik", "Claude bitirdi"), ("mesaj", "Görev tamamlandı"),
                                 ("ikon", "checkmark.seal.fill"), ("renk", "claude")])
        let hooks: [String: Any] = ["hooks": [
            "UserPromptSubmit": [["hooks": [cmd(start)]]],
            "Notification": [["hooks": [cmd(wait)]]],
            "Stop": [["hooks": [cmd(stop)]]],
        ]]
        let d = (try? JSONSerialization.data(withJSONObject: hooks, options: [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes])) ?? Data()
        return String(data: d, encoding: .utf8) ?? ""
    }

    func copyClaudeHooks() {
        NSPasteboard.general.clearContents()
        NSPasteboard.general.setString(Self.claudeHooksJSON, forType: .string)
        requestClose?()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { [weak self] in
            self?.post(NotchNotification(title: "Claude kancaları kopyalandı",
                                         body: "~/.claude/settings.json dosyasına yapıştır",
                                         icon: "sparkle", tint: parseColor("claude")!, duration: 6))
        }
    }
}

// MARK: - Görünümler
struct ActivityIcon: View {
    let a: LiveActivity
    var size: CGFloat
    var body: some View {
        TimelineView(.animation(minimumInterval: a.style == .agent ? 1.0 / 30 : 0.5)) { ctx in
            let t = ctx.date.timeIntervalSinceReferenceDate
            let f = a.fraction(at: ctx.date)
            let spins = a.style == .agent && (a.icon.hasPrefix("sparkle") || a.icon.hasPrefix("asterisk"))
            ZStack {
                if let f {
                    Circle().stroke(a.tint.opacity(0.22), lineWidth: max(2, size * 0.11))
                    Circle().trim(from: 0, to: f)
                        .stroke(a.tint, style: StrokeStyle(lineWidth: max(2, size * 0.11), lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .animation(.easeInOut(duration: 0.3), value: f)
                }
                Image(systemName: a.icon)
                    .font(.system(size: size * (f != nil ? 0.42 : 0.72), weight: .bold))
                    .foregroundStyle(a.tint)
                    .rotationEffect(.degrees(spins ? (t * 90).truncatingRemainder(dividingBy: 360) : 0))
                    .scaleEffect(a.style == .agent ? 0.88 + 0.12 * sin(t * 4) : 1)
            }
            .frame(width: size, height: size)
        }
    }
}

struct ActivitySide: View {
    @ObservedObject var m: NotchModel
    let a: LiveActivity
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            HStack {
                ActivityIcon(a: a, size: 20)
                Spacer()
                Text(a.trailingText(at: ctx.date))
                    .font(.system(size: 12, weight: .semibold).monospacedDigit())
                    .foregroundStyle(a.tint)
                    .contentTransition(.numericText())
            }
            .padding(.horizontal, 12)
            .frame(height: m.notch.height)
        }
    }
}

struct ActivityRow: View {
    @ObservedObject var m: NotchModel
    let a: LiveActivity
    var body: some View {
        TimelineView(.periodic(from: .now, by: 1)) { ctx in
            HStack(spacing: 10) {
                ActivityIcon(a: a, size: 28)
                VStack(alignment: .leading, spacing: 1) {
                    Text(a.title).font(.system(size: 12, weight: .semibold)).lineLimit(1)
                    if !a.detail.isEmpty {
                        Text(a.detail).font(.system(size: 11)).foregroundStyle(.gray).lineLimit(1)
                    }
                }
                Spacer()
                Text(a.trailingText(at: ctx.date))
                    .font(.system(size: 12, weight: .semibold).monospacedDigit())
                    .foregroundStyle(a.tint)
                Button { m.removeActivity(a.id) } label: {
                    Image(systemName: "xmark").font(.system(size: 9, weight: .bold)).foregroundStyle(.gray)
                        .frame(width: 18, height: 18).background(Circle().fill(.white.opacity(0.08)))
                }
                .buttonStyle(PressScale())
            }
            .padding(8)
            .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(.white.opacity(0.05)))
        }
    }
}

struct ActivityTab: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        if m.activities.isEmpty && m.history.isEmpty {
            VStack(spacing: 8) {
                Image(systemName: "bolt.horizontal.circle").font(.system(size: 26)).foregroundStyle(.gray)
                Text("Canlı etkinlik ya da bildirim yok").font(.system(size: 13, weight: .medium))
                Text("Herhangi bir betikten gönder:  open -g \"overhead://etkinlik?id=x&baslik=Derleme&ilerleme=40\"")
                    .font(.system(size: 10, design: .monospaced)).foregroundStyle(.gray)
                    .multilineTextAlignment(.center).textSelection(.enabled)
                HStack(spacing: 8) {
                    pill("Demo başlat", "play.fill") { m.runDemo() }
                    pill("Test bildirimi", "bell.fill") { m.sendTest() }
                }
            }
        } else {
            ScrollView(showsIndicators: false) {
                VStack(alignment: .leading, spacing: 6) {
                    if !m.activities.isEmpty {
                        section("Canlı")
                        ForEach(m.activities) { a in ActivityRow(m: m, a: a).transition(.scale(scale: 0.95).combined(with: .opacity)) }
                    }
                    if !m.history.isEmpty {
                        HStack {
                            section("Bildirimler")
                            Spacer()
                            Button("Temizle") { withAnimation { m.history.removeAll() } }
                                .buttonStyle(PressScale()).font(.system(size: 10, weight: .medium)).foregroundStyle(.gray)
                        }
                        .padding(.top, m.activities.isEmpty ? 0 : 4)
                        ForEach(m.history) { n in NotificationRow(n: n) }
                    }
                }
            }
        }
    }
    func section(_ t: String) -> some View {
        Text(t.uppercased()).font(.system(size: 10, weight: .bold)).foregroundStyle(.gray)
    }
}

struct NotificationRow: View {
    let n: NotchNotification
    var body: some View {
        HStack(spacing: 10) {
            ZStack {
                Circle().fill(n.tint.opacity(0.2))
                Image(systemName: n.icon).font(.system(size: 12, weight: .semibold)).foregroundStyle(n.tint)
            }
            .frame(width: 28, height: 28)
            VStack(alignment: .leading, spacing: 1) {
                Text(n.title).font(.system(size: 12, weight: .semibold)).lineLimit(1)
                if !n.body.isEmpty { Text(n.body).font(.system(size: 11)).foregroundStyle(.gray).lineLimit(1) }
            }
            Spacer()
            Text(n.date.formatted(date: .omitted, time: .shortened))
                .font(.system(size: 10).monospacedDigit()).foregroundStyle(.gray)
        }
        .padding(8)
        .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(.white.opacity(0.05)))
    }
}

func pill(_ title: String, _ icon: String, _ action: @escaping () -> Void) -> some View {
    Button(action: action) {
        Label(title, systemImage: icon).font(.system(size: 12, weight: .medium))
            .padding(.horizontal, 12).padding(.vertical, 6)
            .background(Capsule().fill(.white.opacity(0.1)))
    }
    .buttonStyle(PressScale())
}

// MARK: Odak sekmesi
struct FocusView: View {
    @ObservedObject var m: NotchModel
    var body: some View {
        let focus = m.activities.first { $0.id == "odak" }
        HStack(spacing: 24) {
            TimelineView(.periodic(from: .now, by: 1)) { ctx in
                let f = focus?.fraction(at: ctx.date) ?? 1
                let tint = Color.white
                ZStack {
                    Circle().stroke(tint.opacity(0.18), lineWidth: 8)
                    Circle().trim(from: 0, to: f)
                        .stroke(tint, style: StrokeStyle(lineWidth: 8, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                        .animation(.linear(duration: 1), value: f)
                    VStack(spacing: 2) {
                        Text(focus.map { $0.trailingText(at: ctx.date) } ?? "25:00")
                            .font(.system(size: 24, weight: .semibold).monospacedDigit())
                            .contentTransition(.numericText())
                        Text(focus?.title ?? "Hazır").font(.system(size: 11)).foregroundStyle(.gray)
                    }
                }
                .frame(width: 120, height: 120)
            }
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 8) {
                    pill("25 dk odak", "brain.head.profile") { m.startFocus(minutes: 25, isBreak: false) }
                    pill("50 dk", "flame.fill") { m.startFocus(minutes: 50, isBreak: false) }
                }
                HStack(spacing: 8) {
                    pill("5 dk mola", "cup.and.saucer.fill") { m.startFocus(minutes: 5, isBreak: true) }
                    if focus != nil { pill("Durdur", "stop.fill") { m.stopFocus() } }
                }
                Text(m.focusDone == 0 ? "Bugün henüz odak turu yok" : "Bugün \(m.focusDone) odak turu tamamlandı")
                    .font(.system(size: 12)).foregroundStyle(.gray).padding(.top, 4)
                Text("Sayaç kapalı çentikte de görünür").font(.system(size: 11)).foregroundStyle(.gray.opacity(0.7))
            }
            Spacer(minLength: 0)
        }
    }
}

// MARK: Pano sekmesi
struct ClipboardView: View {
    @ObservedObject var m: NotchModel
    @State private var copied: UUID?
    var body: some View {
        if m.clips.isEmpty {
            VStack(spacing: 6) {
                Image(systemName: "doc.on.clipboard").font(.system(size: 24)).foregroundStyle(.gray)
                Text("Kopyaladığın metinler burada görünür").font(.system(size: 13, weight: .medium))
                Text("Tıklayınca tekrar kopyalanır. Parola yöneticilerinden kopyalananlar kaydedilmez.")
                    .font(.system(size: 11)).foregroundStyle(.gray)
            }
        } else {
            ScrollView(showsIndicators: false) {
                LazyVStack(spacing: 4) {
                    ForEach(m.clips) { c in
                        Button {
                            m.copyClip(c)
                            withAnimation { copied = c.id }
                            DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { withAnimation { if copied == c.id { copied = nil } } }
                        } label: {
                            HStack(spacing: 8) {
                                Image(systemName: copied == c.id ? "checkmark.circle.fill" : "doc.on.doc")
                                    .font(.system(size: 11)).foregroundStyle(copied == c.id ? .green : .gray)
                                    .frame(width: 16)
                                Text(c.text.trimmingCharacters(in: .whitespacesAndNewlines).replacingOccurrences(of: "\n", with: " ⏎ "))
                                    .font(.system(size: 12)).lineLimit(1)
                                Spacer()
                                Text(c.date.formatted(date: .omitted, time: .shortened))
                                    .font(.system(size: 10).monospacedDigit()).foregroundStyle(.gray)
                            }
                            .padding(.horizontal, 10).padding(.vertical, 7)
                            .background(RoundedRectangle(cornerRadius: 8, style: .continuous).fill(.white.opacity(0.05)))
                            .contentShape(Rectangle())
                        }
                        .buttonStyle(PressScale())
                    }
                }
            }
            .overlay(alignment: .bottomTrailing) {
                Button { withAnimation { m.clips.removeAll() } } label: {
                    Text("Temizle").font(.system(size: 11, weight: .medium))
                        .padding(.horizontal, 10).padding(.vertical, 4)
                        .background(Capsule().fill(.white.opacity(0.15)))
                }
                .buttonStyle(PressScale()).padding(4)
            }
        }
    }
}

// MARK: Notlar sekmesi
struct NotesView: View {
    @ObservedObject var m: NotchModel
    @State private var draft = ""
    var body: some View {
        VStack(spacing: 8) {
            HStack(spacing: 8) {
                Image(systemName: "plus").foregroundStyle(.gray)
                TextField("Yeni not ya da yapılacak iş… (Enter)", text: $draft)
                    .textFieldStyle(.plain).font(.system(size: 13))
                    .onSubmit { m.addNote(draft); draft = "" }
            }
            .padding(.horizontal, 10).padding(.vertical, 8)
            .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(.white.opacity(0.08)))

            if m.notes.isEmpty {
                Text("Henüz not yok").font(.system(size: 12)).foregroundStyle(.gray).frame(maxHeight: .infinity)
            } else {
                ScrollView(showsIndicators: false) {
                    LazyVStack(spacing: 4) {
                        ForEach($m.notes) { $n in NoteRow(m: m, note: $n) }
                    }
                }
            }
        }
    }
}

struct NoteRow: View {
    @ObservedObject var m: NotchModel
    @Binding var note: NoteItem
    @State private var hover = false
    var body: some View {
        HStack(spacing: 8) {
            Button { withAnimation(.spring(response: 0.3)) { note.done.toggle() } } label: {
                Image(systemName: note.done ? "checkmark.circle.fill" : "circle")
                    .font(.system(size: 14)).foregroundStyle(note.done ? .green : .gray)
                    .contentTransition(.symbolEffect(.replace))
            }
            .buttonStyle(PressScale())
            Text(note.text).font(.system(size: 12)).strikethrough(note.done)
                .foregroundStyle(note.done ? .gray : .white).lineLimit(2)
            Spacer()
            if hover {
                Button { withAnimation { m.notes.removeAll { $0.id == note.id } } } label: {
                    Image(systemName: "trash").font(.system(size: 11)).foregroundStyle(.gray)
                }
                .buttonStyle(PressScale())
            }
        }
        .padding(.horizontal, 10).padding(.vertical, 6)
        .background(RoundedRectangle(cornerRadius: 8, style: .continuous).fill(.white.opacity(hover ? 0.08 : 0.04)))
        .onHover { hover = $0 }
    }
}
