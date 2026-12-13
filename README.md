<p align="center">
  <img src="site/icon.png" width="96" alt="Overhead">
</p>

<h1 align="center">Overhead</h1>

<p align="center">
  MacBook'unun çentiğini işe yarar bir yere çeviren küçük bir macOS uygulaması.<br>
  <a href="https://github.com/huseyinskn/overhead/releases/latest/download/Overhead.dmg"><b>İndir (.dmg)</b></a> · <a href="https://overhead-gold.vercel.app">Site</a>
</p>

---

Overhead ekranın tepesinde, kameranın olduğu siyah alanda yaşar. Fareyi oraya götürünce açılır; yapay zekâ sohbeti, çalan şarkı, saat, pil, odak sayacı, pano geçmişi, notlar ve sürükleyip bıraktığın dosyalar oradadır. Kapalıyken de boş durmaz: şarkı değişince, şarj takılınca, bir derleme bitince ya da Claude işini tamamlayınca çentik kısa bir animasyonla haber verir.

En sevdiğim kısmı **Canlı Etkinlik API'si**. Herhangi bir betik, tek satırlık bir komutla çentiğe ilerleme çubuğu, geri sayım ya da durum gönderebiliyor. iPhone'daki Live Activities'in Mac'e gelmiş hali gibi düşünebilirsin.

> Bu proje vibe coding ile yapıldı. Kodun büyük kısmını bir yapay zekâ asistanıyla konuşarak yazdım; fikirler, kararlar ve testler bana ait. Hata görürsen issue açman yeter.

## Neler var

| | |
|---|---|
| **Sor (yapay zekâ)** | Her yerde **⌥ Boşluk**'a bas, çentikte sohbet aç. Claude, OpenAI, Gemini, OpenRouter, Groq, DeepSeek, Mistral, Grok, Ollama, LM Studio ya da OpenAI uyumlu herhangi bir servis. Claude Code kuruluysa anahtar gerekmez. |
| **Müzik** | Apple Music, Spotify ve Safari / Chrome / Brave'de açık YouTube. Kapak, süre çubuğu, oynat/durdur, sonraki. |
| **Canlı etkinlikler** | Betiklerden gelen ilerleme, geri sayım ve durumlar. Bitince bildirim ve ses. |
| **Claude Code takibi** | Claude çalışırken çentikte dönen bir işaret ve geçen süre. Senden izin isteyince ya da bitirince haber verir. |
| **Odak** | 25 / 50 dakikalık odak, 5 dakikalık mola. Sayaç kapalı çentikte de akar. |
| **Pano** | Son 30 kopyaladığın metin. Parola yöneticilerinden gelenleri almaz, diske yazmaz. |
| **Notlar** | Basit bir yapılacaklar listesi. |
| **Dosyalar** | Dosyayı çentiğe sürükle, sonra istediğin yere geri sürükle. |
| **Harici ekranda ada** | Çentiği olmayan ekranlarda (harici monitör, kapağı kapalı MacBook) tepede yüzen bir kapsül olarak çalışır. Fare hangi ekrandaysa ada oraya geçer. |
| **Bildirimler** | Şarkı değişimi, şarj, düşük pil, biten odak turu. |

## Kurulum

