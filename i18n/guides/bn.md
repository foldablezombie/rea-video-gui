# rea-video-gui 0.2 · ব্যবহারবিধি

[← README](../README_bn.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · **বাংলা** · [Türkçe](tr.md)

নিজের কম্পিউটারে ভিডিও ও REA Video বিশ্লেষণ সম্পাদনা করে এজেন্টের জন্য শট অনুযায়ী নির্দেশনা রাখুন। প্যাকেজে Python, Pillow, PyYAML আছে। অ্যাকাউন্ট, API কী, REA Video বা Capsule Cinema ইনস্টল করার প্রয়োজন নেই।

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2) থেকে আপনার সিস্টেমের জন্য আর্কাইভটি ডাউনলোড করে পুরোটা আনজিপ করুন। চালু করার ফাইল ও সব ফোল্ডার একসঙ্গে রাখুন। FFprobe সহ [FFmpeg](https://ffmpeg.org/download.html) ইনস্টল করে দুটি কমান্ডই PATH-এ যোগ করুন।

## শুরু

পুরো প্যাকেজটি একই কাঠামোয় আনজিপ করুন। সম্পাদক আলাদা Tauri 2 উইন্ডোতে খুলবে।

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

বন্ধ করার আগে সংরক্ষণ করে **⏻** চাপুন। Mac-এ Dock আইকনে ক্লিক করলে উইন্ডোটি ফিরে আসে।

প্রতি বার চালুর সময় ব্রাউজারের পছন্দের তালিকার প্রথম সমর্থিত ভাষা ব্যবহৃত হয়। pt-BR হলে পর্তুগিজ ও zh-TW হলে সরলীকৃত চীনা আসে। শনাক্ত করা না গেলে ইংরেজি দেখায়। ভাষা বদল বা স্বয়ংক্রিয় নির্বাচন করার আগে সংরক্ষণ করুন। এই পছন্দ বর্তমান ট্যাব ও নতুন নির্দেশনায় প্রযোজ্য। লেখা ও আগের বিশ্লেষণ অক্ষত থাকে।

## প্রকল্প খুলুন

প্রথম পর্দা বা ফোল্ডার খোলার উইন্ডোতে ফোল্ডার ছাড়ুন। অ্যাপ কপি ছাড়াই মূল ফোল্ডার খোলে। একাধিক ফল পেলে একটি বেছে চাপুন **খুলুন**।

ইতিহাস পেতে একই উৎস ও সংরক্ষণের স্থান ব্যবহার করুন। ব্রাউজারে ছাড়লে ফাইল `imports/`-এ কপি হয়। আলাদা ইতিহাসের জন্য পুরোনো কপি রেখে দিন।

- MP4, MOV, M4V ও WebM চালানো ব্রাউজারের ওপর নির্ভর করে। H.264 ও AAC সহ MP4 ভালো। শট তথ্য ছাড়া পুরো ভিডিও এক শট।
- REA-র জন্য সংস্করণ ১-এর `VIDEO.md` বা `package/VIDEO.md` ও মূল ভিডিও দরকার। `video/shots/01.md` অথবা মানানসই `work/ref.json` এবং `remake/intent.yaml` পড়া হয়। বিকল্প ভিত্তি ভিডিওর রেজোলিউশন, ফ্রেম রেট ও সংখ্যা মিলতে হবে।
- অনুসন্ধানের ক্রম `output/flow`, `flow`, `out`, `output`। ভিডিওর পাশের `timeline.json`-এ সেকেন্ডে `start` ও `duration` সহ শট তালিকা থাকতে পারে। মোট সময় মিলতে হবে।

## সম্পাদনা ও রপ্তানি

1. `সেটিংস` থেকে ১৫টি উপাদান রাখা, বদলানো বা সরানোর সিদ্ধান্ত নিন। পরিবর্তন লিখুন। `চরিত্র`-এ পুরোনো ও নতুন নাম এবং নমুনা দিন।
2. শট বাছুন বা টেনে অংশ চিহ্নিত করুন। `দৃশ্য`-এ চরিত্র, উপকরণ, কাজ, সংলাপ ও শব্দপ্রভাব লিখুন। উদাহরণ হিসেবে ২ থেকে ৪ সেকেন্ডে চরিত্র দুই হাতে সাবানের ফেনা তুলে নিচ্ছে।
3. `কীফ্রেম` যাচাই করে অবস্থা দিন। `প্রম্পট` থেকে ছবি ও ভিডিওর প্রম্পট কপি করুন। পাশাপাশি, ওয়াইপ বা ওভারলে দিয়ে তুলনা করুন। `নির্দেশনা সংরক্ষণ` চাপুন। অ্যাপ ফাইল আপলোড করে না বা তৈরির পরিষেবা ডাকে না।
4. `মিডিয়া` থেকে ছবি ও শব্দ আলাদা বদলান, ভলিউম ঠিক করে `অংশটি MP4 হিসেবে নিন` বা `রেন্ডার ও যাচাই` চাপুন। MP4-এ শুধু আসল মিডিয়ার সম্পাদনা দেখা যায়। PNG/JPG, MP4/MOV বা WAV/MP3/M4A প্রতি ফাইল সর্বোচ্চ ১৫০ MB। ছোট ক্লিপ শেষ ফ্রেম বা নীরবতা দিয়ে পূরণ হয়। ফ্রেম, আকার, গতি, শব্দের দৈর্ঘ্য ও ডিকোডিং যাচাই করা হয়।

### টাইমলাইন · কীবোর্ড শর্টকাট

সময় মিনিট, সেকেন্ড ও ফ্রেমে দেখায়। শেষ ফ্রেম বাদ। R শুধু পড়ার জন্য। ব্লক টেনে সরান, প্রান্ত টেনে কাটুন। এক ট্র্যাকে ক্লিপ ওভারল্যাপ করা যায় না। লক সম্পাদনা আটকায়। নিষ্ক্রিয় ট্র্যাক নির্দেশনা ও রেন্ডারে থাকে না।

**R** মূল REA · **V1** ভিডিও · **C1** চরিত্র · **P1** উপকরণ · **M1** কাজ · **K1** কীফ্রেম · **T1** সংলাপ · **S1** শব্দপ্রভাব · **A1** অডিও

| সম্পাদনা | Windows / Linux | macOS |
| --- | --- | --- |
| চালান / থামান | Space | Space |
| আগের / পরের ফ্রেম | ← → | ← → |
| পেছনে / থামান / চালান | J K L | J K L |
| প্রথম / শেষ ফ্রেম | I O | I O |
| নির্বাচিত অংশ চালান | / | / |
| ভাগ | Ctrl+B | ⌘B |
| নকল | Ctrl+D | ⌘D |
| পূর্বাবস্থা | Ctrl+Z | ⌘Z |
| পুনরায় | Ctrl+Shift+Z | ⇧⌘Z |
| নির্দেশনা সংরক্ষণ | Ctrl+S | ⌘S |
| ব্লক মুছুন | Delete / Backspace | Delete / Backspace |
| প্রান্তে স্ন্যাপ | S | S |
| বড় / ছোট | + / − | + / − |
| মানান | 0 | 0 |
| কীবোর্ড শর্টকাট | Shift+/ | Shift+/ |

লেখার ঘর থেকে বের হতে Esc চাপুন। J বা L বারবার চাপলে সর্বোচ্চ ৪× গতি হয়। টানার সময় Alt বা Option ধরে স্ন্যাপ এড়ান।

## ইতিহাস

সর্বশেষ সংস্করণ পেতে একই উৎস ও সংরক্ষণের স্থান খুলুন। ডিফল্ট `projects/<id>`, নিজের বাছা স্থানে `rea-video-gui/<id>`। ইতিহাস সরানো হয় না। JSON শুধু উল্লেখ রাখে বলে মূল ফাইল ও সংযুক্তি সংরক্ষণ করুন।

| OS | সংরক্ষণের স্থান |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

এজেন্টকে সর্বশেষ `HANDOFF.md` দিন। প্রতি `exports/<version>/`-এ নির্দেশনা, `edit.json` এবং swaps ও adapt সহ `remake/intent.yaml` থাকে। `adapt.at` শুরুর সময়। শেষ ও ফ্রেম সীমা edit.json-এ। নতুন কাজ ওই অংশে শুরু হওয়া পুরোনো কাজ প্রতিস্থাপন করে। সংযুক্তি `assets/` এবং MP4 ও যাচাই JSON `renders/`-এ থাকে।

`ইতিহাস` থেকে আগের সংস্করণ বা JSON খুলুন। সংরক্ষণে নতুন সংস্করণ হয়। অন্য উইন্ডো আগে সংরক্ষণ করলে রিলোডের আগে JSON নামান।

`JSON নামান` → `downloads/` · 0.2

## REA Video দিয়ে বিশ্লেষণ থেকে Capsule Cinema দিয়ে সম্পাদনা

![১১ নম্বর শটের পাশাপাশি তুলনা, REA বিশ্লেষণ ও মাল্টিট্র্যাক টাইমলাইন](../assets/editor.png)

*v0.1* · বাঁ দিকে শট বেছে ডান দিকে REA বিশ্লেষণ পড়ুন। মাঝখানে ছবি তুলনা করুন এবং নিচের ট্র্যাকে পরিবর্তনের সময়সীমা ঠিক করুন।

1. [REA Video](https://github.com/JuneYaooo/rea-video) পরিবেশে `rea-video decompose ref.mp4 -o episode/package --lang en` চালান। বিশ্লেষণ আগে থেকে থাকলে `episode` খুলে REA Video বাছুন। `VIDEO.md`, সংশ্লিষ্ট মূল ভিডিও, `video/shots/` ও `breakdown.json` একসঙ্গে রাখুন।
2. আঁকার ধরন, ফ্রেমের বিন্যাস ও সম্পাদনার ছন্দ বজায় রাখুন। পুরো ভিডিওতে চরিত্র বদলাতে `swaps` ব্যবহার করুন। ২০ থেকে ২৯ সেকেন্ডে P1 ট্র্যাকে বিস্কুটের বদলে শ্যাম্পুর ফেনা দিন। M1 ট্র্যাকে লিখুন যে কুকুরছানাটি ফেনা এগিয়ে দেয় আর ভেড়াটি বিড়ালের মাথায় আলতো করে মালিশ করে। K1 ট্র্যাকে ভঙ্গি মিলিয়ে দেখুন।
3. **নির্দেশনা সংরক্ষণ** করে **ইতিহাস → অনুরোধ কপি করুন** বাছুন। এজেন্টকে `HANDOFF.md` ও বিশ্লেষণের ফোল্ডারের পাথ দিন। আগে মূল ফ্রেমের পরিকল্পনা ও মডেল কলের সংখ্যা দেখতে চান বলে জানান। `adapt.at` শুরুর সময় দেখায়। শেষ সীমার জন্য একই সংস্করণের `edit.json` দেখুন।

নিজে করতে চাইলে পুরো বিশ্লেষণ প্যাকেজটি নতুন ফোল্ডারে কপি করুন। [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)-এর মূল ফোল্ডারে Python 3.12 পরিবেশ সক্রিয় করে PATH-এ `rea-video` রাখুন। macOS বা Linux-এ `PKG` হিসেবে কপি করা `VIDEO.md` যে ফোল্ডারে আছে তার পাথ দিন।

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

`brief/remake_brief.md` ও `brief/recipe_options.md` দেখুন। সাধারণ পদ্ধতিতে রপ্তানি করা `remake/intent.yaml` থেকে পরিবর্তনগুলো `$PKG/remake/intent.yaml` ফাইলে যোগ করুন এবং ছবির পাথ যাচাই করুন। এডিটর মূল বিশ্লেষণ অপরিবর্তিত রাখে।

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` শুধু কাজের তালিকা দেখায়। একটি ইউনিটে একাধিক শট থাকতে পারে। কাজের পরিধি ও খরচ অনুমোদনের পরেই এই অপশনের বদলে `--only G2` এর মতো প্রকৃত আইডি দিয়ে একটি ইউনিট পরীক্ষা করুন। তৈরি ক্লিপ থাকলে `remake/mine.json` ফাইলে মূল শট নম্বর ও ফাইলের পূর্ণ পাথ দিন।

```sh
python scripts/remake_reference.py assemble "$PKG"
```

`remake/status.md` থেকে কোথায় মূল শট রয়ে গেছে দেখুন। `remake/compare.mp4` দিয়ে দৃশ্যের সংযোগ এবং `remake/remake.mp4` দিয়ে মূল অডিও পরীক্ষা করুন।

## সোর্স, কমান্ড ও বিল্ড

সোর্সের মূল ফোল্ডারে Python 3.12, FFmpeg ও FFprobe ব্যবহার করুন। বিকল্পগুলো হল `--version`, `--self-test` (ভিডিও ও HTTP), `--lang` (এই বার), `--project "/absolute/path"` (একটি ফল) ও `--no-browser` (URL দেখায়)। Mac-এ `rea-video-gui.app/Contents/MacOS/rea-video-gui` চালান। ডেটার স্থান `REA_GUI_DATA`, অনুবাদ `app/locales.json`।

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang bn
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

স্থিতিশীল Rust ও [Tauri-এর প্রয়োজনীয় উপকরণ](https://v2.tauri.app/start/prerequisites/) ইনস্টল করে লক্ষ্য সিস্টেমে বিল্ড করুন।

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
