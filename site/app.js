/* Overhead site: dil seçimi + etkileşimli çentik demosu */
(() => {
  'use strict';

  // ------------------------------------------------------------------ metinler
  const T = {
    en: {
      'nav.features': 'Features', 'nav.api': 'API', 'nav.faq': 'FAQ', 'nav.download': 'Download',
      'hero.eyebrow': ' · Live activities and Claude Code tracking',
      'hero.title': 'Your notch,<br><span class="soft">finally useful.</span>',
      'hero.sub': 'Move your cursor to the top of the screen. Music, live activities, a focus timer, clipboard history and notes are all there. Free and open source.',
      'hero.download': 'Download for macOS', 'hero.source': 'Source code',
      'hero.meta': 'macOS 14+ · Apple Silicon and Intel · 1 MB',
      'mb.file': 'Shell', 'mb.edit': 'Edit', 'mb.view': 'View', 'mb.window': 'Window',
      'finder.title': 'Downloads', 'finder.tip': 'Drag a file onto the notch',
      'demo.coach': 'Try it: hover over the notch', 'demo.now': 'now',
      'play.label': 'Or send something to the notch yourself',
      'play.claude': 'Claude task', 'play.build': 'Build progress', 'play.track': 'Next song', 'play.plug': 'Plug in charger', 'play.focus': 'Focus 25 min',
      'play.placeholder': 'Write a notification…', 'play.send': 'Send to notch',
      'feat.kicker': 'Features', 'feat.title': 'Everything you glance at, in the one spot you always look.',
      'f1.t': 'Now playing, from anywhere', 'f1.d': 'Spotify, Apple Music and YouTube in Safari, Chrome or Brave. Artwork, scrubbing and controls without switching windows.',
      'f2.t': 'Live activities API', 'f2.d': 'Any script can put a timer, a progress ring or a status in the notch with one URL. Builds, downloads, deploys, anything.',
      'f3.t': 'Claude Code tracking', 'f3.d': 'See that the agent is working, how long it has been at it, and get a nudge the second it finishes or needs you.',
      'f4.t': 'Focus timer', 'f4.d': 'Pomodoro that lives in the notch. Start a session in one click, see the minutes left without opening anything.',
      'f5.t': 'Clipboard history', 'f5.u': 'memory only', 'f5.d': 'The last 30 things you copied. Passwords from password managers are skipped and nothing is written to disk.',
      'f6.t': 'Shelf and notes', 'f6.u': 'drag & drop', 'f6.d': 'Drop files on the notch to keep them close, and jot quick notes you can tick off later.',
      'api.kicker': 'For developers', 'api.title': 'One URL. Anything can talk to the notch.',
      'api.lead': 'Overhead listens on the <code>overhead://</code> scheme. No SDK, no server, no account. If it can open a URL, it can show up in the notch.',
      'api.p1t': 'Notifications', 'api.p1d': 'A title, a line of text, an icon and a color. Shows as a banner that drops out of the notch.',
      'api.p2t': 'Live activities', 'api.p2d': 'Timers and progress rings with an id. Update them as often as you like, end them when the job is done.',
      'api.p3t': 'Claude Code hooks', 'api.p3d': 'Copy the ready-made hooks from the settings menu and paste them into your Claude Code settings.',
      'api.runHint': 'Runs in the demo above', 'api.run': 'Run in demo',
      'faq.kicker': 'FAQ', 'faq.title': 'Questions people ask.',
      q1: 'Is it really free?', a1: 'Yes. Overhead is MIT licensed and the full source is on GitHub. No account, no subscription, no tracking.',
      q2: 'macOS says the app “cannot be opened”. Is it safe?', a2: 'The app is not signed with a paid Apple developer certificate yet, so macOS warns you the first time. Right-click Overhead in Applications and choose Open, or go to System Settings → Privacy &amp; Security → Open Anyway. You can also build it yourself from the source.',
      q3: 'Does it work on Macs without a notch?', a3: 'Yes. On Macs without a notch, and on external displays, Overhead draws a small black bar at the top center of the screen and works the same way.',
      q4: 'Why does it ask for Automation permission?', a4: 'To read what is playing in Spotify, Music and your browser, Overhead asks those apps through Apple Events. It only reads the song and sends play/pause commands. For YouTube, turn on “Allow JavaScript from Apple Events” in your browser’s Develop menu.',
      q5: 'What does it store about me?', a5: 'Your shelf and notes are saved on your Mac. Clipboard history stays in memory and is gone when you quit. Nothing leaves your computer.',
      q6: 'Who made this?', a6: 'A student project, vibe coded together with Claude. Bug reports and pull requests are very welcome on GitHub.',
      'final.title': 'Give your notch a job.', 'final.sub': 'Download Overhead, move your cursor to the top of the screen, and that is it.',
      'final.star': 'Star on GitHub',
      'foot.about': 'A small, open source app that turns the MacBook notch into a live panel.',
      'foot.product': 'Product', 'foot.releases': 'Releases', 'foot.project': 'Project', 'foot.issues': 'Report a bug', 'foot.license': 'MIT license', 'foot.lang': 'Language',
      'foot.copy': '© 2026 Overhead · Open source under MIT', 'foot.apple': 'Not affiliated with Apple. MacBook is a trademark of Apple Inc.',
      // demo içi
      d: {
        tabs: ['Home', 'Shelf', 'Activity', 'Focus', 'Notes'],
        days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        shortDays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        min: 'min', battery: 'Battery', charging: 'Charging', focus: 'Focus', agent: 'Agent',
        shelfEmpty: 'Drag files here', shelfHint: 'They stay here until you need them',
        noAct: 'No live activities', noActSub: 'Try the buttons under the Mac',
        running: 'Running', history: 'Recent',
        focusIdle: 'Ready', focusRun: 'left', focusDone: 'Session complete', focusSub: 'The notch shows the time left while you work.',
        start: 'Start', stop: 'Stop', reset: 'Reset',
        notePh: 'New note… press Enter',
        notes: ['Reply to the design feedback', 'Push v0.3 tag', 'Buy coffee beans'],
        claudeT: 'Claude Code', claudeW: 'Working on the refactor', claudeDone: 'Claude is done', claudeDoneB: 'Refactor finished, 12 files changed',
        buildT: 'Build', buildW: 'Compiling Overhead', buildDone: 'Build succeeded', buildDoneB: 'Overhead.app is ready',
        plug: 'Charger connected', nowPlaying: 'Now playing',
        notifT: 'Notification', you: 'Sent from overhead-gold.vercel.app',
        shelfAdded: 'Added to shelf', focusEnd: 'Focus session done', focusEndB: 'Time for a short break',
        termLines: ['<span class="p">~</span> overhead://notify?title=Hello', '<span class="dim">→ banner shown in the notch</span>', '', '<span class="p">~</span> claude <span class="dim">"clean up the settings view"</span>', '<span class="c">✻</span> <span class="dim">Working…</span>']
      }
    },
    tr: {
      'nav.features': 'Özellikler', 'nav.api': 'API', 'nav.faq': 'SSS', 'nav.download': 'İndir',
      'hero.eyebrow': ' · Canlı etkinlikler ve Claude Code takibi',
      'hero.title': 'Çentiğin artık<br><span class="soft">boş durmuyor.</span>',
      'hero.sub': 'Fareyi ekranın tepesine götür. Çalan şarkı, canlı etkinlikler, odak sayacı, pano geçmişi ve notların orada. Ücretsiz ve açık kaynak.',
      'hero.download': 'macOS için indir', 'hero.source': 'Kaynak kodu',
      'hero.meta': 'macOS 14+ · Apple Silicon ve Intel · 1 MB',
      'mb.file': 'Kabuk', 'mb.edit': 'Düzen', 'mb.view': 'Görüntü', 'mb.window': 'Pencere',
      'finder.title': 'İndirilenler', 'finder.tip': 'Bir dosyayı çentiğe sürükle',
      'demo.coach': 'Dene: fareyi çentiğin üstüne getir', 'demo.now': 'şimdi',
      'play.label': 'Ya da çentiğe kendin bir şey gönder',
      'play.claude': 'Claude görevi', 'play.build': 'Derleme ilerlemesi', 'play.track': 'Sonraki şarkı', 'play.plug': 'Şarjı tak', 'play.focus': '25 dk odaklan',
      'play.placeholder': 'Bir bildirim yaz…', 'play.send': 'Çentiğe gönder',
      'feat.kicker': 'Özellikler', 'feat.title': 'Göz attığın her şey, zaten baktığın tek bir yerde.',
      'f1.t': 'Her yerden çalan şarkı', 'f1.d': 'Spotify, Apple Music ve Safari, Chrome ya da Brave’deki YouTube. Kapak, ileri sarma ve kontroller, pencere değiştirmeden.',
      'f2.t': 'Canlı etkinlik API’si', 'f2.d': 'Her betik tek bir adresle çentiğe sayaç, ilerleme halkası ya da durum koyabilir. Derleme, indirme, yayınlama, ne istersen.',
      'f3.t': 'Claude Code takibi', 'f3.d': 'Ajanın çalıştığını, ne kadar süredir uğraştığını gör; işi bittiği ya da sana ihtiyaç duyduğu an haberin olsun.',
      'f4.t': 'Odak sayacı', 'f4.d': 'Çentikte yaşayan bir pomodoro. Tek tıkla başlat, kalan dakikayı hiçbir şey açmadan gör.',
      'f5.t': 'Pano geçmişi', 'f5.u': 'sadece bellekte', 'f5.d': 'Son kopyaladığın 30 şey. Şifre yöneticilerinden gelen şifreler atlanır, diske hiçbir şey yazılmaz.',
      'f6.t': 'Raf ve notlar', 'f6.u': 'sürükle bırak', 'f6.d': 'Dosyaları çentiğe bırakıp elinin altında tut, sonra işaretleyeceğin kısa notlar al.',
      'api.kicker': 'Geliştiriciler için', 'api.title': 'Tek bir adres. Her şey çentikle konuşabilir.',
      'api.lead': 'Overhead <code>overhead://</code> adreslerini dinler. SDK yok, sunucu yok, hesap yok. Adres açabilen her şey çentikte görünebilir.',
      'api.p1t': 'Bildirimler', 'api.p1d': 'Başlık, bir satır metin, ikon ve renk. Çentikten aşağı kayan bir afiş olarak görünür.',
      'api.p2t': 'Canlı etkinlikler', 'api.p2d': 'Kimliği olan sayaçlar ve ilerleme halkaları. İstediğin sıklıkta güncelle, iş bitince kapat.',
      'api.p3t': 'Claude Code kancaları', 'api.p3d': 'Hazır kancaları ayarlar menüsünden kopyala, Claude Code ayarlarına yapıştır.',
      'api.runHint': 'Yukarıdaki demoda çalışır', 'api.run': 'Demoda çalıştır',
      'faq.kicker': 'SSS', 'faq.title': 'Sık sorulanlar.',
      q1: 'Gerçekten ücretsiz mi?', a1: 'Evet. Overhead MIT lisanslı ve kaynak kodunun tamamı GitHub’da. Hesap yok, abonelik yok, takip yok.',
      q2: 'macOS uygulama “açılamıyor” diyor. Güvenli mi?', a2: 'Uygulama henüz ücretli Apple geliştirici sertifikasıyla imzalı değil, bu yüzden macOS ilk açılışta uyarıyor. Uygulamalar klasöründe Overhead’e sağ tıklayıp Aç’ı seç ya da Sistem Ayarları → Gizlilik ve Güvenlik → Yine de Aç. İstersen kaynaktan kendin de derleyebilirsin.',
      q3: 'Çentiği olmayan Mac’lerde çalışır mı?', a3: 'Evet. Çentiksiz Mac’lerde ve harici ekranlarda Overhead ekranın üst ortasına küçük siyah bir şerit çizer, aynı şekilde çalışır.',
      q4: 'Neden Otomasyon izni istiyor?', a4: 'Spotify, Music ve tarayıcında ne çaldığını okumak için Overhead bu uygulamalara Apple Events ile sorar. Sadece şarkıyı okur ve oynat/duraklat komutu gönderir. YouTube için tarayıcının Geliştir menüsünden “Apple Events’ten JavaScript’e izin ver”i aç.',
      q5: 'Benimle ilgili ne saklıyor?', a5: 'Raf ve notlar Mac’inde saklanır. Pano geçmişi bellekte durur, uygulamadan çıkınca silinir. Bilgisayarından dışarı hiçbir şey çıkmaz.',
      q6: 'Kim yaptı?', a6: 'Claude ile birlikte vibe coding ile yazılmış bir öğrenci projesi. Hata bildirimleri ve pull request’ler GitHub’da memnuniyetle karşılanır.',
      'final.title': 'Çentiğine bir iş ver.', 'final.sub': 'Overhead’i indir, fareyi ekranın tepesine götür, o kadar.',
      'final.star': 'GitHub’da yıldızla',
      'foot.about': 'MacBook çentiğini canlı bir panele çeviren küçük, açık kaynak bir uygulama.',
      'foot.product': 'Ürün', 'foot.releases': 'Sürümler', 'foot.project': 'Proje', 'foot.issues': 'Hata bildir', 'foot.license': 'MIT lisansı', 'foot.lang': 'Dil',
      'foot.copy': '© 2026 Overhead · MIT lisanslı açık kaynak', 'foot.apple': 'Apple ile bağlantısı yoktur. MacBook, Apple Inc.’in ticari markasıdır.',
      d: {
        tabs: ['Ana', 'Raf', 'Etkinlik', 'Odak', 'Notlar'],
        days: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
        months: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
        shortDays: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
        min: 'dk', battery: 'Pil', charging: 'Şarj oluyor', focus: 'Odak', agent: 'Ajan',
        shelfEmpty: 'Dosyaları buraya sürükle', shelfHint: 'İhtiyacın olana kadar burada dururlar',
        noAct: 'Canlı etkinlik yok', noActSub: 'Mac’in altındaki düğmeleri dene',
        running: 'Çalışıyor', history: 'Son',
        focusIdle: 'Hazır', focusRun: 'kaldı', focusDone: 'Seans bitti', focusSub: 'Sen çalışırken çentik kalan süreyi gösterir.',
        start: 'Başlat', stop: 'Durdur', reset: 'Sıfırla',
        notePh: 'Yeni not… Enter’a bas',
        notes: ['Tasarım geri bildirimine cevap ver', 'v0.3 etiketini gönder', 'Kahve çekirdeği al'],
        claudeT: 'Claude Code', claudeW: 'Yeniden düzenleme yapıyor', claudeDone: 'Claude bitirdi', claudeDoneB: 'Düzenleme tamam, 12 dosya değişti',
        buildT: 'Derleme', buildW: 'Overhead derleniyor', buildDone: 'Derleme başarılı', buildDoneB: 'Overhead.app hazır',
        plug: 'Şarj takıldı', nowPlaying: 'Şimdi çalıyor',
        notifT: 'Bildirim', you: 'overhead-gold.vercel.app’ten gönderildi',
        shelfAdded: 'Rafa eklendi', focusEnd: 'Odak seansı bitti', focusEndB: 'Kısa bir mola zamanı',
        termLines: ['<span class="p">~</span> overhead://bildir?baslik=Merhaba', '<span class="dim">→ çentikte afiş gösterildi</span>', '', '<span class="p">~</span> claude <span class="dim">"ayarlar ekranını toparla"</span>', '<span class="c">✻</span> <span class="dim">Çalışıyor…</span>']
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
    $('#termBody').innerHTML = D().termLines.join('<br>') + ' <span class="caret"></span>';
    if (!notesTouched) notes = D().notes.map((t, i) => ({ t, done: i === 2 }));
    renderCode(); updateUrlPreview(); renderClock(); render();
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

  // ------------------------------------------------------------------ simgeler
  const ICON = {
    spark: c => `<svg viewBox="0 0 24 24" fill="${c}"><path d="M12 1.5l2.1 7.4 7.4 2.1-7.4 2.1L12 20.5l-2.1-7.4L2.5 11l7.4-2.1z"/></svg>`,
    bolt: c => `<svg viewBox="0 0 24 24" fill="${c}"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/></svg>`,
    note: c => `<svg viewBox="0 0 24 24" fill="${c}"><path d="M9 17.5a2.5 2.5 0 1 1-2-2.45V6.5l10-2v10a2.5 2.5 0 1 1-2-2.45V7.3L9 8.5z"/></svg>`,
    bell: c => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg>`,
    check: c => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`,
    timer: c => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>`,
    tray: c => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><path d="M4 13h4l1 3h6l1-3h4M4 13l2.5-7h11L20 13v6H4z"/></svg>`,
    home: c => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"><path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/></svg>`,
    wave: c => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M3 12h3l3-7 4 14 3-7h5"/></svg>`,
    list: c => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="#000"><path d="M7 4.5v15l12.5-7.5z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="#000"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>`,
    next: `<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 5v14l9-7zM13 5v14l9-7z"/></svg>`,
    prev: `<svg viewBox="0 0 24 24" fill="#fff"><path d="M20 5v14l-9-7zM11 5v14l-9-7z"/></svg>`
  };
  const ring = (p, c, size = 24, w = 3) => {
    const r = (size - w) / 2, L = 2 * Math.PI * r;
    return `<svg viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${c}" stroke-opacity=".25" stroke-width="${w}"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - Math.max(0, Math.min(1, p)))}"/></svg>`;
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  // ------------------------------------------------------------------ durum
  const TRACKS = [
    { t: 'Late Night Drive', a: 'Analog Rooms', c1: '#c46a3d', c2: '#5a2a1a', len: 214 },
    { t: 'Paper Planes at Noon', a: 'Mira Holt', c1: '#3d6ec4', c2: '#1a2a5a', len: 187 },
    { t: 'Soft Static', a: 'Lumen Fold', c1: '#4f9a6b', c2: '#183a28', len: 242 },
    { t: 'Coastline', a: 'The Quiet Hours', c1: '#b0457f', c2: '#3a1430', len: 199 }
  ];
  const S = {
    hover: false, tab: 0,
    track: 0, playing: true, pos: 48,
    battery: 83, charging: false, battFlashUntil: 0,
    acts: [],            // {id,kind,title,detail,color,icon,start,dur,progress}
    history: [],         // {title,body,icon,color,at}
    banners: [], banner: null, bannerUntil: 0,
    shelf: [],
    focus: { len: 25 * 60, left: 25 * 60, running: false },
    dragging: false
  };
  let notes = [], notesTouched = false;
  const notch = $('#notch'), screen = $('#screen');

  const artBg = tr => `linear-gradient(135deg, ${tr.c1}, ${tr.c2})`;

  // ------------------------------------------------------------------ çentik modu
  function mode() {
    if (S.hover || S.dragging) return 'open';
    if (S.banner) return 'banner';
    if (Date.now() < S.battFlashUntil) return 'battery';
    if (S.acts.length || S.focus.running) return 'act';
    if (S.playing) return 'music';
    return 'idle';
  }

  let lastMode = '', lastTab = -1, lastBannerKey = '';
  function render() {
    const m = mode();
    if (m !== lastMode) {
      notch.dataset.mode = m;
      $$('.layer', notch).forEach(l => l.classList.toggle('on', l.dataset.l === m));
      lastMode = m;
    }
    // küçük durumlar
    const tr = TRACKS[S.track];
    $('#sArt').style.background = artBg(tr);
    $('#sBars').classList.toggle('paused', !S.playing);

    const a = S.acts[0];
    if (a) {
      const el = elapsed(a);
      if (a.kind === 'ring') { $('#aIcon').innerHTML = `<span class="ico">${ring(a.progress, a.color)}</span>`; $('#aText').innerHTML = `<span style="color:${a.color}">${Math.round(a.progress * 100)}%</span>`; }
      else { $('#aIcon').innerHTML = `<span class="ico spin">${ICON.spark(a.color)}</span>`; $('#aText').innerHTML = `<span style="color:${a.color}">${mmss(el)}</span>`; }
    } else if (S.focus.running) {
      $('#aIcon').innerHTML = `<span class="ico">${ring(S.focus.left / S.focus.len, '#fff')}</span>`;
      $('#aText').textContent = mmss(S.focus.left);
    }
    $('#bText').innerHTML = `<span style="color:#34c759">${S.battery}%</span>`;

    if (S.banner) {
      const b = S.banner, key = b.title + b.at;
      if (key !== lastBannerKey) {
        lastBannerKey = key;
        $('#bnTag').textContent = b.tag || '';
        $('#bnIcon').style.background = b.color + '33';
        $('#bnIcon').innerHTML = ICON[b.icon] ? ICON[b.icon](b.color) : ICON.bell(b.color);
        $('#bnTitle').textContent = b.title;
        $('#bnBody').textContent = b.body || '';
        const line = $('#bnLine');
        line.style.transition = 'none'; line.style.width = '100%';
        requestAnimationFrame(() => requestAnimationFrame(() => { line.style.transition = `width ${b.dur}ms linear`; line.style.width = '0%'; }));
      }
    }

    // açık panel
    if (m === 'open') {
      if (lastTab !== S.tab || m !== render._m) renderTabs();
      renderBody();
    }
    render._m = m;
    $('#pBatt').textContent = (S.charging ? '⚡ ' : '') + S.battery + '%';
    $('#mbBatt').setAttribute('width', (15.4 * S.battery / 100).toFixed(1));
  }

  const elapsed = a => (Date.now() - a.start) / 1000;

  function renderTabs() {
    const icons = [ICON.home, ICON.tray, ICON.wave, ICON.timer, ICON.list];
    $('#tabs').innerHTML = D().tabs.map((t, i) =>
      `<button data-tab="${i}" class="${i === S.tab ? 'on' : ''}">${icons[i](i === S.tab ? '#fff' : '#7c7c7c')}${t}${i === 2 && S.acts.length && S.tab !== 2 ? '<span class="badge"></span>' : ''}</button>`).join('');
    lastTab = S.tab;
  }

  // gövdeyi her karede baştan yazmak yerine sadece değişen kısımları güncelle
  let bodyKey = '';
  function renderBody() {
    const d = D(), body = $('#pBody');
    const key = [lang, S.tab, S.track, S.playing, S.acts.map(a => a.id).join(), S.history.length, S.shelf.length, S.focus.running, notes.length, notes.filter(n => n.done).length, S.dragging].join('|');
    if (key !== bodyKey) { bodyKey = key; body.innerHTML = tabHTML(S.tab, d); bindBody(); }
    // canlı değerler
    if (S.tab === 0) {
      const tr = TRACKS[S.track];
      const i = $('#mProg'); if (i) i.style.width = (S.pos / tr.len * 100) + '%';
      const c = $('#mCur'); if (c) c.textContent = mmss(S.pos);
      const now = new Date();
      const ck = $('#cClock'); if (ck) ck.textContent = now.toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
      const fr = $('#rFocus'); if (fr) fr.innerHTML = ring(S.focus.running ? S.focus.left / S.focus.len : 1, '#fff', 28, 3);
      const fl = $('#rFocusL'); if (fl) fl.textContent = mmss(S.focus.left);
    }
    if (S.tab === 2) S.acts.forEach(a => {
      const el = $(`[data-act-time="${a.id}"]`);
      if (el) el.textContent = a.kind === 'ring' ? Math.round(a.progress * 100) + '%' : mmss(elapsed(a));
      const ic = $(`[data-act-ic="${a.id}"]`);
      if (ic && a.kind === 'ring') ic.innerHTML = ring(a.progress, a.color, 22, 3);
    });
    if (S.tab === 3) {
      const r = $('#fRing'); if (r) r.innerHTML = ring(S.focus.left / S.focus.len, '#fff', 100, 6);
      const t = $('#fTime'); if (t) t.textContent = mmss(S.focus.left);
    }
  }

  function tabHTML(tab, d) {
    const tr = TRACKS[S.track];
    if (tab === 0) return `
      <div class="grid">
        <div class="card music">
          <div class="cover ${S.playing ? '' : 'paused'}" style="background:${artBg(tr)}"></div>
          <div class="info">
            <small>${d.nowPlaying}</small>
            <b>${esc(tr.t)}</b><small>${esc(tr.a)}</small>
            <div class="prog" id="mSeek"><i id="mProg"></i></div>
            <div class="times"><span id="mCur">0:00</span><span>${mmss(tr.len)}</span></div>
            <div class="ctl">
              <button data-m="prev" aria-label="Previous">${ICON.prev}</button>
              <button class="play" data-m="toggle" aria-label="Play/Pause">${S.playing ? ICON.pause : ICON.play}</button>
              <button data-m="next" aria-label="Next">${ICON.next}</button>
            </div>
          </div>
        </div>
        <div class="side-col">
          <div class="card clock"><b id="cClock"></b><small>${d.days[new Date().getDay()]}</small></div>
          <div class="card rings">
            <button data-goto="3"><span id="rFocus"></span><span id="rFocusL"></span></button>
            <button><span>${ring(S.battery / 100, S.charging ? '#34c759' : '#fff', 28, 3)}</span>${S.battery}%</button>
          </div>
        </div>
      </div>`;
    if (tab === 1) {
      const files = S.shelf.map(f => `<div class="shelf-file"><div class="doc" style="background:${f.color}"></div>${esc(f.name)}</div>`).join('');
      return `<div class="drop ${S.dragging ? 'over' : ''}" id="dropZone">${files}<div class="hint">${S.shelf.length ? d.shelfHint : d.shelfEmpty}</div></div>`;
    }
    if (tab === 2) {
      if (!S.acts.length && !S.history.length) return `<div class="empty"><div><b>${d.noAct}</b>${d.noActSub}</div></div>`;
      const run = S.acts.map(a => `<div class="item"><div class="ic" style="background:${a.color}22" data-act-ic="${a.id}">${a.kind === 'ring' ? ring(a.progress, a.color, 22, 3) : `<span class="spin" style="display:grid">${ICON.spark(a.color)}</span>`}</div><div class="tx"><b>${esc(a.title)}</b><small>${esc(a.detail)}</small></div><span class="rt" data-act-time="${a.id}"></span></div>`).join('');
      const hist = S.history.slice(0, 6).map(h => `<div class="item"><div class="ic" style="background:${h.color}22">${(ICON[h.icon] || ICON.bell)(h.color)}</div><div class="tx"><b>${esc(h.title)}</b><small>${esc(h.body || '')}</small></div><span class="rt">${new Date(h.at).toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</span></div>`).join('');
      return `<div class="list">${run ? `<div class="label">${d.running}</div>${run}` : ''}${hist ? `<div class="label">${d.history}</div>${hist}` : ''}</div>`;
    }
    if (tab === 3) return `
      <div class="focus">
        <div class="big"><span id="fRing"></span><div><div><b id="fTime"></b><small>${S.focus.running ? d.focusRun : d.focusIdle}</small></div></div></div>
        <div class="acts">
          ${[25, 50, 5].map(m => `<button class="pill" data-focus="${m}">${m} ${d.min}</button>`).join('')}
          <button class="pill" data-focus="toggle">${S.focus.running ? d.stop : d.start}</button>
          <p>${d.focusSub}</p>
        </div>
      </div>`;
    if (tab === 4) return `
      <div class="list">
        <form class="note-in" id="noteForm"><span style="color:#8a8a8a">+</span><input id="noteIn" maxlength="80" placeholder="${d.notePh}" autocomplete="off"></form>
        ${notes.map((n, i) => `<div class="item ${n.done ? 'done' : ''}"><button class="check" data-note="${i}">${n.done ? ICON.check('#000') : ''}</button><div class="tx"><b>${esc(n.t)}</b></div><button class="x" data-del="${i}" aria-label="Delete">✕</button></div>`).join('')}
      </div>`;
    return '';
  }

  function bindBody() {
    const body = $('#pBody');
    body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => media(b.dataset.m));
    const seek = $('#mSeek');
    if (seek) seek.onclick = e => { const r = seek.getBoundingClientRect(); S.pos = (e.clientX - r.left) / r.width * TRACKS[S.track].len; render(); };
    body.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => { S.tab = +b.dataset.goto; renderTabs(); render(); });
    body.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => {
      const v = b.dataset.focus;
      if (v === 'toggle') { S.focus.running = !S.focus.running; if (S.focus.left <= 0) S.focus.left = S.focus.len; }
      else { S.focus.len = S.focus.left = +v * 60; S.focus.running = true; }
      render();
    });
    const nf = $('#noteForm');
    if (nf) nf.onsubmit = e => { e.preventDefault(); const v = $('#noteIn').value.trim(); if (!v) return; notesTouched = true; notes.unshift({ t: v, done: false }); render(); setTimeout(() => $('#noteIn') && $('#noteIn').focus(), 0); };
    body.querySelectorAll('[data-note]').forEach(b => b.onclick = () => { notesTouched = true; notes[+b.dataset.note].done ^= 1; render(); });
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { notesTouched = true; notes.splice(+b.dataset.del, 1); render(); });
  }

  function media(cmd) {
    if (cmd === 'toggle') S.playing = !S.playing;
    if (cmd === 'next' || cmd === 'prev') {
      S.track = (S.track + (cmd === 'next' ? 1 : TRACKS.length - 1)) % TRACKS.length; S.pos = 0; S.playing = true;
      if (!S.hover) { const tr = TRACKS[S.track]; post({ title: tr.t, body: tr.a, icon: 'note', color: tr.c1, tag: D().nowPlaying, dur: 2600, nohist: true }); }
    }
    render();
  }

  // ------------------------------------------------------------------ bildirim kuyruğu
  function post(b) {
    b.at = Date.now(); b.dur = b.dur || 3600;
    if (!b.nohist) S.history.unshift({ title: b.title, body: b.body, icon: b.icon, color: b.color, at: b.at });
    S.banners.push(b);
    if (!S.banner) next();
    render();
  }
  function next() {
    S.banner = S.banners.shift() || null;
    if (S.banner) S.bannerUntil = Date.now() + S.banner.dur;
  }

  // ------------------------------------------------------------------ eylemler
  function startClaude() {
    const d = D(), id = 'claude' + Date.now();
    S.acts.unshift({ id, kind: 'agent', title: d.claudeT, detail: d.claudeW, color: '#d97856', start: Date.now() });
    render();
    setTimeout(() => endAct(id, { title: d.claudeDone, body: d.claudeDoneB, icon: 'spark', color: '#d97856', tag: d.agent }), 9000);
  }
  function startBuild() {
    const d = D(), id = 'build' + Date.now();
    const a = { id, kind: 'ring', title: d.buildT, detail: d.buildW, color: '#ff9f0a', start: Date.now(), progress: 0 };
    S.acts.unshift(a); render();
    const iv = setInterval(() => {
      a.progress = Math.min(1, a.progress + 0.02 + Math.random() * 0.03);
      if (a.progress >= 1) { clearInterval(iv); setTimeout(() => endAct(id, { title: d.buildDone, body: d.buildDoneB, icon: 'check', color: '#34c759', tag: d.buildT }), 500); }
    }, 180);
  }
  function endAct(id, banner) {
    S.acts = S.acts.filter(a => a.id !== id);
    if (banner) post(banner); else render();
  }
  function plug() {
    S.charging = !S.charging;
    if (S.charging) { S.battFlashUntil = Date.now() + 2600; post({ title: D().plug, body: S.battery + '%', icon: 'bolt', color: '#34c759', tag: D().battery, dur: 2200, nohist: true }); }
    render();
  }
  function startFocus(min) {
    S.focus.len = S.focus.left = min * 60; S.focus.running = true; render();
  }

  // ------------------------------------------------------------------ hover / sürükleme
  let closeT = 0;
  const openNotch = () => { clearTimeout(closeT); if (!S.hover) { S.hover = true; hideCoach(); render(); } };
  const closeNotch = () => { clearTimeout(closeT); closeT = setTimeout(() => { S.hover = false; render(); }, 260); };
  notch.addEventListener('mouseenter', openNotch);
  notch.addEventListener('mouseleave', closeNotch);
  // dokunmatik: çentiğe dokun → aç, dışarı dokun → kapat
  notch.addEventListener('click', () => { if (!S.hover && matchMedia('(hover: none)').matches) openNotch(); });
  document.addEventListener('touchstart', e => { if (S.hover && !notch.contains(e.target)) { S.hover = false; render(); } }, { passive: true });
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { S.tab = +b.dataset.tab; renderTabs(); render(); } });

  let coachHidden = false;
  function hideCoach() { if (coachHidden) return; coachHidden = true; const c = $('#coach'); c.style.opacity = 0; setTimeout(() => c.remove(), 400); }

  $$('.file').forEach(f => {
    f.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', f.dataset.name); e.dataTransfer.effectAllowed = 'copy';
      S.dragging = true; S.tab = 1; hideCoach(); renderTabs(); render();
    });
    f.addEventListener('dragend', () => { S.dragging = false; render(); });
  });
  notch.addEventListener('dragover', e => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
  notch.addEventListener('drop', e => {
    e.preventDefault();
    const name = e.dataTransfer.getData('text/plain');
    const f = $$('.file').find(x => x.dataset.name === name);
    if (f && !S.shelf.some(s => s.name === name)) S.shelf.push({ name, color: f.dataset.color });
    S.dragging = false; S.hover = true; S.tab = 1; renderTabs(); render();
    closeNotch();
  });
  // dosyaya tıklamak da rafa ekler (dokunmatik cihazlar için)
  $$('.file').forEach(f => f.addEventListener('click', () => {
    if (S.shelf.some(s => s.name === f.dataset.name)) return;
    S.shelf.push({ name: f.dataset.name, color: f.dataset.color });
    post({ title: D().shelfAdded, body: f.dataset.name, icon: 'tray', color: '#ffffff', tag: D().tabs[1], dur: 2200, nohist: true });
  }));

  // ------------------------------------------------------------------ oyun alanı
  $$('.chip').forEach(c => c.addEventListener('click', () => {
    hideCoach();
    ({ claude: startClaude, build: startBuild, track: () => media('next'), plug, focus: () => startFocus(25) })[c.dataset.act]();
    showNotch();
  }));
  // çentik ekranda görünmüyorsa Mac'i görünür yap
  function showNotch() {
    const r = notch.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight) scrollTo({ top: scrollY + $('.mbp').getBoundingClientRect().top - 90, behavior: 'smooth' });
  }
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
    post({ title: v, body: D().you, icon: 'bell', color: '#0a84ff', tag: D().notifT });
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
      if (codeTab === 'shell') { post({ title: lang === 'tr' ? 'Yayında' : 'Deploy', body: lang === 'tr' ? 'Site güncellendi' : 'Production is live', icon: 'check', color: '#34c759', tag: D().notifT }); startBuild(); }
      else if (codeTab === 'claude') startClaude();
      else { startBuild(); }
    }, 500);
  });

  // ------------------------------------------------------------------ dil düğmeleri
  $$('.lang button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang, true)));
  $$('[data-lang-link]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); applyLang(a.dataset.langLink, true); scrollTo({ top: 0, behavior: 'smooth' }); }));

  // ------------------------------------------------------------------ saat ve döngü
  function renderClock() {
    const n = new Date(), d = D();
    const hm = n.toLocaleTimeString(lang === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
    $('#mbClock').textContent = hm;
    $('#mbDate').textContent = lang === 'tr' ? `${n.getDate()} ${d.months[n.getMonth()].slice(0, 3)} ${d.shortDays[n.getDay()]}` : `${d.shortDays[n.getDay()]} ${d.months[n.getMonth()].slice(0, 3)} ${n.getDate()}`;
    $('#pDate').textContent = lang === 'tr' ? `${n.getDate()} ${d.months[n.getMonth()]} ${d.days[n.getDay()]}` : `${d.days[n.getDay()]}, ${d.months[n.getMonth()]} ${n.getDate()}`;
  }

  let last = performance.now(), slow = 0;
  function loop(now) {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    if (S.playing) { S.pos += dt; if (S.pos >= TRACKS[S.track].len) { S.track = (S.track + 1) % TRACKS.length; S.pos = 0; } }
    if (S.focus.running) {
      S.focus.left -= dt;
      if (S.focus.left <= 0) { S.focus.left = 0; S.focus.running = false; post({ title: D().focusEnd, body: D().focusEndB, icon: 'timer', color: '#ffffff', tag: D().focus }); }
    }
    if (S.banner && Date.now() > S.bannerUntil && !S.hover) { next(); }
    slow += dt;
    if (slow > 1) { slow = 0; renderClock(); if (S.charging && S.battery < 100) S.battery++; }
    render();
    requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------------ otomatik tanıtım
  // Ziyaretçi hiçbir şeye dokunmazsa, çentik birkaç şeyi kendi kendine gösterir.
  let touched = false;
  ['pointerdown', 'keydown', 'dragstart'].forEach(ev => addEventListener(ev, () => { touched = true; }, { once: true }));
  notch.addEventListener('mouseenter', () => { touched = true; });
  const intro = [
    [2500, () => media('next')],
    [6500, () => startClaude()],
    [19000, () => startBuild()]
  ];
  intro.forEach(([t, fn]) => setTimeout(() => { if (!touched) fn(); }, t));

  // menü gölgesi
  addEventListener('scroll', () => $('#top').classList.toggle('scrolled', scrollY > 8), { passive: true });

  initialLang();
  requestAnimationFrame(loop);
})();
