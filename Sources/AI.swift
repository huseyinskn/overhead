import AppKit
import Security
import SwiftUI

// MARK: - Yapay zekâ sağlayıcıları
// Claude kendi Messages API'siyle, diğerleri OpenAI uyumlu /chat/completions ile konuşur.
// "Claude Code" seçeneği anahtar istemez: bilgisayardaki `claude` komutunu çalıştırır.
enum AIProvider: String, CaseIterable, Identifiable, Codable {
    case claudeCode, anthropic, openai, gemini, openrouter, groq, deepseek, mistral, xai, ollama, lmstudio, custom
    var id: String { rawValue }

    var title: String {
        switch self {
        case .claudeCode: return "Claude Code (bu Mac)"
        case .anthropic: return "Claude (API)"
        case .openai: return "OpenAI"
        case .gemini: return "Google Gemini"
        case .openrouter: return "OpenRouter"
        case .groq: return "Groq"
        case .deepseek: return "DeepSeek"
        case .mistral: return "Mistral"
        case .xai: return "xAI Grok"
        case .ollama: return "Ollama (yerel)"
        case .lmstudio: return "LM Studio (yerel)"
        case .custom: return "Özel (OpenAI uyumlu)"
        }
    }
    var short: String {
        switch self {
        case .claudeCode: return "Claude Code"
        case .anthropic: return "Claude"
        case .gemini: return "Gemini"
        case .ollama: return "Ollama"
        case .lmstudio: return "LM Studio"
        case .custom: return "Özel"
        case .xai: return "Grok"
        default: return title
        }
    }
    var baseURL: String {
        switch self {
        case .claudeCode: return ""
        case .anthropic: return "https://api.anthropic.com/v1"
        case .openai: return "https://api.openai.com/v1"
        case .gemini: return "https://generativelanguage.googleapis.com/v1beta/openai"
        case .openrouter: return "https://openrouter.ai/api/v1"
        case .groq: return "https://api.groq.com/openai/v1"
        case .deepseek: return "https://api.deepseek.com/v1"
        case .mistral: return "https://api.mistral.ai/v1"
        case .xai: return "https://api.x.ai/v1"
        case .ollama: return "http://localhost:11434/v1"
        case .lmstudio: return "http://localhost:1234/v1"
        case .custom: return ""
        }
    }
    /// Önerilen model; kullanıcı "Modelleri getir" ile sağlayıcının güncel listesinden seçebilir.
    var defaultModel: String {
        switch self {
        case .claudeCode: return ""            // Claude Code'un kendi varsayılanı
        case .anthropic: return "claude-opus-5-5"
        case .openai: return "gpt-5"
        case .gemini: return "gemini-2.5-flash"
        case .openrouter: return "anthropic/claude-opus-5-5"
        case .groq: return "llama-3.3-70b-versatile"
        case .deepseek: return "deepseek-chat"
        case .mistral: return "mistral-large-latest"
        case .xai: return "grok-4"
        case .ollama: return "llama3.2"
        case .lmstudio: return ""
        case .custom: return ""
        }
    }
    var needsKey: Bool { ![.claudeCode, .ollama, .lmstudio].contains(self) }
    var editableURL: Bool { [.custom, .ollama, .lmstudio].contains(self) }
    var keyHint: String {
        switch self {
        case .anthropic: return "platform.claude.com → API Keys"
        case .openai: return "platform.openai.com → API keys"
        case .gemini: return "aistudio.google.com → Get API key"
        case .openrouter: return "openrouter.ai → Keys"
        default: return "Sağlayıcının panelinden API anahtarı"
        }
    }
}

struct ChatMessage: Identifiable, Equatable {
    let id = UUID()
    var role: String          // "user" | "assistant"
    var text: String
    var error = false
}

// MARK: - Anahtar Zinciri (API anahtarları diske düz yazılmaz)
enum Keychain {
    static let service = "com.overhead.ai"
    static func get(_ account: String) -> String? {
        let q: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service,
                                kSecAttrAccount as String: account, kSecReturnData as String: true,
                                kSecMatchLimit as String: kSecMatchLimitOne]
        var out: AnyObject?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let d = out as? Data else { return nil }
        return String(data: d, encoding: .utf8)
    }
    static func set(_ account: String, _ value: String) {
        let base: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service,
                                   kSecAttrAccount as String: account]
        SecItemDelete(base as CFDictionary)
        guard !value.isEmpty else { return }
        var add = base
        add[kSecValueData as String] = Data(value.utf8)
        add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlock
        SecItemAdd(add as CFDictionary, nil)
    }
}

