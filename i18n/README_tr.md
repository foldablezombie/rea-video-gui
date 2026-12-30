# <img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.2

[English](../README.md) · [简体中文](README_zh.md) · [Русский](README_ru.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Español](README_es.md) · [Português](README_pt.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Tiếng Việt](README_vi.md) · [বাংলা](README_bn.md) · **Türkçe**

## Tek bir planı değiştirin, kurgunun ritmini koruyun.

Bir videoyu veya REA Video analizini açıp zaman çizelgesinde bir aralık seçin. Yapay zekâ ajanı için yönetmenlik talimatları yazın ya da elinizdeki görüntü ve sesleri birleştirin. Yerel kurgu için hesap veya API anahtarı gerekmez.

**[Örneği indir · ZIP](assets/sample/Sail.zip)**　·　[Sonucu izle · MP4](assets/sample/Sail-edit.mp4)　·　[Kullanım kılavuzu](guides/tr.md)

![Solda özgün video, sağda kurgu var. Altı saniyelik yolculuğun yalnızca 2 ile 4. saniyeler arasındaki bölümü gece geçiyor.](assets/sail.gif)

*Solda özgün video, sağda kurgu var. Altı saniyelik yolculuğun yalnızca 2 ile 4. saniyeler arasındaki bölümü gece geçiyor.*

## Kurulum ve başlatma

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2) üzerinden sisteminize uygun arşivi indirin. Tamamını çıkarın ve çalıştırma dosyasını klasörlerle birlikte tutun. [FFmpeg](https://ffmpeg.org/download.html) ile FFprobe’u kurun ve her iki komutu da PATH’e ekleyin.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui`

## Hızlı başlangıç · İkinci planı gece sahnesine çevirin

1. Örnek ZIP arşivini çıkarıp **Daylight** klasörünü uygulama penceresine bırakın. Birden fazla sonuç varsa `Sail.mp4` dosyasını seçip `Aç` düğmesine basın.
2. Soldan **02 Open water** planını seçin. `Sahne` sekmesinde `Aksesuar` ve `Hareket` alanlarını aşağıdaki gibi doldurun.
   - **P1** · Hilal ve yıldızlar
   - **M1** · Teknenin rotasını koru. Sadece ortadaki planı geceye çevir.
3. `Medya` → `Videoyu değiştir` ile arşivdeki `Night.mp4` dosyasını seçin. `Karşılaştır` görünümünde teknenin iki görüntüde de aynı konumda olduğunu kontrol edin.
4. Talimatları kaydetmek için `Talimatı kaydet` düğmesine basın. MP4 çıktısı için `Medya` → `Oluştur ve denetle` yolunu izleyin.

![Özgün görüntü ve gece planının karşılaştırması ile 2–4 saniye arasındaki aksesuar ve hareket kanalları](assets/editor-tr.png)

**Örnek denetimi**　960 × 540 · 24 fps · [Denetim raporu](assets/sample/check.json)

144 karenin 48 ile 95 arasındaki bölümü değişti. Görüntü ve ses altışar saniye sürüyor. Kod çözme testi geçti. Örnek sessizdir.

## Neleri değiştirebilirsiniz?

| Amaç | Yöntem |
| --- | --- |
| Tüm videoda başrolü değiştirmek | `Kadro` bölümüne iki adı ve bir referans görseli ekleyerek değişiklik isteyin. |
| Tek bir harekete yön vermek | Aksesuarları P1, hareketi M1 üzerine yazın. Anahtar kareleri K1 üzerinde inceleyin. |
| Yalnızca sesi değiştirmek | `Medya` bölümünden ses ekleyin ve A1 üzerinde aralığın ses düzeyini ayarlayın. |

## Yapay zekâ ajanına aktarma

Tek bir MP4 yeterlidir. [REA Video](https://github.com/JuneYaooo/rea-video) analiziniz varsa `VIDEO.md` ile özgün videonun bulunduğu paketi açın. Yeni klip üretmek için ayrıca [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) kullanabilirsiniz.

| 01 · Analiz | 02 · Talimat | 03 · Üretim | 04 · Kurgu ve denetim |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Kaydettikten sonra `Geçmiş` → `Ajan isteğini kopyala` yolunu izleyin. Kopyalanan yolu aşağıdaki gibi bir istekle gönderin.

> HANDOFF.md ile aynı sürümdeki edit.json dosyasını oku. İkinci plandaki değişiklikleri özetle. Özgün dosyayı koru ve önce iki geçişi ve incelenmemiş anahtar kareleri göster. Dosya yüklemeden veya ücretli üretimden önce onayımı bekle.

**Örnek çıktılar**　[HANDOFF.md](assets/sample/tr/HANDOFF.md) · [edit.json](assets/sample/tr/edit.json) · [remake/intent.yaml](assets/sample/tr/remake/intent.yaml)

Dosya yolları kısaltılmıştır. Üretimde kendi kaydettiğiniz dosyaları kullanın.

## Sık sorulan sorular

### Yazdığım metin MP4 dosyasını neden değiştirmedi?

Metin ve anahtar kareler üretim talimatı olarak kaydedilir. Uygulama video üretmez ve dosya yüklemez. Görüntüyü değiştirmek için yeni klibi ekleyin.

### Klasörü sürükleyince kopya oluşur mu?

0.2 masaüstü uygulaması özgün klasörü açar. Tarayıcı bırakılan dosyaları `imports/` içine kopyalar. Özgün klasör için `Göz at…` düğmesini kullanın.

### Kurguya nasıl devam ederim?

Aynı kaynağı ve kayıt konumunu açın. 0.1 kopyaları için `imports/` içindeki klasörü seçin. JSON yalnızca bağlantıları içerdiğinden ekleri saklayın.

### Neden tek plan görüyorum?

Kesme bilgisi yoksa video tek plan olarak açılır. Aralığı elle seçin veya örnekteki gibi `timeline.json` dosyasını videonun yanına koyun.

### Bir sorunu nasıl araştırabilirim?

Başlatıcıyı `--self-test` ile çalıştırın. Hata bildirirken sistemi, sürümü, adımları ve hata iletisini ekleyin. Kişisel yolları ve yerel sunucu adresini kaldırın.

---

**[Kısayollar, depolama ve derleme](guides/tr.md)** · [Üçüncü taraf bileşenler](../THIRD_PARTY.md)

`Talimatı kaydet`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang tr` · `--project` · `--self-test` · `--no-browser`
