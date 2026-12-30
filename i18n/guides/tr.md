# rea-video-gui 0.2 · Kullanım kılavuzu

[← README](../README_tr.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · **Türkçe**

Videoları ve REA Video analizlerini bilgisayarınızda düzenleyin. Her plan için ajana talimat kaydedin. Paket Python, Pillow, PyYAML içerir. Hesap, API anahtarı, REA Video veya Capsule Cinema kurulumu gerekmez.

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2) üzerinden sisteminize uygun arşivi indirin. Tamamını çıkarın ve çalıştırma dosyasını klasörlerle birlikte tutun. [FFmpeg](https://ffmpeg.org/download.html) ile FFprobe’u kurun ve her iki komutu da PATH’e ekleyin.

## Başlatma

Arşivin tamamını klasör yapısını koruyarak çıkarın. Düzenleyici ayrı bir Tauri 2 penceresinde açılır.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

Kapatmadan önce kaydedin ve **⏻** ile çıkın. Mac’te Dock simgesi pencereyi geri getirir.

Her başlangıçta tarayıcı listesindeki desteklenen ilk dil seçilir. pt-BR için Portekizce, zh-TW için basitleştirilmiş Çince kullanılır. Algılanamazsa İngilizce açılır. Başka bir dil veya Otomatik seçmeden önce kaydedin. Seçim bu sekmeyi ve yeni talimatları etkiler. Yazılar ve analiz korunur.

## Proje aç

Başlangıç ekranına veya açma penceresine klasörü bırakın. Uygulama özgün klasörü kopyalamadan açar. Birden çok sonuç varsa birini seçin ve şu düğmeye basın **Aç**.

Geçmiş için aynı kaynağı ve kayıt konumunu kullanın. Tarayıcıda bırakılan dosyalar hâlâ `imports/` içine kopyalanır. Eski kopyaları ve ayrı geçmişlerini saklayın.

- MP4, MOV, M4V ve WebM oynatma tarayıcıya bağlıdır. H.264 ve AAC içeren MP4 önerilir. Plan bilgisi yoksa video tek plan olur.
- REA için `VIDEO.md` veya `package/VIDEO.md` sürüm 1 ve özgün video gerekir. Planlar `video/shots/01.md` veya eşleşen `work/ref.json` içinden okunur. `remake/intent.yaml` da okunur. Diğer temel videoların çözünürlüğü, kare hızı ve sayısı aynı olmalıdır.
- Arama sırası `output/flow`, `flow`, `out`, `output` şeklindedir. Videonun yanındaki `timeline.json`, süre eşleşiyorsa saniye cinsinden `start` ve `duration` alanlı plan dizisi sağlayabilir.

## Kurgu ve dışa aktarma

1. `Ayarlar` bölümünde 15 öğeyi koruyun, değiştirin veya kaldırın. Değişiklikleri açıklayın. `Kadro` bölümüne eski ve yeni adları yazıp referans ekleyin.
2. Bir plan seçin veya sürükleyerek aralık belirleyin. `Sahne` bölümünde rol, aksesuar, hareket, diyalog ve efektleri yazın. Örneğin 2 ile 4. saniye arasında karakter iki eliyle sabun köpüğünü toplar.
3. `Kareler` bölümünde durumu belirleyin. Görsel ve video istemlerini `İstem` bölümünden kopyalayın. Yan yana, silme veya bindirme ile karşılaştırın. `Talimatı kaydet` düğmesine basın. Uygulama dosya yüklemez ve üretim hizmetlerini çağırmaz.
4. `Medya` bölümünde görüntü ve sesi ayrı değiştirin, ses düzeyini ayarlayın. `Aralığı MP4 olarak aktar` veya `Oluştur ve denetle` seçin. MP4 yalnızca medya değişikliklerini içerir. PNG/JPG, MP4/MOV veya WAV/MP3/M4A dosyaları tek tek 150 MB olabilir. Kısa klipler son kare veya sessizlikle tamamlanır. Kare, boyut, hız, ses süresi ve kod çözme denetlenir.

### Zaman çizelgesi · Klavye kısayolları

Zaman dakika, saniye ve kare olarak gösterilir. Son kare hariçtir. R salt okunurdur. Bloğu taşıyın veya kenarını sürükleyip kırpın. Aynı kanaldaki klipler çakışamaz. Kilit düzenlemeyi engeller. Devre dışı kanal talimat ve çıktıdan çıkar.

**R** REA kaynağı · **V1** Video · **C1** Kadro · **P1** Aksesuar · **M1** Hareket · **K1** Kareler · **T1** Diyalog · **S1** Efektler · **A1** Ses

| Düzenle | Windows / Linux | macOS |
| --- | --- | --- |
| Oynat / durdur | Space | Space |
| Önceki / sonraki kare | ← → | ← → |
| Geri / durdur / oynat | J K L | J K L |
| İlk / son kare | I O | I O |
| Seçimi oynat | / | / |
| Böl | Ctrl+B | ⌘B |
| Çoğalt | Ctrl+D | ⌘D |
| Geri al | Ctrl+Z | ⌘Z |
| Yinele | Ctrl+Shift+Z | ⇧⌘Z |
| Talimatı kaydet | Ctrl+S | ⌘S |
| Bloğu sil | Delete / Backspace | Delete / Backspace |
| Kenarlara yakala | S | S |
| Yakınlaştır / uzaklaştır | + / − | + / − |
| Sığdır | 0 | 0 |
| Klavye kısayolları | Shift+/ | Shift+/ |

Esc ile metin alanından çıkın. J veya L tekrarı 4× hıza ulaşır. Yakalamayı geçici kapatmak için sürüklerken Alt veya Option tutun.

## Geçmiş

Son sürümü açmak için aynı kaynağı ve kayıt konumunu seçin. Varsayılan `projects/<id>`, özel konum `rea-video-gui/<id>` kullanır. Geçmiş taşınmaz. JSON yalnızca başvuruları tuttuğundan kaynakları ve ekleri saklayın.

| OS | Kayıt yeri |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

En son `HANDOFF.md` dosyasını ajana verin. Her `exports/<version>/` talimatı, `edit.json` ve swaps ile adapt içeren `remake/intent.yaml` dosyasını barındırır. `adapt.at` başlangıçtır. Bitiş ve kare aralığı edit.json içindedir. Yeni hareketler bu aralıkta başlayan eskilerin yerini alır. Ekler `assets/`, MP4 ve denetim JSON dosyaları `renders/` içindedir.

`Geçmiş` üzerinden eski sürümü açın veya JSON alın. Kayıt yeni sürüm oluşturur. Başka pencere kaydettiyse yenilemeden önce JSON indirin.

`JSON indir` → `downloads/` · 0.2

## REA Video analizinden Capsule Cinema ile kurguya

![11. planın yan yana karşılaştırması, REA analizi ve çok kanallı zaman çizelgesi](../assets/editor.png)

*v0.1* · Soldan bir plan seçip sağdaki REA analizini okuyun. Görüntüleri ortada karşılaştırın ve alttaki kanallarda değişiklik aralığını belirleyin.

1. [REA Video](https://github.com/JuneYaooo/rea-video) ortamında `rea-video decompose ref.mp4 -o episode/package --lang en` komutunu çalıştırın. Analiz hazırsa `episode` klasörünü açıp REA Video’yu seçin. `VIDEO.md`, eşleşen kaynak video, `video/shots/` ve `breakdown.json` dosyalarını birlikte saklayın.
2. Çizim tarzını, kadrajı ve kurgu ritmini koruyun. Tüm filmdeki karakter değişikliklerini `swaps` alanına girin. P1’de 20–29. saniyeler arasında krakeri şampuan köpüğüyle değiştirin. M1’de yavru köpeğin köpüğü uzattığını ve kuzunun kedinin başına masaj yaptığını yazın. K1’de duruşu kontrol edin.
3. **Talimatı kaydet** ve ardından **Geçmiş → Ajan isteğini kopyala** seçeneklerini kullanın. Ajana `HANDOFF.md` ve analiz klasörünün yollarını verin. Önce ana kare planını ve çağrı sayısını isteyin. `adapt.at` başlangıcı gösterir. Bitiş için aynı sürümdeki `edit.json` dosyasına bakın.

Elle ilerlemek için analiz paketinin tamamını yeni bir klasöre kopyalayın. [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) kök dizininde Python 3.12 ortamını etkinleştirin ve `rea-video` komutunu PATH’e ekleyin. macOS veya Linux’ta `PKG` değerini `VIDEO.md` kopyasının bulunduğu klasöre ayarlayın.

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

`brief/remake_brief.md` ve `brief/recipe_options.md` dosyalarını inceleyin. Genel iş akışı için dışa aktarılan `remake/intent.yaml` değişikliklerini `$PKG/remake/intent.yaml` dosyasına aktarın ve görsel yollarını kontrol edin. Düzenleyici özgün analizi korur.

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` yalnızca işleri listeler. Bir üretim birimi birden fazla planı kapsayabilir. Kapsam ve maliyet onaylandıktan sonra tek birimi denemek için bu seçeneği `--only G2` gibi gerçek bir kimlikle değiştirin. Hazır klipler için `remake/mine.json` dosyasına kaynak plan numarasıyla mutlak dosya yolunu girin.

```sh
python scripts/remake_reference.py assemble "$PKG"
```

`remake/status.md` dosyasında kaynak görüntüyle doldurulan planları, `remake/compare.mp4` içinde geçişleri ve `remake/remake.mp4` içinde özgün sesi kontrol edin.

## Kaynak, terminal ve derleme

Kaynak kökünde Python 3.12, FFmpeg ve FFprobe kullanın. Seçenekler arasında `--version`, `--self-test` (video ve HTTP), `--lang` (bu açılış), `--project "/absolute/path"` (tek sonuç) ve `--no-browser` (URL göster) bulunur. Mac’te `rea-video-gui.app/Contents/MacOS/rea-video-gui` kullanın. Veri konumu `REA_GUI_DATA`, çeviriler `app/locales.json` içindedir.

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang tr
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

Kararlı Rust sürümünü ve [Tauri gereksinimlerini](https://v2.tauri.app/start/prerequisites/) kurun. Hedef sistemde derleyin.

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