// MARK: - Sohbet durumu
final class AIChat: ObservableObject {
    @Published var messages: [ChatMessage] = []
    @Published var busy = false
    @Published var showSettings = false
    @Published var models: [String] = []
    @Published var provider: AIProvider { didSet { d.set(provider.rawValue, forKey: "ai.provider"); models = [] } }

    var onReply: ((String) -> Void)?          // panel kapalıyken yanıt gelince bildirim için
    private var task: Task<Void, Never>?
    private var process: Process?
    private var ccSession: String?            // Claude Code oturumu (--resume)
    private var ccGotDelta = false
    private let d = UserDefaults.standard

    init() {
        provider = AIProvider(rawValue: UserDefaults.standard.string(forKey: "ai.provider") ?? "") ?? .claudeCode
    }

    // Sağlayıcıya özel ayarlar
    var model: String {
        get { d.string(forKey: "ai.model.\(provider.rawValue)") ?? provider.defaultModel }
        set { objectWillChange.send(); d.set(newValue, forKey: "ai.model.\(provider.rawValue)") }
    }
    var baseURL: String {
        get { d.string(forKey: "ai.url.\(provider.rawValue)") ?? provider.baseURL }
        set { objectWillChange.send(); d.set(newValue, forKey: "ai.url.\(provider.rawValue)") }
    }
    var apiKey: String {
        get { Keychain.get(provider.rawValue) ?? "" }
        set { objectWillChange.send(); Keychain.set(provider.rawValue, newValue.trimmingCharacters(in: .whitespacesAndNewlines)) }
    }
    var hasKey: Bool { !provider.needsKey || !apiKey.isEmpty }

    let system = "Sen Overhead adlı bir macOS uygulamasının çentikteki asistanısın. Kısa, net ve kullanıcının dilinde yanıt ver. Gerekmedikçe uzun liste ve başlık kullanma."

    func newChat() {
        stop()
        messages = []
        ccSession = nil
    }

    func stop() {
        task?.cancel(); task = nil
        process?.terminate(); process = nil
        busy = false
    }

    func send(_ raw: String) {
        let text = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, !busy else { return }
        if !hasKey { showSettings = true; return }
        messages.append(ChatMessage(role: "user", text: text))
        messages.append(ChatMessage(role: "assistant", text: ""))
        busy = true
        let history = messages.dropLast().filter { !$0.error }.map { ($0.role, $0.text) }
        let p = provider
        if p == .claudeCode { runClaudeCode(text); return }
        let model = self.model, url = baseURL, key = apiKey, system = self.system
        task = Task { @MainActor [weak self] in
            do {
                let stream = p == .anthropic
                    ? AIClient.anthropic(base: url, key: key, model: model, system: system, history: history)
                    : AIClient.openAI(base: url, key: key, model: model, system: system, history: history)
                for try await chunk in stream { self?.append(chunk) }
                self?.finish(nil)
            } catch is CancellationError {
                self?.finish(nil)
            } catch let e as URLError where [.cannotConnectToHost, .cannotFindHost, .networkConnectionLost].contains(e.code) {
                self?.finish(p.editableURL ? "Yerel sunucuya bağlanılamadı. \(p.short) açık mı?" : "Sunucuya bağlanılamadı. İnternet bağlantını kontrol et.")
            } catch let e as URLError where e.code == .notConnectedToInternet {
                self?.finish("İnternet bağlantısı yok.")
            } catch {
                self?.finish(error.localizedDescription)
            }
        }
    }

    private func append(_ s: String) {
        guard !messages.isEmpty else { return }
        messages[messages.count - 1].text += s
    }

    private func finish(_ err: String?) {
        busy = false; task = nil; process = nil
        guard !messages.isEmpty else { return }
        let i = messages.count - 1
        if let err {
            messages[i].text = messages[i].text.isEmpty ? err : messages[i].text + "\n\n" + err
            messages[i].error = true
        } else if messages[i].text.isEmpty {
            messages[i].text = "Boş yanıt geldi."
            messages[i].error = true
        } else {
            onReply?(messages[i].text)
        }
    }

