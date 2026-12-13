/* Overhead site: dil seçimi + etkileşimli çentik demosu */
(() => {
  'use strict';

  // ------------------------------------------------------------------ metinler
  const T = {
    en: {
      'nav.features': 'Features', 'nav.api': 'API', 'nav.faq': 'FAQ', 'nav.download': 'Download',
      'hero.eyebrow': ' · AI chat in your notch',
      'hero.title': 'Your notch,<br><span class="soft">finally useful.</span>',
      'hero.sub': 'Move your cursor to the top of the screen. Music, live activities, an AI chat, a focus timer, clipboard history and notes are all there. Free and open source.',
      'hero.download': 'Download for macOS', 'hero.source': 'Source code',
      'hero.meta': 'macOS 14+ · Apple Silicon and Intel · 1 MB',
      'mb.file': 'Shell', 'mb.edit': 'Edit', 'mb.view': 'View', 'mb.window': 'Window',
      'finder.title': 'Downloads', 'finder.tip': 'Drag a file onto the notch',
      'demo.coach': 'Try it: hover over the notch, or drop a file from your computer on it', 'demo.now': 'now',
      'dev.mbp': 'MacBook · notch', 'dev.xdr': 'External display · island',
      'dev.hintMbp': 'On a MacBook, Overhead lives in the real notch.',
      'dev.hintXdr': 'External displays have no notch, so Overhead floats there as an island. It follows your cursor between screens.',
      'play.label': 'Or send something to the notch yourself',
      'play.claude': 'Claude task', 'play.build': 'Build progress', 'play.track': 'Next song', 'play.plug': 'Plug in charger', 'play.focus': 'Focus 25 min',
      'play.placeholder': 'Write a notification…', 'play.send': 'Send to notch',
      'feat.kicker': 'Features', 'feat.title': 'Everything you glance at, in the one spot you always look.',
      'f1.t': 'Now playing, from anywhere', 'f1.d': 'Spotify, Apple Music and YouTube in Safari, Chrome or Brave. Artwork, scrubbing and controls without switching windows.',
      'f2.t': 'Live activities API', 'f2.d': 'Any script can put a timer, a progress ring or a status in the notch with one URL. Builds, downloads, deploys, anything.',
      'f3.t': 'Claude Code tracking', 'f3.d': 'See that the agent is working, how long it has been at it, and get a nudge the second it finishes or needs you.',
      'f4.t': 'Focus timer', 'f4.d': 'Pomodoro that lives in the notch. Start a session in one click, see the minutes left without opening anything.',
      'f5.t': 'Clipboard history', 'f5.u': 'memory only', 'f5.d': 'The last 30 things you copied. Passwords from password managers are skipped and nothing is written to disk.',
      'f6.t': 'Files and notes', 'f6.u': 'drag & drop', 'f6.d': 'Drop files on the notch to keep them close, and jot quick notes you can tick off later.',
      'api.kicker': 'For developers', 'api.title': 'One URL. Anything can talk to the notch.',
      'api.lead': 'Overhead listens on the <code>overhead://</code> scheme. No SDK, no server, no account. If it can open a URL, it can show up in the notch.',
      'api.p1t': 'Notifications', 'api.p1d': 'A title, a line of text, an icon and a color. Shows as a banner that drops out of the notch.',
      'api.p2t': 'Live activities', 'api.p2d': 'Timers and progress rings with an id. Update them as often as you like, end them when the job is done.',
      'api.p3t': 'Claude Code hooks', 'api.p3d': 'Copy the ready-made hooks from the settings menu and paste them into your Claude Code settings.',
      'api.runHint': 'Runs in the demo above', 'api.run': 'Run in demo',
      'faq.kicker': 'FAQ', 'faq.title': 'Questions people ask.',
      q1: 'Is it really free?', a1: 'Yes. Overhead is MIT licensed and the full source is on GitHub. No account, no subscription, no tracking.',
      q2: 'macOS says the app “cannot be opened”. Is it safe?', a2: 'The app is not signed with a paid Apple developer certificate yet, so macOS warns you the first time. Right-click Overhead in Applications and choose Open, or go to System Settings → Privacy &amp; Security → Open Anyway. You can also build it yourself from the source.',
      q3: 'Does it work on Macs without a notch?', a3: 'Yes. On Macs without a notch and on external displays, Overhead shows a floating island at the top of the screen, like the Dynamic Island on iPhone. It follows your cursor to whichever display you are using.',
      q4: 'Why does it ask for Automation permission?', a4: 'To read what is playing in Spotify, Music and your browser, Overhead asks those apps through Apple Events. It only reads the song and sends play/pause commands. For YouTube, turn on “Allow JavaScript from Apple Events” in your browser’s Develop menu.',
      q5: 'What does it store about me?', a5: 'Your files list and notes are saved on your Mac. Clipboard history stays in memory and is gone when you quit. Nothing leaves your computer.',
      q7: 'Which AI models can I use?', a7: 'Claude, OpenAI, Gemini, OpenRouter, Groq, DeepSeek, Mistral, Grok, and local models through Ollama or LM Studio. If Claude Code is installed you need no key at all. Keys are stored in your Mac’s Keychain and go only to the provider you pick.',
      'fai.t': 'An AI in your notch', 'fai.d': 'Press ⌥ Space anywhere and ask. Works with Claude, ChatGPT, Gemini, OpenRouter, Groq, DeepSeek, Mistral, Grok and local models via Ollama. Already use Claude Code? Then you need no key.',
      q6: 'Who made this?', a6: 'A student project, vibe coded together with Claude. Bug reports and pull requests are very welcome on GitHub.',
      'final.title': 'Give your notch a job.', 'final.sub': 'Download Overhead, move your cursor to the top of the screen, and that is it.',
      'final.star': 'Star on GitHub',
      'foot.about': 'A small, open source app that turns the MacBook notch into a live panel.',
      'foot.product': 'Product', 'foot.releases': 'Releases', 'foot.project': 'Project', 'foot.issues': 'Report a bug', 'foot.license': 'MIT license', 'foot.lang': 'Language',
      'foot.copy': '© 2026 Overhead · Open source under MIT', 'foot.apple': 'Not affiliated with Apple. MacBook is a trademark of Apple Inc.',
      // demo içi
      d: {
        tabs: { home: 'Home', ai: 'Ask', shelf: 'Files', activity: 'Activity', focus: 'Focus', clipboard: 'Clipboard', notes: 'Notes' },
        now: 'now', nowPlaying: 'Now playing', live: 'live', live2: 'LIVE', notifs: 'NOTIFICATIONS', clear: 'Clear',
        g: ['Good morning', 'Good afternoon', 'Good evening', 'Good night'],
        focus: 'Focus', brk: 'Break', ready: 'Ready', stop: 'Stop',
        f25: '25 min focus', f50: '50 min', f5: '5 min break',
        fNone: 'No focus sessions yet today', fDone: '{n} focus sessions done today', fHint: 'The timer also shows in the closed notch',
        shelfEmpty: 'Drag files here', shelfSub: 'Drag them back out wherever you need them',
        noAct: 'No live activities or notifications', noActCode: 'open -g "overhead://activity?id=x&title=Build&progress=40"',
        demo: 'Start demo', test: 'Test notification', testT: 'Test notification', testB: 'Overhead is working',
        clipEmpty: 'Text you copy shows up here', clipSub: 'Click to copy again. Items from password managers are never saved.',
        notePh: 'New note or to-do… (Enter)', noNotes: 'No notes yet',
        aiPh: 'Ask anything…', aiEmpty: 'Ask something', aiSub: 'Enter to send · ⌥ Space opens it from anywhere',
        aiReply: 'This is the website demo, not a real model. In the app you connect Claude, ChatGPT, Gemini, Ollama or any OpenAI-compatible service, then press ⌥ Space anywhere and ask.',
        notes: ['Reply to the design feedback', 'Push the v0.3 tag', 'Buy coffee beans'],
        claudeT: 'Claude is working', claudeW: 'Cleaning up the settings view', claudeDone: 'Claude is done', claudeDoneB: '12 files changed',
        buildT: 'Build', buildW: 'Compiling Overhead', buildDone: 'Build finished', buildDoneB: 'Overhead.app is ready',
        dlT: 'Downloading file', dlDone: 'Download complete', dlDoneB: 'overhead-demo.zip is ready',
        focusEnd: 'Focus session done', focusEndB: 'Time for a short break', you: 'Sent from the website'
      }
    },
    tr: {
      'nav.features': 'Özellikler', 'nav.api': 'API', 'nav.faq': 'SSS', 'nav.download': 'İndir',
      'hero.eyebrow': ' · Çentikte yapay zekâ sohbeti',
      'hero.title': 'Çentiğin artık<br><span class="soft">boş durmuyor.</span>',
      'hero.sub': 'Fareyi ekranın tepesine götür. Çalan şarkı, canlı etkinlikler, yapay zekâ sohbeti, odak sayacı, pano geçmişi ve notların orada. Ücretsiz ve açık kaynak.',
      'hero.download': 'macOS için indir', 'hero.source': 'Kaynak kodu',
      'hero.meta': 'macOS 14+ · Apple Silicon ve Intel · 1 MB',
      'mb.file': 'Kabuk', 'mb.edit': 'Düzen', 'mb.view': 'Görüntü', 'mb.window': 'Pencere',
      'finder.title': 'İndirilenler', 'finder.tip': 'Bir dosyayı çentiğe sürükle',
      'demo.coach': 'Dene: fareyi çentiğe getir ya da bilgisayarından bir dosya bırak', 'demo.now': 'şimdi',
      'dev.mbp': 'MacBook · çentik', 'dev.xdr': 'Harici ekran · ada',
      'dev.hintMbp': 'MacBook’ta Overhead gerçek çentiğin içinde yaşar.',
      'dev.hintXdr': 'Harici ekranlarda çentik yok, Overhead orada yüzen bir ada olur. Fare hangi ekrandaysa ada oraya geçer.',
      'play.label': 'Ya da çentiğe kendin bir şey gönder',
      'play.claude': 'Claude görevi', 'play.build': 'Derleme ilerlemesi', 'play.track': 'Sonraki şarkı', 'play.plug': 'Şarjı tak', 'play.focus': '25 dk odaklan',
      'play.placeholder': 'Bir bildirim yaz…', 'play.send': 'Çentiğe gönder',
      'feat.kicker': 'Özellikler', 'feat.title': 'Göz attığın her şey, zaten baktığın tek bir yerde.',
      'f1.t': 'Her yerden çalan şarkı', 'f1.d': 'Spotify, Apple Music ve Safari, Chrome ya da Brave’deki YouTube. Kapak, ileri sarma ve kontroller, pencere değiştirmeden.',
      'f2.t': 'Canlı etkinlik API’si', 'f2.d': 'Her betik tek bir adresle çentiğe sayaç, ilerleme halkası ya da durum koyabilir. Derleme, indirme, yayınlama, ne istersen.',
      'f3.t': 'Claude Code takibi', 'f3.d': 'Ajanın çalıştığını, ne kadar süredir uğraştığını gör; işi bittiği ya da sana ihtiyaç duyduğu an haberin olsun.',
      'f4.t': 'Odak sayacı', 'f4.d': 'Çentikte yaşayan bir pomodoro. Tek tıkla başlat, kalan dakikayı hiçbir şey açmadan gör.',
      'f5.t': 'Pano geçmişi', 'f5.u': 'sadece bellekte', 'f5.d': 'Son kopyaladığın 30 şey. Şifre yöneticilerinden gelen şifreler atlanır, diske hiçbir şey yazılmaz.',
      'f6.t': 'Dosyalar ve notlar', 'f6.u': 'sürükle bırak', 'f6.d': 'Dosyaları çentiğe bırakıp elinin altında tut, sonra işaretleyeceğin kısa notlar al.',
      'api.kicker': 'Geliştiriciler için', 'api.title': 'Tek bir adres. Her şey çentikle konuşabilir.',
      'api.lead': 'Overhead <code>overhead://</code> adreslerini dinler. SDK yok, sunucu yok, hesap yok. Adres açabilen her şey çentikte görünebilir.',
      'api.p1t': 'Bildirimler', 'api.p1d': 'Başlık, bir satır metin, ikon ve renk. Çentikten aşağı kayan bir afiş olarak görünür.',
      'api.p2t': 'Canlı etkinlikler', 'api.p2d': 'Kimliği olan sayaçlar ve ilerleme halkaları. İstediğin sıklıkta güncelle, iş bitince kapat.',
      'api.p3t': 'Claude Code kancaları', 'api.p3d': 'Hazır kancaları ayarlar menüsünden kopyala, Claude Code ayarlarına yapıştır.',
      'api.runHint': 'Yukarıdaki demoda çalışır', 'api.run': 'Demoda çalıştır',
      'faq.kicker': 'SSS', 'faq.title': 'Sık sorulanlar.',
      q1: 'Gerçekten ücretsiz mi?', a1: 'Evet. Overhead MIT lisanslı ve kaynak kodunun tamamı GitHub’da. Hesap yok, abonelik yok, takip yok.',
      q2: 'macOS uygulama “açılamıyor” diyor. Güvenli mi?', a2: 'Uygulama henüz ücretli Apple geliştirici sertifikasıyla imzalı değil, bu yüzden macOS ilk açılışta uyarıyor. Uygulamalar klasöründe Overhead’e sağ tıklayıp Aç’ı seç ya da Sistem Ayarları → Gizlilik ve Güvenlik → Yine de Aç. İstersen kaynaktan kendin de derleyebilirsin.',
      q3: 'Çentiği olmayan Mac’lerde çalışır mı?', a3: 'Evet. Çentiksiz Mac’lerde ve harici ekranlarda Overhead ekranın tepesinde, iPhone’daki Dynamic Island gibi yüzen bir ada gösterir. Fare hangi ekrandaysa ada oraya geçer.',
      q4: 'Neden Otomasyon izni istiyor?', a4: 'Spotify, Music ve tarayıcında ne çaldığını okumak için Overhead bu uygulamalara Apple Events ile sorar. Sadece şarkıyı okur ve oynat/duraklat komutu gönderir. YouTube için tarayıcının Geliştir menüsünden “Apple Events’ten JavaScript’e izin ver”i aç.',
      q5: 'Benimle ilgili ne saklıyor?', a5: 'Dosya listen ve notların Mac’inde saklanır. Pano geçmişi bellekte durur, uygulamadan çıkınca silinir. Bilgisayarından dışarı hiçbir şey çıkmaz.',
      q7: 'Hangi yapay zekâları kullanabilirim?', a7: 'Claude, OpenAI, Gemini, OpenRouter, Groq, DeepSeek, Mistral, Grok ve Ollama ya da LM Studio ile yerel modeller. Claude Code kuruluysa hiç anahtar gerekmez. Anahtarlar Mac’inin Anahtar Zinciri’nde saklanır ve yalnızca seçtiğin sağlayıcıya gider.',
      'fai.t': 'Çentiğinde yapay zekâ', 'fai.d': 'Her yerde ⌥ Boşluk’a bas ve sor. Claude, ChatGPT, Gemini, OpenRouter, Groq, DeepSeek, Mistral, Grok ve Ollama ile yerel modellerle çalışır. Claude Code kullanıyorsan anahtar bile gerekmez.',
      q6: 'Kim yaptı?', a6: 'Claude ile birlikte vibe coding ile yazılmış bir öğrenci projesi. Hata bildirimleri ve pull request’ler GitHub’da memnuniyetle karşılanır.',
      'final.title': 'Çentiğine bir iş ver.', 'final.sub': 'Overhead’i indir, fareyi ekranın tepesine götür, o kadar.',
      'final.star': 'GitHub’da yıldızla',
      'foot.about': 'MacBook çentiğini canlı bir panele çeviren küçük, açık kaynak bir uygulama.',
      'foot.product': 'Ürün', 'foot.releases': 'Sürümler', 'foot.project': 'Proje', 'foot.issues': 'Hata bildir', 'foot.license': 'MIT lisansı', 'foot.lang': 'Dil',
      'foot.copy': '© 2026 Overhead · MIT lisanslı açık kaynak', 'foot.apple': 'Apple ile bağlantısı yoktur. MacBook, Apple Inc.’in ticari markasıdır.',
      d: {
        tabs: { home: 'Ana', ai: 'Sor', shelf: 'Dosyalar', activity: 'Etkinlik', focus: 'Odak', clipboard: 'Pano', notes: 'Notlar' },
        now: 'şimdi', nowPlaying: 'Şimdi çalıyor', live: 'canlı', live2: 'CANLI', notifs: 'BİLDİRİMLER', clear: 'Temizle',
        g: ['Günaydın', 'İyi günler', 'İyi akşamlar', 'İyi geceler'],
        focus: 'Odak', brk: 'Mola', ready: 'Hazır', stop: 'Durdur',
        f25: '25 dk odak', f50: '50 dk', f5: '5 dk mola',
        fNone: 'Bugün henüz odak turu yok', fDone: 'Bugün {n} odak turu tamamlandı', fHint: 'Sayaç kapalı çentikte de görünür',
        shelfEmpty: 'Dosyaları buraya sürükle', shelfSub: 'Sonra istediğin yere geri sürükleyebilirsin',
        noAct: 'Canlı etkinlik ya da bildirim yok', noActCode: 'open -g "overhead://etkinlik?id=x&baslik=Derleme&ilerleme=40"',
        demo: 'Demo başlat', test: 'Test bildirimi', testT: 'Test bildirimi', testB: 'Overhead çalışıyor',
        clipEmpty: 'Kopyaladığın metinler burada görünür', clipSub: 'Tıklayınca tekrar kopyalanır. Parola yöneticilerinden kopyalananlar kaydedilmez.',
        notePh: 'Yeni not ya da yapılacak iş… (Enter)', noNotes: 'Henüz not yok',
        aiPh: 'Bir şey sor…', aiEmpty: 'Bir şey sor', aiSub: 'Enter ile gönder · ⌥ Boşluk ile her yerden aç',
        aiReply: 'Bu sitedeki demo, gerçek bir model değil. Uygulamada Claude, ChatGPT, Gemini, Ollama ya da OpenAI uyumlu herhangi bir servisi bağlarsın; sonra her yerde ⌥ Boşluk’a basıp sorarsın.',
        notes: ['Tasarım geri bildirimine cevap ver', 'v0.3 etiketini gönder', 'Kahve çekirdeği al'],
        claudeT: 'Claude çalışıyor', claudeW: 'Ayarlar ekranını topluyor', claudeDone: 'Claude bitirdi', claudeDoneB: '12 dosya değişti',
        buildT: 'Derleme', buildW: 'Overhead derleniyor', buildDone: 'Derleme bitti', buildDoneB: 'Overhead.app hazır',
        dlT: 'Dosya indiriliyor', dlDone: 'İndirme tamamlandı', dlDoneB: 'overhead-demo.zip hazır',
        focusEnd: 'Odak turu bitti', focusEndB: 'Kısa bir mola zamanı', you: 'Siteden gönderildi'
      }
    }
  };

  const CODE = {
    shell: {
      en: `<span class="k"># a notification</span>
open -g <span class="s">"overhead://notify?title=Deploy&body=Production is live&icon=checkmark&color=green"</span>

<span class="k"># a progress ring you can update</span>
open -g <span class="s">"overhead://activity?id=build&title=Build&progress=0.4&color=orange"</span>
open -g <span class="s">"overhead://activity?id=build&progress=1"</span>
open -g <span class="s">"overhead://end?id=build"</span>`,
      tr: `<span class="k"># bir bildirim</span>
open -g <span class="s">"overhead://bildir?baslik=Yayında&mesaj=Site güncellendi&ikon=checkmark&renk=yesil"</span>

<span class="k"># güncellenebilir bir ilerleme halkası</span>
open -g <span class="s">"overhead://etkinlik?id=derleme&baslik=Derleme&ilerleme=0.4&renk=turuncu"</span>
open -g <span class="s">"overhead://etkinlik?id=derleme&ilerleme=1"</span>
open -g <span class="s">"overhead://bitir?id=derleme"</span>`
    },
    claude: {
      en: `<span class="k">// ~/.claude/settings.json (copied from Overhead's menu)</span>
{
  <span class="s">"hooks"</span>: {
    <span class="s">"UserPromptSubmit"</span>: [{ <span class="k">… agent timer starts …</span> }],
    <span class="s">"Notification"</span>:     [{ <span class="k">… "Claude needs you" …</span> }],
    <span class="s">"Stop"</span>:             [{ <span class="k">… "Claude is done" …</span> }]
  }
}`,
      tr: `<span class="k">// ~/.claude/settings.json (Overhead menüsünden kopyalanır)</span>
{
  <span class="s">"hooks"</span>: {
    <span class="s">"UserPromptSubmit"</span>: [{ <span class="k">… ajan sayacı başlar …</span> }],
    <span class="s">"Notification"</span>:     [{ <span class="k">… "Claude seni bekliyor" …</span> }],
    <span class="s">"Stop"</span>:             [{ <span class="k">… "Claude bitirdi" …</span> }]
  }
}`
    },
    node: {
      en: `<span class="f">import</span> { exec } <span class="f">from</span> <span class="s">"node:child_process"</span>;

<span class="f">const</span> notch = (action, params) =>
  exec(<span class="s">\`open -g "overhead://\${action}?\${new URLSearchParams(params)}"\`</span>);

notch(<span class="s">"activity"</span>, { id: <span class="s">"upload"</span>, title: <span class="s">"Uploading"</span>, progress: <span class="s">0.7</span> });
notch(<span class="s">"notify"</span>, { title: <span class="s">"Upload done"</span>, icon: <span class="s">"icloud"</span> });`,
      tr: `<span class="f">import</span> { exec } <span class="f">from</span> <span class="s">"node:child_process"</span>;

<span class="f">const</span> notch = (action, params) =>
  exec(<span class="s">\`open -g "overhead://\${action}?\${new URLSearchParams(params)}"\`</span>);

notch(<span class="s">"etkinlik"</span>, { id: <span class="s">"yukle"</span>, baslik: <span class="s">"Yükleniyor"</span>, ilerleme: <span class="s">0.7</span> });
notch(<span class="s">"bildir"</span>, { baslik: <span class="s">"Yükleme bitti"</span>, ikon: <span class="s">"icloud"</span> });`
    }
  };

  // ------------------------------------------------------------------ dil
  let lang = 'en';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = () => T[lang].d;

  function applyLang(l, save) {
    lang = l === 'tr' ? 'tr' : 'en';
    if (save) try { localStorage.setItem('overhead-lang', lang); } catch (_) {}
    document.documentElement.lang = lang;
    document.title = lang === 'tr' ? 'Overhead: MacBook çentiğin artık işe yarıyor' : 'Overhead: your MacBook notch, finally useful';
    $$('[data-i18n]').forEach(el => { const v = T[lang][el.dataset.i18n]; if (v != null) el.innerHTML = v; });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = T[lang][el.dataset.i18nPh]; });
    $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    
    if (!notesTouched) notes = D().notes.map((t, i) => ({ t, done: i === 2 }));
    renderCode(); updateUrlPreview(); lastMode = ""; render();
  }

  function initialLang() {
    let saved = null;
    try { saved = localStorage.getItem('overhead-lang'); } catch (_) {}
    const q = new URLSearchParams(location.search).get('lang');
    if (q) return applyLang(q, true);
    if (saved) return applyLang(saved);
    const nav = (navigator.languages || [navigator.language || '']).join(',').toLowerCase();
    applyLang(/(^|,)tr/.test(nav) ? 'tr' : 'en');
    // ülke bilgisi gelirse ona göre düzelt (Türkiye → Türkçe, diğerleri → İngilizce)
    fetch('/api/geo').then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.country) return;
      let s2 = null; try { s2 = localStorage.getItem('overhead-lang'); } catch (_) {}
      if (s2) return; // kullanıcı bu arada elle seçtiyse dokunma
      const want = j.country === 'TR' ? 'tr' : 'en';
      if (want !== lang) applyLang(want);
    }).catch(() => {});
  }

  // ------------------------------------------------------------------ simgeler (SF Symbols benzeri)
  const sv = (w, body, extra = '') => `<svg class="n-svg" width="${w}" height="${w}" viewBox="0 0 24 24" ${extra}>${body}</svg>`;
  const I = {
    house: (w, c = 'currentColor') => sv(w, `<path d="M3 11.2 12 3.5l9 7.7V20a1 1 0 0 1-1 1h-5.2v-6.2H9.2V21H4a1 1 0 0 1-1-1z" fill="${c}"/>`),
    folder: (w, c = 'currentColor') => sv(w, `<path d="M2.5 6A1.5 1.5 0 0 1 4 4.5h5.2l2 2.2H20A1.5 1.5 0 0 1 21.5 8.2V18.5A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5z" fill="${c}"/>`),
    tray: (w, c = 'currentColor') => sv(w, `<path d="M5.5 4h13l3 9v6a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 19v-6zm-.9 9h4.6l1.3 2.6h3l1.3-2.6h4.6L17.1 6H6.9z" fill="${c}" fill-rule="evenodd"/>`),
    trayDown: (w, c = 'currentColor') => sv(w, `<path d="M11 2h2v7.2l2.6-2.6 1.4 1.4-5 5-5-5 1.4-1.4L11 9.2zM2.5 14h6l1.3 2.4h4.4l1.3-2.4h6V19A1.5 1.5 0 0 1 20 20.5H4A1.5 1.5 0 0 1 2.5 19z" fill="${c}"/>`),
    bell: (w, c = 'currentColor') => sv(w, `<path d="M12 2.5a6 6 0 0 0-6 6V13l-2 3.2V17h16v-.8L18 13V8.5a6 6 0 0 0-6-6zM9.5 18.5a2.5 2.5 0 0 0 5 0z" fill="${c}"/>`),
    timer: (w, c = 'currentColor') => sv(w, `<circle cx="12" cy="13.5" r="7.5" fill="none" stroke="${c}" stroke-width="2.2"/><path d="M12 9.5v4.2l2.6 1.6M9.5 2.8h5" stroke="${c}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`),
    clip: (w, c = 'currentColor') => sv(w, `<path d="M9 2.5h6a1 1 0 0 1 1 1V5h2a1.5 1.5 0 0 1 1.5 1.5V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V6.5A1.5 1.5 0 0 1 6 5h2V3.5a1 1 0 0 1 1-1zm0 2v2h6v-2z" fill="${c}" fill-rule="evenodd"/>`),
    sparkles: (w, c = 'currentColor') => sv(w, `<path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9zM18 14l.9 2.1L21 17l-2.1.9L18 20l-.9-2.1L15 17l2.1-.9z" fill="${c}"/>`),
    arrowUp: (w, c = 'currentColor') => sv(w, `<path d="M12 19V5M6 11l6-6 6 6" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    checklist: (w, c = 'currentColor') => sv(w, `<path d="m3 6 1.6 1.6L8 4.2M3 13l1.6 1.6L8 11.2" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 6h10M11 13h10M5 19.5h16" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`),
    gear: (w, c = 'currentColor') => sv(w, `<path d="M10.3 2h3.4l.5 2.6 1.6.9 2.5-.9 1.7 2.9-2 1.8v1.8l2 1.8-1.7 2.9-2.5-.9-1.6.9-.5 2.6h-3.4l-.5-2.6-1.6-.9-2.5.9-1.7-2.9 2-1.8V9.3l-2-1.8 1.7-2.9 2.5.9 1.6-.9zM12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6z" fill="${c}" fill-rule="evenodd"/>`),
    battery: (w, lvl, c = 'currentColor') => `<svg class="n-svg" width="${w * 1.5}" height="${w}" viewBox="0 0 36 24"><rect x="1" y="5" width="29" height="14" rx="4" fill="none" stroke="${c}" stroke-opacity=".45" stroke-width="1.6"/><rect x="3.2" y="7.2" width="${(24.6 * lvl / 100).toFixed(1)}" height="9.6" rx="2.2" fill="${c}"/><path d="M32 10v4" stroke="${c}" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/></svg>`,
    bolt: (w, c = 'currentColor') => sv(w, `<path d="M13.5 1.5 4.5 13.5h6.3L9.5 22.5l9-12h-6.3z" fill="${c}"/>`),
    sparkle: (w, c = 'currentColor') => sv(w, `<path d="M12 1.5c.6 4.9 2.6 8.3 10 10.5-7.4 2.2-9.4 5.6-10 10.5-.6-4.9-2.6-8.3-10-10.5C9.4 9.8 11.4 6.4 12 1.5z" fill="${c}"/>`),
    check: (w, c = 'currentColor') => sv(w, `<circle cx="12" cy="12" r="10" fill="${c}"/><path d="m7.5 12.3 3 3 6-6.3" stroke="#000" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    circle: (w, c = 'currentColor') => sv(w, `<circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/>`),
    note: (w, c = 'currentColor') => sv(w, `<path d="M9 17.5a2.8 2.8 0 1 1-2-2.7V5.5l11-2.2v11.2a2.8 2.8 0 1 1-2-2.7V6.6L9 8z" fill="${c}"/>`),
    play: (w, c = '#000') => sv(w, `<path d="M7 3.8v16.4L20.5 12z" fill="${c}"/>`),
    pause: (w, c = '#000') => sv(w, `<rect x="5.5" y="3.5" width="4.6" height="17" rx="1.3" fill="${c}"/><rect x="13.9" y="3.5" width="4.6" height="17" rx="1.3" fill="${c}"/>`),
    fwd: (w, c = 'currentColor') => sv(w, `<path d="M2 5v14l10-7zM12 5v14l10-7z" fill="${c}"/>`),
    back: (w, c = 'currentColor') => sv(w, `<path d="M22 5v14l-10-7zM12 5v14L2 12z" fill="${c}"/>`),
    brain: (w, c = 'currentColor') => sv(w, `<path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2.5 4.8A3 3 0 0 0 5 16a3 3 0 0 0 4 4h2V3.4A3 3 0 0 0 9 3zm6 0a3 3 0 0 1 3 3 3 3 0 0 1 2.5 4.8A3 3 0 0 1 19 16a3 3 0 0 1-4 4h-2V3.4A3 3 0 0 1 15 3z" fill="${c}"/>`),
    flame: (w, c = 'currentColor') => sv(w, `<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="${c}"/>`),
    cup: (w, c = 'currentColor') => sv(w, `<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zm13 1.5h1.5a2.5 2.5 0 0 1 0 5H17M3 21h16" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round"/>`),
    stop: (w, c = 'currentColor') => sv(w, `<rect x="5" y="5" width="14" height="14" rx="2.5" fill="${c}"/>`),
    x: (w, c = 'currentColor') => sv(w, `<path d="M6 6l12 12M18 6 6 18" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>`),
    xcirc: (w, c = 'currentColor') => sv(w, `<circle cx="12" cy="12" r="10" fill="${c}"/><path d="m8.5 8.5 7 7m0-7-7 7" stroke="#000" stroke-width="2.2" stroke-linecap="round"/>`),
    trash: (w, c = 'currentColor') => sv(w, `<path d="M4 6.5h16M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14" stroke="${c}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    plus: (w, c = 'currentColor') => sv(w, `<path d="M12 4v16M4 12h16" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`),
    copy: (w, c = 'currentColor') => sv(w, `<rect x="8" y="8" width="12" height="13" rx="2" fill="none" stroke="${c}" stroke-width="2"/><path d="M16 5.5V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h.5" stroke="${c}" stroke-width="2" fill="none"/>`),
    boltCircle: (w, c = 'currentColor') => sv(w, `<circle cx="12" cy="12" r="10" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M13 5.5 7.5 13h4l-1 5.5 5.5-7.5h-4z" fill="${c}"/>`),
    doc: (w, ext, c) => `<svg class="n-svg" width="${w}" height="${w}" viewBox="0 0 44 44"><path d="M10 3h17l9 9v27a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#f2f2f4"/><path d="M27 3v7a2 2 0 0 0 2 2h7" fill="#d4d4d8"/><rect x="8" y="27" width="28" height="9" rx="1.5" fill="${c}"/><text x="22" y="34" text-anchor="middle" font-family="-apple-system,Helvetica,sans-serif" font-size="7" font-weight="700" fill="#fff">${ext}</text></svg>`
  };
  const ICONS = { bell: I.bell, sparkle: I.sparkle, check: I.check, bolt: I.bolt, timer: I.timer, note: I.note, tray: I.tray, hand: I.bell };
  const ringSvg = (size, f, c, w, track = .2) => {
    const r = (size - w) / 2, L = 2 * Math.PI * r;
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${c}" stroke-opacity="${track}" stroke-width="${w}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${(L * (1 - Math.max(0, Math.min(1, f)))).toFixed(2)}"/></svg>`;
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  const pct = p => lang === 'tr' ? '%' + Math.round(p * 100) : Math.round(p * 100) + '%';
  const tm = t => new Date(t).toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
  const EXT = { pdf: '#e5483b', png: '#2f8f6d', jpg: '#2f8f6d', jpeg: '#2f8f6d', heic: '#2f8f6d', webp: '#2f8f6d', gif: '#2f8f6d', mov: '#7d4cdb', mp4: '#7d4cdb', mp3: '#e0457b', wav: '#e0457b', zip: '#8a8a8e', dmg: '#8a8a8e', fig: '#a259ff', sketch: '#f7b500', doc: '#2b6cd4', docx: '#2b6cd4', pages: '#f08c00', key: '#2b6cd4', xls: '#1f8f4e', xlsx: '#1f8f4e', numbers: '#1f8f4e', txt: '#6e6e73', md: '#6e6e73', swift: '#f05138', js: '#d4b106', ts: '#3178c6', py: '#3572a5', html: '#e34c26', css: '#563d7c' };
  const fileIcon = (name, w) => { const e = (name.split('.').pop() || '').toLowerCase(); const ext = name.includes('.') ? e.slice(0, 4).toUpperCase() : 'DOSYA'; return I.doc(w, ext, EXT[e] || '#6e6e73'); };

  // ------------------------------------------------------------------ durum
  let N = { w: 202, h: 33 }, island = false;
  const TRACKS = [
    { t: 'Late Night Drive', a: 'Analog Rooms', c1: '#c46a3d', c2: '#5a2a1a', len: 214 },
    { t: 'Paper Planes at Noon', a: 'Mira Holt', c1: '#3d6ec4', c2: '#1a2a5a', len: 187 },
    { t: 'Soft Static', a: 'Lumen Fold', c1: '#4f9a6b', c2: '#183a28', len: 242 },
    { t: 'Coastline', a: 'The Quiet Hours', c1: '#b0457f', c2: '#3a1430', len: 199 }
  ];
  const S = {
    chat: [], aiBusy: false,
    open: false, tab: 'home', track: 1, playing: true, pos: 48,
    battery: 83, plugged: false, battFlashUntil: 0,
    acts: [],      // {id,title,detail,icon,tint,style:'agent'|'ring'|'timer',started,progress,end,total}
    history: [], queue: [], banner: null,
    shelf: [], clips: [], copied: null,
    focusDone: 0, unread: 0, dragOver: false
  };
  let notes = [], notesTouched = false;
  const notch = $('#notch'), nb = $('#nb'), screen = $('#screen');
  const artBg = tr => `linear-gradient(135deg, ${tr.c1}, ${tr.c2})`;
  const TABS = [['home', I.house], ['ai', I.sparkles], ['shelf', I.folder], ['activity', I.bell], ['focus', I.timer], ['clipboard', I.clip], ['notes', I.checklist]];

  // panel ekranla birlikte ölçeklenir: ekran genişliği = 1512 pt
  // Ölçek: MacBook ekranı 1512 pt, harici ekran (XDR) demoda okunsun diye 1100 pt genişlikte kabul edilir
  const xscreen = $('#xscreen');
  const setK = () => { const host = island ? xscreen : screen; if (host.clientWidth) notch.style.setProperty('--k', host.clientWidth / (island ? 1100 : 1512)); };
  const ro = new ResizeObserver(setK); ro.observe(screen); ro.observe(xscreen);

  nb.innerHTML = ['music', 'act', 'batt', 'banner', 'open'].map(l => `<div class="ly" data-l="${l}"></div>`).join('');
  const L = l => nb.querySelector(`[data-l="${l}"]`);

  // ------------------------------------------------------------------ boyut (uygulamadaki bodySize)
  const battFlash = () => Date.now() < S.battFlashUntil;
  function mode() {
    if (S.open) return 'open';
    if (S.banner) return 'banner';
    if (battFlash()) return 'batt';
    if (S.acts.length) return 'act';
    if (S.playing) return 'music';
    return 'idle';
  }
  function size(m) {
    switch (m) {
      case 'open': return [700, N.h + 215];
      case 'banner': return [Math.max(N.w + 230, 410), N.h + 64];
      case 'batt': return [N.w + 132, N.h];
      case 'act': return [N.w + 140, N.h];
      case 'music': return [N.w + 84, N.h];
      default: return [N.w, N.h];
    }
  }

  // ------------------------------------------------------------------ çizim
  let lastMode = '', lastKey = '';
  function render() {
    const m = mode(), [w, h] = size(m), t = island ? 0 : m === 'open' ? 14 : 6;
    if (m !== lastMode) {
      notch.style.width = (w + 2 * t) + 'px'; notch.style.height = h + 'px';
      notch.style.setProperty('--t', t + 'px');
      // adada kapalıyken tam kapsül, afişte 24, açıkken 28
      notch.style.setProperty('--b', (m === 'open' ? 28 : m === 'banner' ? 24 : island ? h / 2 : 12) + 'px');
      notch.classList.toggle('shadow', island || m === 'open' || m === 'banner');
      nb.querySelectorAll('.ly').forEach(x => x.classList.toggle('on', x.dataset.l === m));
      lastMode = m; lastKey = '';
    }
    if (m === 'music') drawMusic();
    else if (m === 'act') drawAct();
    else if (m === 'batt') drawBatt();
    else if (m === 'open') drawOpen();
    drawBars();
  }

  const barsHTML = c => `<div class="bars" style="color:${c}"><i></i><i></i><i></i><i></i></div>`;
  function drawBars() {
    const tt = performance.now() / 1000;
    nb.querySelectorAll('.ly.on .bars').forEach(b => b.querySelectorAll('i').forEach((i, k) => {
      const v = S.playing ? (Math.sin(tt * (4 + k * 1.3) + k * 1.7) + 1) / 2 : .1;
      i.style.height = (3 + 11 * v) + 'px';
    }));
  }

  function drawMusic() {
    const tr = TRACKS[S.track], key = 'm' + S.track;
    if (key === lastKey) return; lastKey = key;
    L('music').innerHTML = `<div class="side music"><div class="art" style="width:22px;height:22px;background:${artBg(tr)}">${I.note(9, 'rgba(255,255,255,.85)')}</div>${barsHTML('rgba(255,255,255,.8)')}</div>`;
  }

  // ActivityIcon: halka (ilerleme ya da kalan süre) + simge; ajan stilinde dönüp nabız atar
  function actIcon(a, s) {
    const f = frac(a), spin = a.style === 'agent';
    const ic = ICONS[a.icon] || I.bell;
    const inner = ic(Math.round(s * (f != null ? .42 : .72)), a.tint);
    const anim = spin ? `style="animation:spin 4s linear infinite"` : '';
    return `<div style="position:relative;width:${s}px;height:${s}px;display:grid;place-items:center">${f != null ? ringSvg(s, f, a.tint, Math.max(2, s * .11), .22).replace('class="ring"', 'class="ring" style="position:absolute;inset:0;transform:rotate(-90deg)"') : ''}<span ${anim} style="display:grid">${inner}</span></div>`;
  }
  const frac = a => a.end ? Math.max(0, (a.end - Date.now()) / 1000 / a.total) : a.progress != null ? a.progress : null;
  const trail = a => a.end ? fmt((a.end - Date.now()) / 1000) : a.progress != null ? pct(a.progress) : fmt((Date.now() - a.started) / 1000);

  function drawAct() {
    const a = S.acts[0], key = 'a' + a.id + trail(a) + (frac(a) || 0).toFixed(2);
    if (key === lastKey) return; lastKey = key;
    L('act').innerHTML = `<div class="side act">${actIcon(a, 20)}<span class="tx" style="color:${a.tint}">${trail(a)}</span></div>`;
  }
  function drawBatt() {
    const key = 'b' + S.battery; if (key === lastKey) return; lastKey = key;
    L('batt').innerHTML = `<div class="side batt">${I.bolt(13, '#30d158')}<span class="tx">${pct(S.battery / 100)} ${I.battery(13, S.battery, '#30d158')}</span></div>`;
  }

  function drawBanner() {
    const b = S.banner, d = D();
    const ic = ICONS[b.icon] || I.bell;
    L('banner').innerHTML = `
      <div class="bn-top">${ic(12, b.tint)}<span>${b.music ? d.nowPlaying : d.now}</span></div>
      <div class="bn-row">
        ${b.art ? `<div class="bn-art" style="background:${b.art}">${I.note(16, 'rgba(255,255,255,.85)')}</div>` : `<div class="bn-ic" style="background:${b.tint}38">${ic(16, b.tint)}</div>`}
        <div class="bn-tx"><b>${esc(b.title)}</b>${b.body ? `<small>${esc(b.body)}</small>` : ''}</div>
        ${b.music ? barsHTML(b.tint) : ''}
      </div>
      <div class="bn-line"><i id="bnLine"></i></div>`;
    const line = $('#bnLine');
    requestAnimationFrame(() => requestAnimationFrame(() => { line.style.transition = `width ${b.dur}ms linear`; line.style.width = '0%'; }));
  }

  // ------------------------------------------------------------------ açık panel
  function drawOpen() {
    const d = D(), body = L('open');
    const key = ['o', lang, S.tab, S.track, S.playing, S.acts.map(a => a.id).join(), S.history.length, S.shelf.length, S.dragOver, S.clips.length, S.chat.length, S.aiBusy, S.copied, notes.length, notes.filter(n => n.done).length, S.focusDone, S.unread, S.plugged, !!S.acts.find(a => a.id === 'odak')].join('|');
    if (key !== lastKey) {
      lastKey = key;
      const focused = document.activeElement && document.activeElement.id === 'noteIn';
      body.innerHTML = `<div class="open">
        <div class="hdr"><div class="l" id="oDate"></div><div class="gap" style="width:${island ? 16 : N.w}px"></div>
          <div class="r"><span class="bt"><span id="oBatt"></span><span id="oBattI"></span></span><span style="color:#8e8e93;display:grid">${I.gear(13)}</span></div></div>
        <div class="content">${tabHTML(d)}</div>
        <div class="tabbar">${TABS.map(([id, ic]) => {
          const on = S.tab === id;
          const dot = id === 'activity' && !on ? (S.unread ? '#ff453a' : S.acts[0] ? S.acts[0].tint : '') : '';
          return `<button class="tb ${on ? 'on' : ''}" data-tab="${id}">${ic(11)}${on ? `<span>${d.tabs[id]}</span>` : ''}${dot ? `<span class="dot" style="background:${dot}"></span>` : ''}</button>`;
        }).join('')}</div></div>`;
      bindOpen();
      if (focused) { const ni = $('#noteIn'); ni && ni.focus(); }
    }
    // her karede değişen değerler
    const n = new Date();
    const dt = $('#oDate'); if (dt) dt.textContent = n.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
    const ob = $('#oBatt'); if (ob) ob.textContent = pct(S.battery / 100);
    const obi = $('#oBattI'); if (obi) obi.innerHTML = I.battery(14, S.battery, S.plugged ? '#30d158' : S.battery <= 20 ? '#ff453a' : '#fff');
    if (S.tab === 'home') {
      const tr = TRACKS[S.track];
      const p = $('#pProg'); if (p) p.style.width = (S.pos / tr.len * 100) + '%';
      const c = $('#pCur'); if (c) c.textContent = fmt(S.pos);
      const r = $('#pRem'); if (r) r.textContent = '-' + fmt(tr.len - S.pos);
      const ck = $('#cClock'); if (ck) ck.textContent = tm(n);
      const st = $('#stat'); if (st) st.innerHTML = statusHTML(d);
    }
    if (S.tab === 'activity') S.acts.forEach(a => {
      const tEl = body.querySelector(`[data-tr="${a.id}"]`); if (tEl) tEl.textContent = trail(a);
      const iEl = body.querySelector(`[data-ai="${a.id}"]`); if (iEl && a.style !== 'agent') iEl.innerHTML = actIcon(a, 28);
    });
    if (S.tab === 'focus') { const f = $('#fr'); if (f) f.innerHTML = focusRing(d); }
  }

  function statusHTML(d) {
    const f = S.acts.find(a => a.id === 'odak');
    const bt = S.plugged ? '#30d158' : S.battery <= 20 ? '#ff453a' : '#fff';
    const mr = (fr, c, ic, lb, attr = '') => `<button class="mr" ${attr}><span class="rg">${ringSvg(32, fr, c, 3.5)}${ic}</span><span>${lb}</span></button>`;
    return mr(S.battery / 100, bt, (S.plugged ? I.bolt : I.bolt)(11, bt), pct(S.battery / 100)) +
      mr(f ? frac(f) : 0, '#fff', I.brain(11, '#fff'), f ? trail(f) : d.focus, 'data-go="focus"') +
      mr(S.acts.length ? 1 : 0, '#fff', I.bolt(11, '#fff'), `${S.acts.length} ${d.live}`, 'data-go="activity"');
  }
  function focusRing(d) {
    const f = S.acts.find(a => a.id === 'odak');
    return `${ringSvg(120, f ? frac(f) : 1, '#fff', 8, .18)}<div><b>${f ? trail(f) : '25:00'}</b><small>${f ? esc(f.title) : d.ready}</small></div>`;
  }

  function tabHTML(d) {
    const tr = TRACKS[S.track];
    switch (S.tab) {
      case 'home': return `<div class="home">
        <div class="card player">
          <div class="cov ${S.playing ? '' : 'paused'}" style="background:${artBg(tr)}">${I.note(35, 'rgba(255,255,255,.85)')}</div>
          <div class="meta">
            <div class="t">${esc(tr.t)}</div><div class="a">${esc(tr.a)}</div>
            <div class="scrub" id="scrub"><div><i id="pProg"></i></div></div>
            <div class="times"><span id="pCur"></span><span id="pRem"></span></div>
            <div class="ctrls">
              <button class="c" data-m="prev">${I.back(13)}</button>
              <button class="pp" data-m="toggle">${S.playing ? I.pause(14) : I.play(14)}</button>
              <button class="c" data-m="next">${I.fwd(13)}</button>
              <span class="sp"></span>${barsHTML('rgba(255,255,255,.6)')}
            </div>
          </div>
        </div>
        <div class="rcol">
          <div class="card clock"><b id="cClock"></b><small>${greet(d)}</small></div>
          <div class="card status" id="stat">${statusHTML(d)}</div>
        </div></div>`;
      case 'shelf': return `<div class="shelf ${S.dragOver ? 'tg' : ''}" id="shelf">
          <svg class="dash"><rect x=".75" y=".75" width="calc(100% - 1.5px)" height="calc(100% - 1.5px)" rx="16" fill="none" stroke="rgba(255,255,255,${S.dragOver ? .5 : .18})" stroke-width="1.5" stroke-dasharray="6 5"/></svg>
          ${S.shelf.length ? `<div class="items">${S.shelf.map((f, i) => `<div class="sitem" title="${esc(f.name)}">${fileIcon(f.name, 44)}<span>${esc(f.name)}</span></div>`).join('')}</div>
            <button class="xbtn" data-clear="shelf">${I.xcirc(14, '#8e8e93')}</button>`
          : `<div class="center">${I.trayDown(26)}<b>${d.shelfEmpty}</b><small>${d.shelfSub}</small></div>`}
        </div>`;
      case 'activity':
        if (!S.acts.length && !S.history.length) return `<div class="center">${I.boltCircle(26, '#8e8e93')}<b>${d.noAct}</b><code>${d.noActCode}</code>
          <div class="pills" style="margin-top:2px"><button class="pill" data-do="demo">${I.play(12, '#fff')}${d.demo}</button><button class="pill" data-do="test">${I.bell(12)}${d.test}</button></div></div>`;
        return `<div class="scroll">
          ${S.acts.length ? `<div class="sec">${d.live2}</div>` + S.acts.map(a => `<div class="row"><div class="ic" data-ai="${a.id}">${actIcon(a, 28)}</div><div class="tx"><b>${esc(a.title)}</b>${a.detail ? `<small>${esc(a.detail)}</small>` : ''}</div><span class="tr" data-tr="${a.id}" style="color:${a.tint}">${trail(a)}</span><button class="x" data-rm="${a.id}">${I.x(9)}</button></div>`).join('') : ''}
          ${S.history.length ? `<div class="sec" style="${S.acts.length ? 'margin-top:4px' : ''}">${d.notifs}<button data-clear="history">${d.clear}</button></div>` + S.history.map(n => `<div class="row"><div class="ic circ" style="background:${n.tint}33">${(ICONS[n.icon] || I.bell)(12, n.tint)}</div><div class="tx"><b>${esc(n.title)}</b>${n.body ? `<small>${esc(n.body)}</small>` : ''}</div><span class="tm">${tm(n.at)}</span></div>`).join('') : ''}
        </div>`;
      case 'focus': {
        const f = S.acts.find(a => a.id === 'odak');
        return `<div class="focus"><div class="fring" id="fr">${focusRing(d)}</div>
          <div class="fcol">
            <div class="pills"><button class="pill" data-f="25">${I.brain(12)}${d.f25}</button><button class="pill" data-f="50">${I.flame(12)}${d.f50}</button></div>
            <div class="pills"><button class="pill" data-f="5">${I.cup(12)}${d.f5}</button>${f ? `<button class="pill" data-f="stop">${I.stop(12)}${d.stop}</button>` : ''}</div>
            <p>${S.focusDone ? d.fDone.replace('{n}', S.focusDone) : d.fNone}</p><p class="s">${d.fHint}</p>
          </div></div>`;
      }
      case 'clipboard':
        if (!S.clips.length) return `<div class="center">${I.clip(24, '#8e8e93')}<b>${d.clipEmpty}</b><small>${d.clipSub}</small></div>`;
        return `<div class="scroll" style="gap:4px">${S.clips.map((c, i) => `<button class="clip" data-clip="${i}"><span style="width:16px;display:grid;place-items:center">${S.copied === i ? I.check(11, '#30d158') : I.copy(11, '#8e8e93')}</span><span class="ct">${esc(c.text.replace(/\s+/g, ' ').trim())}</span><span class="tm">${tm(c.at)}</span></button>`).join('')}</div>
          <button class="clear" data-clear="clips">${d.clear}</button>`;
      case 'ai': return `<div class="ai">
          <div class="ai-hdr">${I.sparkles(10, '#ff9f0a')}<b>Claude</b><span>claude-opus-5-5</span></div>
          ${S.chat.length ? `<div class="scroll ai-log" id="aiLog">${S.chat.map((c, i) => c.role === 'user'
            ? `<div class="ai-u">${esc(c.t)}</div>`
            : `<div class="ai-a">${I.sparkles(10, '#ff9f0a')}<span ${i === S.chat.length - 1 ? 'id="aiLast"' : ''}>${esc(c.t) || '<i class="dots"><i></i><i></i><i></i></i>'}</span></div>`).join('')}</div>`
            : `<div class="center"><b>${d.aiEmpty}</b><small>${d.aiSub}</small></div>`}
          <form class="ai-in" id="aiForm"><input id="aiIn" maxlength="200" autocomplete="off" placeholder="${d.aiPh}"><button>${I.arrowUp(11, '#000')}</button></form>
        </div>`;
      case 'notes': return `<div class="notes">
          <form class="nin" id="noteForm">${I.plus(13)}<input id="noteIn" maxlength="80" autocomplete="off" placeholder="${d.notePh}"></form>
          ${notes.length ? `<div class="scroll">${notes.map((n, i) => `<div class="note ${n.done ? 'done' : ''}"><button data-note="${i}">${n.done ? I.check(14, '#30d158') : I.circle(14, '#8e8e93')}</button><span class="nt">${esc(n.t)}</span><button class="del" data-del="${i}">${I.trash(11)}</button></div>`).join('')}</div>`
          : `<div class="center"><small style="font-size:12px">${d.noNotes}</small></div>`}
        </div>`;
    }
    return '';
  }
  function greet(d) { const h = new Date().getHours(); return h >= 5 && h < 12 ? d.g[0] : h < 18 && h >= 12 ? d.g[1] : h >= 18 && h < 23 ? d.g[2] : d.g[3]; }

  function bindOpen() {
    const body = L('open');
    body.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { S.tab = b.dataset.tab; if (S.tab === 'activity') S.unread = 0; render(); });
    body.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { if (b.dataset.go === 'focus' && !S.acts.find(a => a.id === 'odak')) startFocus(25); S.tab = b.dataset.go; S.unread = 0; render(); });
    body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => media(b.dataset.m));
    const sc = $('#scrub'); if (sc) sc.onclick = e => { const r = sc.getBoundingClientRect(); S.pos = (e.clientX - r.left) / r.width * TRACKS[S.track].len; };
    body.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { S.acts = S.acts.filter(a => a.id !== b.dataset.rm); render(); });
    body.querySelectorAll('[data-clear]').forEach(b => b.onclick = () => { S[b.dataset.clear] = []; render(); });
    body.querySelectorAll('[data-do]').forEach(b => b.onclick = () => b.dataset.do === 'demo' ? startDownload() : post({ title: D().testT, body: D().testB, icon: 'bell', tint: '#0a84ff' }));
    body.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const v = b.dataset.f; if (v === 'stop') { S.acts = S.acts.filter(a => a.id !== 'odak'); render(); } else startFocus(+v, v === '5'); });
    body.querySelectorAll('[data-clip]').forEach(b => b.onclick = () => {
      const i = +b.dataset.clip; try { navigator.clipboard.writeText(S.clips[i].text); } catch (_) {}
      S.copied = i; render(); setTimeout(() => { if (S.copied === i) { S.copied = null; render(); } }, 1200);
    });
    const af = $('#aiForm');
    if (af) {
      const log = $('#aiLog'); if (log) log.scrollTop = log.scrollHeight;
      af.onsubmit = e => {
        e.preventDefault(); const v = $('#aiIn').value.trim(); if (!v || S.aiBusy) return;
        S.chat.push({ role: 'user', t: v }, { role: 'assistant', t: '' }); S.aiBusy = true; render();
        const full = D().aiReply, last = S.chat[S.chat.length - 1]; let i = 0;
        setTimeout(function type() {
          i = Math.min(full.length, i + 3); last.t = full.slice(0, i);
          const el = $('#aiLast'); if (el) el.textContent = last.t;
          const lg = $('#aiLog'); if (lg) lg.scrollTop = lg.scrollHeight;
          if (i < full.length) setTimeout(type, 18); else { S.aiBusy = false; render(); const ai = $('#aiIn'); ai && ai.focus(); }
        }, 650);
      };
    }
    const nf = $('#noteForm');
    if (nf) nf.onsubmit = e => { e.preventDefault(); const v = $('#noteIn').value.trim(); if (!v) return; notesTouched = true; notes.unshift({ t: v, done: false }); render(); const ni = $('#noteIn'); ni && ni.focus(); };
    body.querySelectorAll('[data-note]').forEach(b => b.onclick = () => { notesTouched = true; notes[+b.dataset.note].done = !notes[+b.dataset.note].done; render(); });
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { notesTouched = true; notes.splice(+b.dataset.del, 1); render(); });
  }

  // ------------------------------------------------------------------ eylemler
  function post(n) {
    n.at = Date.now(); n.dur = n.dur || 4000;
    if (n.record !== false) { S.history.unshift(n); S.history = S.history.slice(0, 20); if (!(S.open && S.tab === 'activity')) S.unread++; }
    S.queue.push(n); if (!S.banner) showNext(); render();
  }
  let bannerT = 0;
  function showNext() {
    clearTimeout(bannerT);
    S.banner = S.queue.shift() || null;
    if (S.banner) { if (!S.open) drawBanner(); bannerT = setTimeout(() => { S.banner = null; showNext(); render(); }, S.banner.dur); }
  }
  function media(cmd) {
    if (cmd === 'toggle') S.playing = !S.playing;
    if (cmd === 'next' || cmd === 'prev') {
      if (cmd === 'prev' && S.pos > 3) S.pos = 0;
      else { S.track = (S.track + (cmd === 'next' ? 1 : TRACKS.length - 1)) % TRACKS.length; S.pos = 0; S.playing = true; trackBanner(); }
    }
    render();
  }
  function trackBanner() { const tr = TRACKS[S.track]; post({ title: tr.t, body: tr.a, icon: 'note', tint: tr.c1, art: artBg(tr), music: true, record: false, dur: 3000 }); }

  function upsert(a) { S.acts = [a, ...S.acts.filter(x => x.id !== a.id)]; render(); }
  function end(id, n) { S.acts = S.acts.filter(a => a.id !== id); if (n) post(n); else render(); }

  function startClaude() {
    const d = D();
    upsert({ id: 'claude', title: d.claudeT, detail: d.claudeW, icon: 'sparkle', tint: '#d97757', style: 'agent', started: Date.now() });
    clearTimeout(startClaude.t);
    startClaude.t = setTimeout(() => end('claude', { title: d.claudeDone, body: d.claudeDoneB, icon: 'check', tint: '#30d158' }), 9000);
  }
  function startBuild() {
    const d = D(), a = { id: 'derleme', title: d.buildT, detail: d.buildW, icon: 'bolt', tint: '#ff9f0a', style: 'ring', started: Date.now(), progress: 0 };
    upsert(a); clearInterval(startBuild.iv);
    startBuild.iv = setInterval(() => {
      a.progress = Math.min(1, a.progress + .02 + Math.random() * .03);
      if (a.progress >= 1) { clearInterval(startBuild.iv); setTimeout(() => end('derleme', { title: d.buildDone, body: d.buildDoneB, icon: 'check', tint: '#30d158' }), 400); }
    }, 180);
  }
  function startDownload() {
    const d = D(), a = { id: 'demo', title: d.dlT, detail: 'overhead-demo.zip', icon: 'bolt', tint: '#0a84ff', style: 'ring', started: Date.now(), progress: 0 };
    upsert(a); clearInterval(startDownload.iv);
    startDownload.iv = setInterval(() => {
      a.progress = Math.min(1, a.progress + .04);
      if (a.progress >= 1) { clearInterval(startDownload.iv); end('demo', { title: d.dlDone, body: d.dlDoneB, icon: 'check', tint: '#30d158' }); }
    }, 250);
  }
  function startFocus(min, isBreak) {
    const d = D();
    upsert({ id: 'odak', title: isBreak ? d.brk : d.focus, detail: '', icon: 'timer', tint: '#fff', style: 'timer', started: Date.now(), end: Date.now() + min * 60000, total: min * 60 });
  }
  function plug() {
    S.plugged = !S.plugged;
    if (S.plugged) { S.battFlashUntil = Date.now() + 2500; setTimeout(render, 2550); }
    render();
  }

  // ------------------------------------------------------------------ fare, dokunma, sürükle-bırak
  let closeT = 0;
  const openNotch = () => { clearTimeout(closeT); if (S.open) return; S.open = true; hideCoach(); if (S.tab === 'activity') S.unread = 0; render(); };
  const closeNotch = (ms = 150) => { clearTimeout(closeT); closeT = setTimeout(() => { if (document.activeElement && document.activeElement.id === 'noteIn' && notch.matches(':hover')) return; S.open = false; S.dragOver = false; render(); if (S.banner) drawBanner(); }, ms); };
  notch.addEventListener('mouseenter', openNotch);
  notch.addEventListener('mouseleave', () => closeNotch());
  notch.addEventListener('click', () => { if (!S.open) openNotch(); });
  document.addEventListener('touchstart', e => { if (S.open && !notch.contains(e.target)) closeNotch(0); }, { passive: true });

  // ziyaretçinin kendi bilgisayarından dosya: tarayıcı sadece adını görür, dosya hiçbir yere yüklenmez
  const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  addEventListener('dragover', e => { if (hasFiles(e)) e.preventDefault(); });
  addEventListener('drop', e => { if (hasFiles(e)) e.preventDefault(); });
  notch.addEventListener('dragenter', e => { if (!hasFiles(e)) return; e.preventDefault(); clearTimeout(closeT); S.open = true; S.tab = 'shelf'; S.dragOver = true; hideCoach(); render(); });
  notch.addEventListener('dragover', e => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; clearTimeout(closeT); });
  notch.addEventListener('dragleave', e => { if (!notch.contains(e.relatedTarget)) closeNotch(300); });
  notch.addEventListener('drop', e => {
    e.preventDefault();
    [...(e.dataTransfer.files || [])].forEach(f => { if (!S.shelf.some(s => s.name === f.name)) S.shelf.push({ name: f.name }); });
    S.dragOver = false; S.tab = 'shelf'; render();
  });

  // Pano: bu sayfada kopyaladığın metin, uygulamadaki gibi listeye düşer
  document.addEventListener('copy', () => {
    const t = String(getSelection() || '').trim();
    if (!t || (S.clips[0] && S.clips[0].text === t)) return;
    S.clips.unshift({ text: t, at: Date.now() }); S.clips = S.clips.slice(0, 30); render();
  });

  let coachHidden = false;
  function hideCoach() { if (coachHidden) return; coachHidden = true; const c = $('#coach'); if (c) { c.style.opacity = 0; setTimeout(() => c.remove(), 400); } }

  // ------------------------------------------------------------------ oyun alanı
  function showNotch() {
    const r = notch.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight) scrollTo({ top: scrollY + $('.mbp').getBoundingClientRect().top - 90, behavior: 'smooth' });
  }
  $$('.chip').forEach(c => c.addEventListener('click', () => {
    hideCoach(); showNotch();
    ({ claude: startClaude, build: startBuild, track: () => media('next'), plug, focus: () => startFocus(25) })[c.dataset.act]();
  }));
  const compose = $('#composeIn');
  function updateUrlPreview() {
    const v = compose.value.trim() || (lang === 'tr' ? 'Merhaba' : 'Hello');
    const act = lang === 'tr' ? 'bildir' : 'notify', k = lang === 'tr' ? 'baslik' : 'title';
    $('#urlPreview').innerHTML = `open -g "<b>overhead://${act}?${k}=${esc(encodeURIComponent(v))}</b>"`;
  }
  compose.addEventListener('input', updateUrlPreview);
  $('#composer').addEventListener('submit', e => {
    e.preventDefault();
    const v = compose.value.trim() || (lang === 'tr' ? 'Merhaba' : 'Hello');
    hideCoach(); showNotch();
    post({ title: v, body: D().you, icon: 'bell', tint: '#0a84ff' });
    compose.value = ''; updateUrlPreview();
  });

  // ------------------------------------------------------------------ kod örnekleri
  let codeTab = 'shell';
  function renderCode() {
    $('#codeBox').innerHTML = CODE[codeTab][lang];
    $$('#codeTabs button').forEach(b => b.classList.toggle('on', b.dataset.code === codeTab));
  }
  $('#codeTabs').addEventListener('click', e => { const b = e.target.closest('[data-code]'); if (b) { codeTab = b.dataset.code; renderCode(); } });
  $('#runCode').addEventListener('click', () => {
    showNotch();
    setTimeout(() => {
      if (codeTab === 'shell') { post({ title: lang === 'tr' ? 'Yayında' : 'Deploy', body: lang === 'tr' ? 'Site güncellendi' : 'Production is live', icon: 'check', tint: '#30d158' }); startBuild(); }
      else if (codeTab === 'claude') startClaude();
      else startDownload();
    }, 500);
  });

  // ------------------------------------------------------------------ cihaz: MacBook (çentik) / harici ekran (ada)
  function setDevice(dev) {
    island = dev === 'xdr';
    N = island ? { w: 150, h: 30 } : { w: 202, h: 33 };
    $('.mbp').hidden = island; $('.xdr').hidden = !island;
    const host = island ? xscreen : screen;
    host.appendChild(notch); const c = $('#coach'); if (c) host.appendChild(c);
    notch.classList.toggle('island', island);
    $$('.devsw button').forEach(b => b.classList.toggle('on', b.dataset.dev === dev));
    $('.devhint').dataset.i18n = island ? 'dev.hintXdr' : 'dev.hintMbp';
    $('.devhint').innerHTML = T[lang][$('.devhint').dataset.i18n];
    lastMode = ''; lastKey = ''; setK(); render();
  }
  $$('.devsw button').forEach(b => b.addEventListener('click', () => { touched = true; setDevice(b.dataset.dev); }));

  // ------------------------------------------------------------------ tema
  function applyTheme(t, save) {
    document.documentElement.dataset.theme = t;
    $('#themeColor').setAttribute('content', t === 'dark' ? '#0e0e0f' : '#f5f4f1');
    if (save) try { localStorage.setItem('overhead-theme', t); } catch (_) {}
  }
  applyTheme(document.documentElement.dataset.theme || 'light');
  $('#themeBtn').addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { let s = null; try { s = localStorage.getItem('overhead-theme'); } catch (_) {} if (!s) applyTheme(e.matches ? 'dark' : 'light'); });

  // ------------------------------------------------------------------ dil düğmeleri
  $$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang, true)));
  $$('[data-lang-link]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); applyLang(a.dataset.langLink, true); scrollTo({ top: 0, behavior: 'smooth' }); }));
  function renderClock() {}

  // ------------------------------------------------------------------ döngü
  let last = performance.now(), slow = 0;
  function loop(now) {
    const dt = Math.min(.25, (now - last) / 1000); last = now;
    if (S.playing) { S.pos += dt; if (S.pos >= TRACKS[S.track].len) { S.track = (S.track + 1) % TRACKS.length; S.pos = 0; if (!S.open) trackBanner(); } }
    const f = S.acts.find(a => a.id === 'odak');
    if (f && Date.now() >= f.end) { S.focusDone += f.title === D().focus ? 1 : 0; end('odak', { title: D().focusEnd, body: D().focusEndB, icon: 'check', tint: '#30d158' }); }
    slow += dt;
    if (slow > 1) { slow = 0; if (S.plugged && S.battery < 100) S.battery++; }
    render();
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ otomatik tanıtım
  let touched = false;
  ['pointerdown', 'keydown', 'dragstart'].forEach(ev => addEventListener(ev, () => { touched = true; }, { once: true }));
  notch.addEventListener('mouseenter', () => { touched = true; });
  [[2500, () => media('next')], [6500, () => startClaude()], [19000, () => startBuild()]]
    .forEach(([t, fn]) => setTimeout(() => { if (!touched) fn(); }, t));

  addEventListener('scroll', () => $('#top').classList.toggle('scrolled', scrollY > 8), { passive: true });

  initialLang();
  requestAnimationFrame(loop);
})();
