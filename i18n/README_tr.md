<div align="center"><h1><img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

[English](../README.md) | [한국어](README_ko.md) | [简体中文](README_zh.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Español](README_es.md) | [Português](README_pt.md) | [Français](README_fr.md) | [Deutsch](README_de.md) | [Tiếng Việt](README_vi.md) | [বাংলা](README_bn.md) | **Türkçe**

## İstediğinizi değiştirin. Sevdiğiniz ayrıntıları koruyun.

Değiştirmek ve korumak istediğiniz alanları doğrudan video karesine çizin. Sürümleri karşılaştırın ve yalnızca onayladığınız kısmı uygulayın.

**Mevcut yapay zekâ aboneliğinizle kullanım başına ücret alan bir API’ye kıyasla önemli ölçüde tasarruf edebilirsiniz.**<br>
Masaüstü yapay zekâ uygulamanızda bir sahneyi defalarca analiz ettirip düzeltme isteyebilirsiniz. Abonelik kotanız dahilinde bu işlemler için ek API ücreti ödemezsiniz. Video üretimi ayrıca ücretlendirilebilir.

[**▶ 20 saniyelik animasyonu izleyin (İngilizce)**](assets/approve-en.mp4) · [Örneği deneyin](assets/sample/Sail.zip) · [Abonelik ve API ücretlerini karşılaştırın](README_tr.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · Özgün görüntü ve gece planının karşılaştırması ile 2–4 saniye arasındaki aksesuar ve hareket kanalları](assets/editor-tr.png)](assets/editor-tr.png)