    // MARK: Claude Code (claude -p, akışlı JSON)
    static func findClaude() -> String? {
        let home = FileManager.default.homeDirectoryForCurrentUser.path
        let paths = ["\(home)/.local/bin/claude", "\(home)/.claude/local/claude", "/opt/homebrew/bin/claude",
                     "/usr/local/bin/claude", "\(home)/.npm-global/bin/claude", "\(home)/.bun/bin/claude"]
        return paths.first { FileManager.default.isExecutableFile(atPath: $0) }
    }

    private func runClaudeCode(_ prompt: String) {
        guard let bin = Self.findClaude() else {
            finish("Claude Code bulunamadı. claude.com/claude-code adresinden kurabilir ya da ayarlardan başka bir sağlayıcı seçebilirsin.")
            return
        }
        // Projelerin CLAUDE.md'si karışmasın diye kendine ait boş bir klasörde çalışır; araç kullanmaz
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("Overhead/sohbet")
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)

        var args = ["-p", prompt, "--output-format", "stream-json", "--verbose", "--include-partial-messages",
                    "--tools", "", "--append-system-prompt", system]
        if let s = ccSession { args += ["--resume", s] }
        if !model.isEmpty { args += ["--model", model] }

        let proc = Process()
        proc.executableURL = URL(fileURLWithPath: bin)
        proc.arguments = args
        proc.currentDirectoryURL = dir
        var env = ProcessInfo.processInfo.environment
        env["PATH"] = "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:" + (env["PATH"] ?? "")
        proc.environment = env
        let out = Pipe(), errPipe = Pipe()
        proc.standardOutput = out; proc.standardError = errPipe
        process = proc

        var buffer = Data()
        ccGotDelta = false
        out.fileHandleForReading.readabilityHandler = { [weak self] h in
            let chunk = h.availableData
            guard !chunk.isEmpty else { return }
            buffer.append(chunk)
            while let nl = buffer.firstIndex(of: 0x0A) {
                let line = buffer.subdata(in: buffer.startIndex..<nl)
                buffer.removeSubrange(buffer.startIndex...nl)
                guard let obj = try? JSONSerialization.jsonObject(with: line) as? [String: Any] else { continue }
                Task { @MainActor in self?.handleCC(obj) }
            }
        }
        proc.terminationHandler = { [weak self] p in
            out.fileHandleForReading.readabilityHandler = nil
            let errText = String(data: errPipe.fileHandleForReading.readDataToEndOfFile(), encoding: .utf8) ?? ""
            Task { @MainActor in
                guard let self, self.busy else { return }
                self.finish(p.terminationStatus == 0 ? nil : (errText.isEmpty ? "Claude Code hata verdi." : errText))
            }
        }
        do { try proc.run() } catch { finish("Claude Code başlatılamadı: \(error.localizedDescription)") }
    }

    private func handleCC(_ o: [String: Any]) {
        if let s = o["session_id"] as? String { ccSession = s }
        switch o["type"] as? String {
        case "stream_event":
            if let e = o["event"] as? [String: Any], e["type"] as? String == "content_block_delta",
               let dl = e["delta"] as? [String: Any], dl["type"] as? String == "text_delta", let t = dl["text"] as? String {
                ccGotDelta = true; append(t)
            }
        case "result":
            let res = o["result"] as? String ?? ""
            if o["is_error"] as? Bool == true {
                let hint = res.contains("authenticate") || res.contains("login")
                    ? "\n\nTerminalde bir kez `claude` yazıp oturum açman gerekiyor." : ""
                if let i = messages.indices.last { messages[i].text = "" }
                finish("Claude Code: " + res + hint)
            } else {
                if !ccGotDelta, let i = messages.indices.last { messages[i].text = res }
                finish(nil)
            }
        default: break
        }
    }

    // MARK: Model listesi
    func fetchModels() {
        guard provider != .claudeCode else { models = ["sonnet", "opus", "haiku"]; return }
        let p = provider, url = baseURL, key = apiKey
        Task { @MainActor [weak self] in
            let list = (try? await AIClient.listModels(provider: p, base: url, key: key)) ?? []
            self?.models = list
        }
    }
}

// MARK: - HTTP istemcisi (SSE akışı)
enum AIClient {
    struct APIError: LocalizedError { let message: String; var errorDescription: String? { message } }

    static func endpoint(_ base: String, _ path: String) throws -> URL {
        let b = base.trimmingCharacters(in: CharacterSet(charactersIn: "/ "))
        guard !b.isEmpty, let u = URL(string: b + path) else { throw APIError(message: "Sunucu adresi geçersiz. Ayarlardan kontrol et.") }
        return u
    }