1. [Overhead.dmg](https://github.com/huseyinskn/overhead/releases/latest/download/Overhead.dmg) dosyasını indir, aç, Overhead'i **Uygulamalar** klasörüne sürükle.
2. İlk açılışta macOS "geliştirici doğrulanamadı" diyecek, çünkü uygulama henüz Apple tarafından imzalanmadı. **Sistem Ayarları → Gizlilik ve Güvenlik** sayfasının altındaki **Yine de Aç** düğmesine bas.

   Terminal'i seviyorsan aynı işi şu da yapar:
   ```bash
   xattr -dr com.apple.quarantine /Applications/Overhead.app
   ```
3. Müzik için macOS bir kez "Overhead, Spotify'ı kontrol etmek istiyor" diye soracak, izin ver.
4. Tarayıcıdaki YouTube'u görmek istersen tarayıcıda **Apple Events'ten JavaScript'e izin ver** ayarını aç:
   - Safari: Ayarlar → Gelişmiş → *Geliştir menüsünü göster*, sonra Geliştir menüsünden.
   - Chrome / Brave: Görünüm → Geliştirici.

macOS 14 ve üzeri gerekir. Çentiksiz Mac'lerde ve harici ekranlarda ekranın tepesinde yüzen bir ada olarak çalışır.

## Canlı Etkinlik API'si

Hepsi bir URL. Uygulamanın nerede kurulu olduğunu bilmen gerekmiyor, kapalıysa da açılıyor.

```bash
# ilerleme (0-1 ya da 0-100)
open -g "overhead://etkinlik?id=derleme&baslik=Derleniyor&ilerleme=40&ikon=hammer.fill"

# geri sayım, saniye cinsinden
open -g "overhead://etkinlik?id=cay&baslik=Çay&sure=300&ikon=cup.and.saucer.fill"

# bitir
open -g "overhead://bitir?id=derleme&baslik=Derleme bitti&mesaj=0 hata"
open -g "overhead://bitir?id=derleme&durum=hata&mesaj=3 test kırıldı"

# tek seferlik bildirim
open -g "overhead://bildir?baslik=Selam&mesaj=Kahve hazır"
```

Aynı `id` ile tekrar göndermek etkinliği günceller. Kullanabileceğin parametreler:

| Parametre | Ne işe yarar |
|---|---|
| `baslik`, `detay` | Başlık ve alt satır |
| `ikon` | Herhangi bir [SF Symbol](https://developer.apple.com/sf-symbols/) adı |
| `renk` | `red`, `orange`, `green`, `blue`, `purple`, `claude` ya da `#RRGGBB` |
| `ilerleme` | 0–1 veya 0–100 |
| `sure` | Geri sayım (saniye). Bitince kendiliğinden bildirim gelir. |
| `stil=ajan` | Dönen işaret ve geçen süre. Yapay zekâ ajanları için. |
| `bildir=1` | Güncellemeyle birlikte bildirim de göster |
| `sifirla=1` | Geçen süreyi sıfırla |
| `zamanasimi` | Güncelleme gelmezse kaç saniye sonra kaybolsun (varsayılan 1800) |
| `durum=hata` | `bitir` ile kırmızı bildirim |
| `sessiz=1` | `bitir` ile bildirim göstermeden kaldır |

Uzun süren komutları takip etmek için `.zshrc` dosyana şunu ekleyebilirsin:

```bash
cn() {
  open -g "overhead://etkinlik?id=cmd&baslik=$1&stil=ajan&ikon=terminal.fill&sifirla=1"
  if "$@"; then open -g "overhead://bitir?id=cmd&baslik=$1 bitti"
  else open -g "overhead://bitir?id=cmd&baslik=$1 başarısız&durum=hata"; fi
}
# kullanım:  cn npm run build
```

## Claude Code ile kullanmak

Paneldeki ⚙️ menüsünden **Claude Code kancalarını kopyala**'ya bas ve panodaki ayarı `~/.claude/settings.json` dosyana ekle. Terminalden almak istersen:

```bash
/Applications/Overhead.app/Contents/MacOS/Overhead --kancalar
```

Bundan sonra Claude çalışırken çentikte turuncu bir işaret döner, senden bir şey beklediğinde sarıya döner, işi bitince haber verir. Başka bir terminale geçmiş olsan bile.

## Kaynaktan derlemek

Xcode ya da Command Line Tools yeterli, başka bağımlılık yok.

```bash
./build.sh            # build/Overhead.app
./release.sh          # build/Overhead.dmg
```

Apple Developer hesabın varsa `release.sh` imzalayıp notarize da edebilir; nasıl yapılacağı dosyanın başında yazıyor.

Kod kısa ve düz SwiftUI:

```
Sources/
  main.swift       pencere, fare takibi, URL ve komut satırı
  Model.swift      durum, bildirim kuyruğu, dosyalar
  Services.swift   müzik (AppleScript) ve pil
  Features.swift   canlı etkinlikler, odak, pano, notlar
  Views.swift      arayüz
site/              tanıtım sitesi
```

## Gizlilik

Analitik yok, hesap yok. İnternete yalnızca şarkı kapağını indirmek için ve Sor sekmesinde senin seçtiğin yapay zekâ sağlayıcısına mesaj göndermek için çıkıyor. API anahtarları macOS Anahtar Zinciri'nde saklanır, sohbetler diske yazılmaz. Müzik bilgisi sadece açık olan uygulamalardan okunuyor; pano geçmişi bellekte duruyor ve uygulama kapanınca siliniyor.

## Yapılacaklar

- [ ] Ses ve parlaklık göstergesi
- [ ] AirPods bağlanınca pil durumu
- [ ] Takvimdeki sıradaki etkinlik
- [ ] Ayarlar penceresi
- [ ] İmzalı sürüm

## Lisans

MIT. İstediğin gibi kullan, değiştir, dağıt.