**[REA Video](https://github.com/JuneYaooo/rea-video) ve [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) için özel grafik arayüz**

Mevcut yapay zekâ aboneliğinizle videoyu yeniden oluşturun. Bağımsız olarak geliştirilen bu düzenleyicide REA Video tarafından analiz edilen planları zaman çizelgesinde açın. Değişecek ve korunacak alanları işaretleyip talimatları masaüstü yapay zekâ aracınız üzerinden Capsule Cinema’ya iletin.

[**Yapay zekâ destekli video düzenleyicileri**](README_tr.md#compare) · [Neden mevcut aboneliğinizi kullanmalısınız?](README_tr.md#subscription) · [Görsel kılavuz](README_tr.md#walkthrough)

</div>

Kurulum için bilgisayarınıza yazılım yükleyebilen bir yapay zekâ aracısına şu satırı gönderin.

```text
https://github.com/foldablezombie/rea-video-gui projesini bilgisayarıma kur. README dosyasındaki üç beceriyi de belirtilen sırayla kur.
```

<div align="center">

**[Örneği indir · ZIP](assets/sample/Sail.zip)**　·　[Sonucu izle · MP4](assets/sample/Sail-edit.mp4)　·　[Kullanım kılavuzu](guides/tr.md)

</div>

## Tek planı değiştirme

1. **Planı bulun.** [REA Video](https://github.com/JuneYaooo/rea-video)’nun belirlediği planları ve hareketleri inceleyin. Yelkenli örneğinde 2. ve 4. saniye arasını seçin.
2. **Alanı işaretleyin.** Gökyüzünü boyayın ve tekneyi koruyun. Seçili katmanların isteğini proje klasörüne erişebilen masaüstü yapay zekâ uygulamasına yapıştırın. Düzenleyici API anahtarı gerektirmez.
3. **Sonucu inceleyin.** Video üretmeden önce [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)’dan bir ana kare isteyin. Kaynağı, mevcut kurguyu ve adayı yan yana karşılaştırın. Maskeleri inceleyip yalnızca gökyüzünü onaylayın. **Maskeleri incele → Alanı onayla**

> Standart video onayı seçili aralıktaki tüm kareyi değiştirir. Kısmi değişiklik için alanı onaylamadan önce korunan alanı ve referans karelerini inceleyin.

<a id="compare"></a>

## Yapay zekâ destekli video düzenleyicileri

**Doğrudan entegrasyon** · Düzenleyici REA Video’nun `VIDEO.md` paketini açar ve bilgisayarda kurulu Capsule Cinema ile video üretmeden `remake/jobs.json` dosyasını denetler. Aynı yapay zekâ aracısını desteklemek tek başına entegrasyonu doğrulamaz.

| Ürün | REA Video | Capsule Cinema | Yapay zekâ bağlantısı | Temel işlev | Kareye çizim | İnceleme ve uygulama |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](../AGENTS.md) | [✓ `VIDEO.md`](../app/projects.py) | [✓ `jobs.json`](../app/planning.py) | Codex Desktop / Claude Code · Masaüstü aracısına istek | Plan analizi, karakter ve hareket değişikliği | Hedef, şekil, düzenleme ve koruma maskeleri | Ana kareyi inceleyip korunan kısım dışındaki alanı onaylama |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | Doğrulanmadı | Doğrulanmadı | Claude Code / Codex | Style Spy ile kurgu analizi ve yeniden oluşturma | Önizlemede kalem | Referans ve kurguyu yan yana karşılaştırma |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | Doğrulanmadı | Doğrulanmadı | Claude Code / Codex / Gemini | Diyalog düzenleme ve stil çıkarma (alfa) | Kareye veya aralığa çizim ve kutu ekleme | Karşılaştırma, kabul, düzeltme veya ret |
| [CNEX Cut](https://www.cnexcut.com/assistant) | Doğrulanmadı | Doğrulanmadı | Claude Desktop / Claude Code (MCP) | Diyalog arama, klip sıralama ve altyazı | — | Değişiklikleri anında görme ve geri alma |
| [Kadr](https://kadr.uk/en/) | Doğrulanmadı | Doğrulanmadı | Claude Code / Codex | Kanal ayarlarıyla otomatik senaryo ve kurgu | — | Dışa aktarmadan önce elle düzenleme |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | Doğrulanmadı | Doğrulanmadı | Claude / Codex (MCP) | Metinden kurgu, sessizlik kesme ve altyazı | — | Tarayıcıda düzenleme ve geri alma |
| [ButterCut](https://buttercut.io/) | Doğrulanmadı | Doğrulanmadı | Claude | Çekimleri sınıflandırma ve kaba kurgu | — | Premiere, Final Cut veya Resolve’da tamamlama |

Ürün adları resmi kaynaklara yönlendirir. “Doğrulanmadı” veya çizgi, özelliğin ilgili kaynakta doğrulanamadığı anlamına gelir. Kontrol tarihi 2027-01-02.

<a id="subscription"></a>

## Neden mevcut aboneliğinizi kullanmalısınız?

Yalnızca kullanıma göre ücretlendirilen API anahtarlarını destekleyen düzenleyicilerde her düzeltme ek ücret getirebilir. **rea-video-gui ile talebi masaüstü yapay zekâ uygulamanıza yapıştırıp sonucu aynı zaman çizelgesinde karşılaştırırsınız.** Kota dahilindeki işler için ek API ücreti ödemezsiniz.

Yerel düzenleme ve karşılaştırma için hesap gerekmez. Abonelik sınırları geçerlidir ve video üretimi ek ücrete tabi olabilir.

### Aboneliğe ödenen dolar başına tahmini API değeri · Örnek planlar 10–77×

Kota tamamen kullanıldığında grafiğe göre her abonelik doları OpenCode Go için 10, Claude Max 5x için 77 dolarlık API kullanımına denk gelir. ChatGPT Plus için oran 15×, Google AI Pro için 21×.

<p align="center">
  <img src="assets/ai-subscription-api-comparison.jpg" width="400" alt="Aboneliğe ödenen dolar başına tahmini API değeri">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

En düşük değer OpenCode Go Plus için 5×. Bazı tahminlerde başka modellerin fiyatları kullanılmıştır. Gerçek düzenleme maliyeti modele ve kullanıma bağlıdır.

<a id="walkthrough"></a>

## Bu talimatı deneyin

**[Örneği indir · ZIP](assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

Videonun altındaki **◎ Göster** aracını seçin ve güneşi daire içine alın. Daire hedefi gösterir, içini boyamanız gerekmez.

**Değiştirilecek öğe** · Güneş　→　**Yeni öğe** · Hilal

> Güneşi hilalle değiştir ve yıldızlar ekle. Teknenin rotasını koru.

[![Göster · Güneş → Hilal · 2–4 s](assets/sketch-tr.png)](assets/sketch-tr.png)

Yalnızca göndereceğiniz katmanı işaretleyip **Aracı isteği** düğmesine basın. Talimatı ve 2–4 saniye aralığını kontrol edip **Düzenleme iste** seçin. Bekleyen değişiklikler sürüm olarak kaydedilir.

[![İsteği incele · Güneş → Hilal · 2–4 s](assets/review-tr.png)](assets/review-tr.png)

**Aracı isteği** → **Düzenleme iste** → **Kopyala**

Aralığı seçin, talimatı yazın ve işaretli katmanları kontrol edin. Talebi ve `request.json` yolunu proje klasörünü okuyabilen masaüstü uygulamasına yapıştırıp gönderin. Yalnızca kopyalamak veri göndermez.

## Kurulum ve başlatma

### Google Flow ile yapay zekâ destekli yeniden yapım için gereken üç beceri

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · Planları ve hareketi analiz ederek `VIDEO.md` oluşturur.
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · Analizi ve talimatları üretim tarifine dönüştürür, ana kare ve klipleri hazırlar.
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · Tarayıcıda tahmini kredi kullanımını kontrol eder ve onayladığınız klipleri Google Flow ile üretip indirir. Ayrı bir Google API anahtarı gerekmez.

Videoyu analiz etmek ve Google Flow ile yeni klipler üretmek için üç beceriyi de belirtilen sırayla kurun. Bunlar olmadan da MP4 dosyalarını yerel olarak açabilir, karşılaştırabilir ve mevcut klipleri birleştirebilirsiniz.

### Yapay zekâ aracısıyla kurulum

```text
https://github.com/foldablezombie/rea-video-gui projesini bilgisayarıma kur.
İşletim sistemime uygun son sürümü, FFmpeg ile FFprobe'u ve aşağıdaki üç beceriyi listedeki sırayla bağımlılıklarıyla birlikte kur. Ücretli üretim başlatmadan kurulumu doğrula.
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

Aracıyı tamamen kapatıp yeniden açın ve üç beceriyi de tanıdığından emin olun.

### Elle kurulum

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases) üzerinden sisteminize uygun arşivi indirin. Tamamını çıkarın ve çalıştırma dosyasını klasörlerle birlikte tutun. [FFmpeg](https://ffmpeg.org/download.html) ile FFprobe’u kurun ve her iki komutu da PATH’e ekleyin.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## Hızlı başlangıç · İkinci planı gece sahnesine çevirin

1. Örnek ZIP arşivini çıkarıp **Daylight** klasörünü uygulama penceresine bırakın. Birden fazla sonuç varsa `Sail.mp4` dosyasını seçip `Aç` düğmesine basın.
2. Soldan **02 Open water** planını seçin. `Sahne` sekmesinde `Aksesuar` ve `Hareket` alanlarını aşağıdaki gibi doldurun.
   - **P1** · Hilal ve yıldızlar
   - **M1** · Teknenin rotasını koru. Sadece ortadaki planı geceye çevir.

   [![Sahne · Open water · 2–4 s · Aksesuar / Hareket](assets/scene-tr.png)](assets/scene-tr.png)

3. `Video/ses değiştir` → `Videoyu değiştir` ile arşivdeki `Night.mp4` dosyasını seçin. `Karşılaştır` görünümünde teknenin iki görüntüde de aynı konumda olduğunu kontrol edin.
4. Talimatları kaydetmek için `Sürümü kaydet` düğmesine basın. MP4 çıktısı için `Video/ses değiştir` → `Oluştur ve denetle` yolunu izleyin.

Altta **Çoklu iz**, videonun üzerinde **Karşılaştır** seçin. Solda orijinal, sağda yeni klip görünür.

![Solda özgün video, sağda kurgu var. Altı saniyelik yolculuğun yalnızca 2 ile 4. saniyeler arasındaki bölümü gece geçiyor.](assets/sail.gif)

*Solda özgün video, sağda kurgu var. Altı saniyelik yolculuğun yalnızca 2 ile 4. saniyeler arasındaki bölümü gece geçiyor. ZIP içindeki Night.mp4 ile yapay zekâya video ürettirmeden deneyebilirsiniz.*

**Örnek denetimi**　960 × 540 · 24 fps · [Denetim raporu](assets/sample/check.json)

144 karenin 48 ile 95 arasındaki bölümü değişti. Görüntü ve ses altışar saniye sürüyor. Kod çözme testi geçti. Örnek sessizdir.

## Neleri değiştirebilirsiniz?

| Amaç | Yöntem |
| --- | --- |
| Tüm videoda başrolü değiştirmek | `Kadro` bölümüne iki adı ve bir referans görseli ekleyerek değişiklik isteyin. |
| Tek bir harekete yön vermek | Aksesuarları P1, hareketi M1 üzerine yazın. Anahtar kareleri K1 üzerinde inceleyin. |
| Yalnızca sesi değiştirmek | `Video/ses değiştir` bölümünden ses ekleyin ve A1 üzerinde aralığın ses düzeyini ayarlayın. |

## Yapay zekâ ajanına aktarma

Tek bir MP4 yeterlidir. [REA Video](https://github.com/JuneYaooo/rea-video) analiziniz varsa `VIDEO.md` ile özgün videonun bulunduğu paketi açın. Yeni klip üretmek için ayrıca [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) kullanabilirsiniz.

| 01 · Analiz | 02 · Talimat | 03 · Üretim | 04 · Kurgu ve denetim |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Kaydettikten sonra `Geçmiş` → `Ajan isteğini kopyala` yolunu izleyin. Kopyalanan yolu aşağıdaki gibi bir istekle gönderin.

> HANDOFF.md ile aynı sürümdeki edit.json dosyasını oku. İkinci plandaki değişiklikleri özetle. Özgün dosyayı koru ve önce iki geçişi ve incelenmemiş anahtar kareleri göster. Dosya yüklemeden veya ücretli üretimden önce onayımı bekle.

Başlangıçta ve klasör açarken sistemin seçim penceresi açılır. Mac’te video ve klasörleri aynı pencereden seçebilirsiniz. Video seçmek, son projelere erişmek, klasör sürüklemek veya kayıt konumunu ayarlamak için başlangıçta iptal edin ya da **▾** düğmesine tıklayın.

Varsayılan olarak becerileri ve yöntemi aracı seçer. Ayarlarda her aşama için beceri atayabilirsiniz. Kısmi düzenleme ve üretim isteklerinde kısa bir talimat ile kapsam, kaynak ve onay koşullarını içeren `request.json` dosyasının yolu kopyalanır.

İsteği masaüstü uygulamasında çalıştırın. `$rea-video` kaynağın tamamını analiz edip inceler. `$capsule-cinema` bu sonuçları kullanır. `complete.json` geldiğinde Analiz bölümünden raporları ve eksik dosyaları kontrol edip ZIP dosyasını kaydedin.

### Yalnızca eskiz değişikliklerini gönderme

**Geçmiş → Değişiklikler → sürüm → Eskiz → Özel istek**

**Özel istek** alanını düzenleyin, **Kopya önizlemesi** ile kontrol edin ve **İsteği kopyala** düğmesine basın. Standart istek, metniniz ve dosya yolu birlikte kopyalanır. Metin her proje ve aşama için yerel olarak saklanır.

```text
{project} · {stage} · {units}
Yalnızca değiştirilen eskizlerin kapsadığı bölümleri düzenle. Çizim tarzını ve karakterleri koru. Önce ana kareleri göster. Google Flow’a yüklemeden veya video üretmeden önce onayımı bekle.
```

### Eskiz çizmeden yazılı talimat verme

Ajanın erişebileceği proje yolunu, zaman aralığını, eylemi, nelerin korunacağını ve önce neyi görmek istediğinizi belirtin.

```text
Remake257 projesinde 20 ile 29. saniyeler arasında bisküvileri şampuan köpüğüyle değiştir. Yavru köpek köpük hazırlasın, Maru da kedinin başına masaj yapsın. Çizim tarzını, karakterleri, kadrajı ve diğer sahneleri koru. Önce ana kareleri göster. Yükleme veya video üretimi için onayımı bekle.
```

**Örnek çıktılar**　[HANDOFF.md](assets/sample/tr/HANDOFF.md) · [edit.json](assets/sample/tr/edit.json) · [remake/intent.yaml](assets/sample/tr/remake/intent.yaml)

Dosya yolları kısaltılmıştır. Üretimde kendi kaydettiğiniz dosyaları kullanın.

## Düzenleme araçları ve kısayollar

### Hızlı işlemler `⌘K / Ctrl+K`

Ayarlar, oyuncular, gelişmiş yapım ve geçmiş için **☰** menüsünü açın. Soldan bir katman seçin, videonun altındaki araçlarla işaretleyin ve talimatı sağa yazın. Uygulamak veya iptal etmek için **•••** menüsünü açın.

**Sürümü kaydet** `⌘S / Ctrl+S` · ☑ **Aracı isteği** → `request.json` · **İstekler ve sonuçlar**

**Tüm aralık** · Toplu seçim geçerli videoyla eşleşen katmanları ekler. Diğer videoların katmanlarını tek tek seçip kopyalamadan önce onaylayın. Gelen sonucu karşılaştırmak için aynı isteği yeniden açın.

**⚙ Tercihler** · macOS `⌘,` · Windows / Linux `Ctrl+,` · Genel · Arayüz dili · Klavye kısayolları · Eskiz · Zaman çizelgesi · Aracı talimatları

Proje tek bir çizim alanında açılır. Film şeridinde sürükleyerek aralığı seçin. **D** kalemi seçer, **Esc** çizgileri silmeden aracı bırakır. Katmana dönmek için karta tıklayın. Seçilen değişiklikleri uyguladıktan veya kopyaladıktan sonra çizmeye devam edebilirsiniz. İptal yalnızca son uygulamadan sonraki değişiklikleri siler.

REA analizini görmek için G kanalında bir birim seçin. Yapım bölümünde modeli ve tarifi belirleyip Dry Run ile değişiklikleri denetleyin. İlk ve son kareleri ayrı ayrı ayarlayın.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Yerel denetim](../AGENTS.md)** · Etkinleştir → Oturum kimliğini kopyala<br>
Bu bilgisayardaki bir ajan geçerli projenin karelerini ve düzenleme durumunu okuyabilir, eskizleri düzenleyip kaydedebilir. Elle müdahale otomasyonu duraklatır. Proje değiştiğinde veya 15 dakika istek gelmediğinde oturum sona erer.

**İstekler ve sonuçlar** bölümünde farklı karelerdeki katmanları birleştirin veya yalnızca metin girin. Seçili plan öğelerini içe aktarın, sonuçları karşılaştırıp onaylayın ya da reddedin. Önceki durumu geçmişten geri yükleyin. [rea.plan/1 · JSON](assets/sample/review-plan.json)

## Sık sorulan sorular

### Yazdığım metin MP4 dosyasını neden değiştirmedi?

Metin ve anahtar kareler üretim talimatı olarak kaydedilir. Uygulama video üretmez ve dosya yüklemez. Görüntüyü değiştirmek için yeni klibi ekleyin.

### Klasörü sürükleyince kopya oluşur mu?

0.4.10 masaüstü uygulaması özgün klasörü açar. Tarayıcı bırakılan dosyaları `imports/` içine kopyalar. Özgün klasör için `Göz at…` düğmesini kullanın.

### Kurguya nasıl devam ederim?

Aynı kaynağı ve kayıt konumunu açın. 0.1 kopyaları için `imports/` içindeki klasörü seçin. JSON yalnızca bağlantıları içerdiğinden ekleri saklayın.

### Neden tek plan görüyorum?

Kesme bilgisi yoksa video tek plan olarak açılır. Aralığı elle seçin veya örnekteki gibi `timeline.json` dosyasını videonun yanına koyun.

### Bir sorunu nasıl araştırabilirim?

Başlatıcıyı `--self-test` ile çalıştırın. Hata bildirirken sistemi, sürümü, adımları ve hata iletisini ekleyin. Kişisel yolları ve yerel sunucu adresini kaldırın.

---

**[Kısayollar, depolama ve derleme](guides/tr.md)** · [Üçüncü taraf bileşenler](../THIRD_PARTY.md)

`Sürümü kaydet`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang tr` · `--project` · `--self-test` · `--no-browser`