    /// Hata gövdesinden okunur bir mesaj çıkarır ({"error":{"message":...}} ya da düz metin)
    static func readError(_ bytes: URLSession.AsyncBytes, status: Int) async -> String {
        var data = Data()
        do { for try await b in bytes { data.append(b); if data.count > 20_000 { break } } } catch {}
        var msg = String(data: data, encoding: .utf8) ?? ""
        if let o = try? JSONSerialization.jsonObject(with: data) as? [String: Any] {
            if let e = o["error"] as? [String: Any], let m = e["message"] as? String { msg = m }
            else if let e = o["error"] as? String { msg = e }
            else if let m = o["message"] as? String { msg = m }
        } else if let arr = try? JSONSerialization.jsonObject(with: data) as? [[String: Any]],
                  let e = arr.first?["error"] as? [String: Any], let m = e["message"] as? String { msg = m }
        let prefix = status == 401 || status == 403 ? "API anahtarı geçersiz ya da yetkisiz" : "Hata \(status)"
        return msg.isEmpty ? prefix : "\(prefix): \(msg)"
    }

    /// Claude Messages API (anthropic-version 2026-10-21), akışlı
    static func anthropic(base: String, key: String, model: String, system: String,
                          history: [(String, String)]) -> AsyncThrowingStream<String, Error> {
        AsyncThrowingStream { cont in
            let t = Task {
                do {
                    var req = URLRequest(url: try endpoint(base, "/messages"))
                    req.httpMethod = "POST"
                    req.setValue(key, forHTTPHeaderField: "x-api-key")
                    req.setValue("2026-10-21", forHTTPHeaderField: "anthropic-version")
                    req.setValue("application/json", forHTTPHeaderField: "content-type")
                    var body: [String: Any] = [
                        "model": model, "max_tokens": 16000, "stream": true, "system": system,
                        "messages": history.map { ["role": $0.0, "content": $0.1] },
                    ]
                    // Güvenlik sınıflandırıcısı reddederse sunucu tarafında uygun modele düşsün (destekleyen modellerde)
                    if ["claude-opus-5", "claude-fable-5", "claude-sonnet-5-5"].contains(where: { model.hasPrefix($0) }) {
                        req.setValue("server-side-fallback-2026-07-01", forHTTPHeaderField: "anthropic-beta")
                        body["fallbacks"] = "default"
                    }
                    req.httpBody = try JSONSerialization.data(withJSONObject: body)
                    let (bytes, resp) = try await URLSession.shared.bytes(for: req)
                    let status = (resp as? HTTPURLResponse)?.statusCode ?? 0
                    guard status == 200 else { throw APIError(message: await readError(bytes, status: status)) }
                    for try await line in bytes.lines {
                        guard line.hasPrefix("data:") else { continue }
                        let json = line.dropFirst(5).trimmingCharacters(in: .whitespaces)
                        guard let o = try? JSONSerialization.jsonObject(with: Data(json.utf8)) as? [String: Any] else { continue }
                        switch o["type"] as? String {
                        case "content_block_delta":
                            if let dl = o["delta"] as? [String: Any], dl["type"] as? String == "text_delta",
                               let s = dl["text"] as? String { cont.yield(s) }
                        case "message_delta":
                            if let dl = o["delta"] as? [String: Any], dl["stop_reason"] as? String == "refusal" {
                                throw APIError(message: "Claude bu isteği yanıtlamayı reddetti.")
                            }
                        case "error":
                            let m = (o["error"] as? [String: Any])?["message"] as? String ?? "Bilinmeyen hata"
                            throw APIError(message: m)
                        default: break
                        }
                    }
                    cont.finish()
                } catch { cont.finish(throwing: error) }
            }
            cont.onTermination = { _ in t.cancel() }
        }
    }

    /// OpenAI uyumlu /chat/completions (OpenAI, Gemini, OpenRouter, Groq, DeepSeek, Mistral, xAI, Ollama, LM Studio…)
    static func openAI(base: String, key: String, model: String, system: String,
                       history: [(String, String)]) -> AsyncThrowingStream<String, Error> {
        AsyncThrowingStream { cont in
            let t = Task {
                do {
                    guard !model.isEmpty else { throw APIError(message: "Model seçilmedi. Ayarlardan bir model yaz ya da listeden seç.") }
                    var req = URLRequest(url: try endpoint(base, "/chat/completions"))
                    req.httpMethod = "POST"
                    if !key.isEmpty { req.setValue("Bearer \(key)", forHTTPHeaderField: "Authorization") }
                    req.setValue("application/json", forHTTPHeaderField: "Content-Type")
                    req.setValue("https://overhead-gold.vercel.app", forHTTPHeaderField: "HTTP-Referer")   // OpenRouter için
                    req.setValue("Overhead", forHTTPHeaderField: "X-Title")
                    let msgs = [["role": "system", "content": system]] + history.map { ["role": $0.0, "content": $0.1] }
                    req.httpBody = try JSONSerialization.data(withJSONObject: ["model": model, "stream": true, "messages": msgs])
                    let (bytes, resp) = try await URLSession.shared.bytes(for: req)
                    let status = (resp as? HTTPURLResponse)?.statusCode ?? 0
                    guard status == 200 else { throw APIError(message: await readError(bytes, status: status)) }
                    for try await line in bytes.lines {
                        guard line.hasPrefix("data:") else { continue }
                        let json = line.dropFirst(5).trimmingCharacters(in: .whitespaces)
                        if json == "[DONE]" { break }
                        guard let o = try? JSONSerialization.jsonObject(with: Data(json.utf8)) as? [String: Any] else { continue }
                        if let e = o["error"] as? [String: Any] { throw APIError(message: e["message"] as? String ?? "Hata") }
                        if let ch = (o["choices"] as? [[String: Any]])?.first, let dl = ch["delta"] as? [String: Any],
                           let s = dl["content"] as? String { cont.yield(s) }
                    }
                    cont.finish()
                } catch { cont.finish(throwing: error) }
            }
            cont.onTermination = { _ in t.cancel() }
        }
    }

    static func listModels(provider: AIProvider, base: String, key: String) async throws -> [String] {
        var req = URLRequest(url: try endpoint(base, provider == .anthropic ? "/models?limit=100" : "/models"))
        if provider == .anthropic {
            req.setValue(key, forHTTPHeaderField: "x-api-key")
            req.setValue("2026-10-21", forHTTPHeaderField: "anthropic-version")
        } else if !key.isEmpty {
            req.setValue("Bearer \(key)", forHTTPHeaderField: "Authorization")
        }
        let (data, _) = try await URLSession.shared.data(for: req)
        guard let o = try JSONSerialization.jsonObject(with: data) as? [String: Any],
              let arr = o["data"] as? [[String: Any]] else { return [] }
        let ids = arr.compactMap { $0["id"] as? String }.map { $0.replacingOccurrences(of: "models/", with: "") }
        return provider == .anthropic ? ids : ids.sorted()
    }
}

// MARK: - Sor sekmesi
struct AIView: View {
    @ObservedObject var m: NotchModel
    @ObservedObject var chat: AIChat
    @State private var draft = ""
    @FocusState private var focused: Bool

    var body: some View {
        VStack(spacing: 6) {
            header
            if chat.showSettings {
                AISettingsView(chat: chat)
            } else {
                conversation
                input
            }
        }
        .onAppear { if !chat.showSettings { focused = true } }
        .onExitCommand { m.pinned = false; m.requestClose?() }
        .onChange(of: m.focusAI) { _, v in if v { focused = true; m.focusAI = false } }
    }

    var header: some View {
        HStack(spacing: 8) {
            Menu {
                ForEach(AIProvider.allCases) { p in
                    Button { chat.provider = p } label: {
                        if p == chat.provider { Label(p.title, systemImage: "checkmark") } else { Text(p.title) }
                    }
                }
            } label: {
                HStack(spacing: 4) {
                    Image(systemName: "sparkles").font(.system(size: 10, weight: .bold)).foregroundStyle(.orange)
                    Text(chat.provider.short).font(.system(size: 11, weight: .semibold))
                    if !chat.model.isEmpty {
                        Text(chat.model).font(.system(size: 11)).foregroundStyle(.white.opacity(0.45)).lineLimit(1)
                    }
                    Image(systemName: "chevron.down").font(.system(size: 8, weight: .bold)).foregroundStyle(.gray)
                }
                .foregroundStyle(.white)
            }
            .menuStyle(.borderlessButton).menuIndicator(.hidden).fixedSize()
            Spacer()
            if chat.busy {
                Button { chat.stop() } label: { Image(systemName: "stop.circle.fill") }
                    .help("Durdur")
            }
            Button { chat.newChat(); focused = true } label: { Image(systemName: "square.and.pencil") }
                .help("Yeni sohbet").disabled(chat.messages.isEmpty)
            Button { withAnimation(.spring(response: 0.3)) { chat.showSettings.toggle() } } label: {
                Image(systemName: chat.showSettings ? "xmark.circle.fill" : "slider.horizontal.3")
            }.help("Yapay zekâ ayarları")
        }
        .buttonStyle(.plain)
        .font(.system(size: 13))
        .foregroundStyle(.white.opacity(0.6))
    }

    var conversation: some View {
        ScrollViewReader { proxy in
            ScrollView(showsIndicators: false) {
                if chat.messages.isEmpty {
                    VStack(spacing: 6) {
                        Text(chat.hasKey ? "Bir şey sor" : "Önce bir sağlayıcı bağla")
                            .font(.system(size: 13, weight: .semibold)).foregroundStyle(.white.opacity(0.8))
                        Text(chat.hasKey ? "Enter ile gönder · ⌥ Boşluk ile her yerden aç"
                                         : "Sağ üstteki ayar düğmesinden API anahtarını gir")
                            .font(.system(size: 11)).foregroundStyle(.gray)
                    }
                    .frame(maxWidth: .infinity).padding(.top, 22)
                } else {
                    LazyVStack(alignment: .leading, spacing: 8) {
                        ForEach(chat.messages) { msg in
                            ChatBubble(msg: msg, typing: chat.busy && msg.id == chat.messages.last?.id).id(msg.id)
                        }
                        Color.clear.frame(height: 1).id("son")
                    }
                }
            }
            .onChange(of: chat.messages.last?.text) { _, _ in proxy.scrollTo("son", anchor: .bottom) }
            .onChange(of: chat.messages.count) { _, _ in proxy.scrollTo("son", anchor: .bottom) }
        }
        .frame(maxHeight: .infinity)
    }

    var input: some View {
        HStack(spacing: 8) {
            TextField(chat.busy ? "Yanıt yazılıyor…" : "Mesaj yaz…", text: $draft, axis: .vertical)
                .textFieldStyle(.plain).font(.system(size: 13)).lineLimit(1...3)
                .focused($focused)
                .onSubmit(submit)
            Button(action: submit) {
                Image(systemName: "arrow.up").font(.system(size: 11, weight: .bold))
                    .foregroundStyle(.black).frame(width: 22, height: 22)
                    .background(Circle().fill(draft.trimmingCharacters(in: .whitespaces).isEmpty || chat.busy ? .white.opacity(0.3) : .white))
            }
            .buttonStyle(PressScale()).disabled(chat.busy)
        }
        .padding(.leading, 12).padding(.trailing, 5).padding(.vertical, 5)
        .background(RoundedRectangle(cornerRadius: 15, style: .continuous).fill(.white.opacity(0.08)))
    }

    func submit() {
        guard !chat.busy else { return }
        chat.send(draft); draft = ""
    }
}

struct ChatBubble: View {
    let msg: ChatMessage
    let typing: Bool
    @State private var hover = false

    var body: some View {
        if msg.role == "user" {
            HStack {
                Spacer(minLength: 60)
                Text(msg.text).font(.system(size: 12.5)).foregroundStyle(.white)
                    .textSelection(.enabled)
                    .padding(.horizontal, 10).padding(.vertical, 6)
                    .background(RoundedRectangle(cornerRadius: 12, style: .continuous).fill(.white.opacity(0.14)))
            }
        } else {
            HStack(alignment: .top, spacing: 8) {
                Image(systemName: msg.error ? "exclamationmark.triangle.fill" : "sparkles")
                    .font(.system(size: 10, weight: .bold))
                    .foregroundStyle(msg.error ? .yellow : .orange).frame(width: 14).padding(.top, 2)
                if msg.text.isEmpty && typing {
                    TypingDots()
                } else {
                    Text(markdown(msg.text)).font(.system(size: 12.5))
                        .foregroundStyle(msg.error ? .white.opacity(0.75) : .white.opacity(0.92))
                        .textSelection(.enabled)
                        .frame(maxWidth: .infinity, alignment: .leading)
                }
                if hover && !typing && !msg.text.isEmpty {
                    Button {
                        NSPasteboard.general.clearContents()
                        NSPasteboard.general.setString(msg.text, forType: .string)
                    } label: { Image(systemName: "doc.on.doc").font(.system(size: 10)) }
                        .buttonStyle(.plain).foregroundStyle(.gray).help("Kopyala")
                }
            }
            .onHover { hover = $0 }
        }
    }

    func markdown(_ s: String) -> AttributedString {
        (try? AttributedString(markdown: s, options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace)))
            ?? AttributedString(s)
    }
}

struct TypingDots: View {
    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.3)) { ctx in
            let k = Int(ctx.date.timeIntervalSinceReferenceDate / 0.3) % 3
            HStack(spacing: 3) {
                ForEach(0..<3) { i in Circle().fill(.white.opacity(i == k ? 0.9 : 0.3)).frame(width: 5, height: 5) }
            }
            .padding(.top, 5)
        }
    }
}

struct AISettingsView: View {
    @ObservedObject var chat: AIChat
    @State private var key = ""
    @State private var model = ""
    @State private var url = ""
    @State private var saved = false

    var body: some View {
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading, spacing: 7) {
                row("Sağlayıcı") {
                    Picker("", selection: $chat.provider) {
                        ForEach(AIProvider.allCases) { Text($0.title).tag($0) }
                    }
                    .labelsHidden().pickerStyle(.menu).fixedSize()
                }
                if chat.provider.needsKey {
                    row("API anahtarı") {
                        SecureField(chat.provider.keyHint, text: $key).fieldStyle()
                    }
                }
                if chat.provider.editableURL {
                    row("Adres") { TextField("http://localhost:11434/v1", text: $url).fieldStyle() }
                }
                row("Model") {
                    HStack(spacing: 6) {
                        TextField(chat.provider == .claudeCode ? "varsayılan (boş bırak)" : "model adı", text: $model).fieldStyle()
                        Menu {
                            if chat.models.isEmpty { Text("Liste yükleniyor ya da boş") }
                            ForEach(chat.models, id: \.self) { id in Button(id) { model = id } }
                        } label: { Image(systemName: "list.bullet") }
                            .menuStyle(.borderlessButton).menuIndicator(.hidden).fixedSize()
                            .simultaneousGesture(TapGesture().onEnded { applyKeyAndURL(); chat.fetchModels() })
                            .help("Sağlayıcının model listesini getir")
                    }
                }
                HStack {
                    Text(chat.provider == .claudeCode
                         ? "Anahtar gerekmez: bu Mac'teki Claude Code oturumunu kullanır."
                         : chat.provider.needsKey ? "Anahtar yalnızca bu Mac'in Anahtar Zinciri'nde saklanır."
                                                  : "Yerel sunucu, anahtar gerekmez.")
                        .font(.system(size: 10.5)).foregroundStyle(.gray)
                    Spacer()
                    Button(saved ? "Kaydedildi" : "Kaydet") { save() }
                        .buttonStyle(.plain).font(.system(size: 11.5, weight: .semibold))
                        .padding(.horizontal, 12).padding(.vertical, 4)
                        .background(Capsule().fill(.white)).foregroundStyle(.black)
                }
            }
            .padding(.top, 2)
        }
        .onAppear(perform: load)
        .onChange(of: chat.provider) { _, _ in load() }
    }

    func row<C: View>(_ title: String, @ViewBuilder _ c: () -> C) -> some View {
        HStack(spacing: 8) {
            Text(title).font(.system(size: 11.5)).foregroundStyle(.white.opacity(0.6)).frame(width: 82, alignment: .leading)
            c()
        }
    }

    func load() { key = chat.apiKey; model = chat.model; url = chat.baseURL; saved = false }
    func applyKeyAndURL() {
        if chat.provider.needsKey && key != chat.apiKey { chat.apiKey = key }
        if chat.provider.editableURL { chat.baseURL = url }
    }
    func save() {
        applyKeyAndURL()
        chat.model = model.trimmingCharacters(in: .whitespaces)
        saved = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) { withAnimation { chat.showSettings = false } }
    }
}

extension View {
    func fieldStyle() -> some View {
        self.textFieldStyle(.plain).font(.system(size: 12))
            .padding(.horizontal, 8).padding(.vertical, 4)
            .background(RoundedRectangle(cornerRadius: 7, style: .continuous).fill(.white.opacity(0.08)))
    }
}
