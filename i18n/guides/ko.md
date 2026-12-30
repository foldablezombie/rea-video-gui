# rea-video-gui 0.2 · 사용 가이드

[← README](../README_ko.md)

[English](en.md) · **한국어** · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

REA Video의 분석 자료와 일반 영상을 편집하고, 구간별 연출 지시를 저장하는 로컬 편집기입니다. 실행 파일이 컴퓨터 안에서 편집 서버를 시작하고 Tauri 2 기반 전용 창을 엽니다. 앱에는 Python, Pillow, PyYAML이 포함됩니다. 계정, API 키, 유료 서비스, REA Video 또는 Capsule Cinema 설치가 필요 없습니다.

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2)에서 운영체제에 맞는 압축 파일을 받아 전부 풀고, 실행 파일과 동봉된 폴더를 함께 두세요. [FFmpeg](https://ffmpeg.org/download.html)를 설치하고 터미널에서 `ffmpeg`와 `ffprobe`를 모두 실행할 수 있도록 PATH를 설정하세요.

## 시작하기

1. 운영체제와 CPU에 맞는 배포 파일을 골라 **폴더 전체를 압축 해제**하세요. 소스 ZIP은 개발용입니다.
2. 아래 실행 파일을 열고 앱 창에서 편집하세요. 실행 파일과 동봉된 폴더를 함께 보관하세요.
3. 기본값은 **자동 감지**입니다. 앱 내 웹뷰가 보내는 선호 언어 목록에서 지원되는 언어를 우선순위에 따라 고릅니다. 지역 코드가 있는 `pt-BR`은 포르투갈어로, `zh-TW`는 지원하는 중국어 간체로 표시합니다. 감지할 수 없거나 지원되는 언어가 없으면 **영어**로 표시합니다. 새로 실행하면 이전 선택보다 웹뷰 선호 언어를 먼저 적용합니다. 폴더 창이나 상단 메뉴에서 직접 고른 언어는 현재 창에서만 적용됩니다. **자동 감지**를 다시 고르면 웹뷰 설정을 따릅니다. 편집 중에는 먼저 저장하세요. 새로 저장하는 작업지시서에도 선택한 언어가 적용됩니다. 직접 입력한 문구와 기존 분석 결과는 그대로 유지됩니다.
4. 종료 전에 **에이전트용 저장**을 누르세요. 창을 닫거나 전원 버튼 **⏻**을 누르면 전용 편집 서버도 종료됩니다.

| 운영체제 | 배포 파일 | 실행 방법 |
|---|---|---|
| Windows x64 | rea-video-gui-0.2-windows-x64.zip | 압축을 풀고 `rea-video-gui.exe`를 더블클릭합니다. WebView2 런타임이 필요합니다. |
| macOS Apple Silicon 전용 (ARM64) | rea-video-gui-0.2-macos-arm64.zip | M 시리즈 Mac에서 압축을 풀고 Finder에서 `rea-video-gui.app`을 엽니다. |
| Linux x64 | rea-video-gui-0.2-linux-x64.tar.gz | WebKitGTK 4.1과 GStreamer 미디어 코덱이 있는 glibc 기반 데스크톱에서 아래 명령으로 실행합니다. |

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

**Mac**에서 창을 최소화했다면 Dock에서 앱 아이콘을 클릭하세요. 앱을 종료한 뒤에는 같은 원본과 저장 위치를 열어 저장한 내용을 이어서 편집할 수 있습니다.

**브라우저 모드**도 사용할 수 있습니다. 터미널에서 실행 파일에 `--no-browser`를 붙이고 출력된 로컬 주소 전체를 브라우저에 여세요. 이 주소는 공유하지 마세요. 서버를 종료하려면 전원 버튼이나 Ctrl+C를 사용하세요. Windows 패키지는 서명되지 않았고 macOS 앱에는 로컬 서명만 있습니다.

## 첫 프로젝트 편집

1. 시작 화면 또는 **폴더 열기** 창으로 폴더 하나를 끌어놓습니다. 앱은 후보가 하나면 바로 열고, 여러 개면 목록을 보여 줍니다. 목록에서 원하는 프로젝트나 영상을 골라 **열기**를 누르세요. 경로를 붙여 넣고 **목록 확인**을 누르거나 **폴더 선택…**을 이용해도 됩니다.
2. 상단 **전체 설정**에서 그림체, 배경, 소품 등 15개 요소의 유지·변경·제거를 정합니다. 변경할 때는 원하는 결과를 한 줄로 적습니다. **배역표**에 교체 전후 이름과 참조 이미지를 등록합니다.
3. 왼쪽 원본 컷을 클릭하거나 하단의 빈 트랙을 드래그해 구간을 선택합니다. 오른쪽 **장면**에서 배역, 소품, 동작, 대사, 효과음을 입력합니다. 예를 들어 2~4초의 소품에 ‘비누 거품’, 동작에 ‘두 손으로 거품을 둥글게 모은다’를 입력합니다.
4. **키프레임**에서 검토할 그림과 상태를 지정합니다. **AI 지시**에서 이미지·영상 프롬프트를 편집하고 복사할 수 있습니다. 중앙 뷰어에서 원본, 편집본, 좌우 비교, 와이프, 겹치기를 확인합니다.
5. **에이전트용 저장**을 누릅니다. **저장 기록**에서 작업지시서, 저장 폴더, 이전 버전, JSON 내보내기와 불러오기를 확인합니다. 에이전트를 사용할 경우 최신 `HANDOFF.md` 경로를 전달합니다.
6. 영상이나 음원을 실제로 교체할 때는 **미디어**에서 파일을 선택하고 음량을 조정한 뒤 **구간 MP4 추출** 또는 **전체 조립 · 자동 검수**를 실행합니다. 프레임 수, 해상도, 재생 속도, 오디오 길이와 디코딩을 확인합니다.

텍스트와 키프레임은 제작 지시로 저장됩니다. MP4 출력에는 실제 영상·음원 편집만 반영됩니다. 앱에서 생성 모델을 호출하거나 외부로 파일을 업로드하지 않습니다.

### 폴더 끌어놓기와 저장 기록

**0.2 데스크톱 앱**은 운영체제에서 받은 폴더의 원본 경로를 사용합니다. 영상·분석 자료를 `imports/`로 복사하지 않습니다. **폴더 선택…**과 동일한 원본 및 저장 위치를 사용하면 기존 기록이 열립니다. 저장 위치를 직접 정하려면 드래그하기 전에 **저장 위치**를 펼쳐 선택하세요. 편집 중 다른 프로젝트를 열면 저장하지 않은 변경 내용을 버릴지 묻습니다.

**0.1의 기존 사본**은 그대로 남습니다. 사본에서 편집한 기록을 열려면 데이터 폴더 아래 `imports/`에서 해당 사본을 골라 기존 저장 위치와 함께 여세요. 원본의 기록과 자동으로 합쳐지지는 않습니다. 별도로 실행한 일반 브라우저 모드에서는 브라우저의 경로 제한 때문에 드래그한 자료를 계속 로컬 사본으로 불러옵니다. 브라우저에서 원본을 열려면 **폴더 선택…**을 사용하세요.

### 입력 폴더

- **일반 영상**은 MP4, MOV, M4V, WebM을 검색합니다. 재생은 브라우저 코덱에 따라 달라집니다. H.264 영상과 AAC 음성을 담은 MP4를 권장합니다. 컷 정보가 없으면 영상 전체를 한 컷으로 엽니다.
- **REA Video**는 폴더 안의 `VIDEO.md` 또는 `package/VIDEO.md` 버전 1과 해당 원본이 필요합니다. 컷은 `video/shots/01.md` 형식의 파일 또는 일치하는 `work/ref.json`에서 읽습니다. `remake/intent.yaml`의 기존 교체·동작 지시도 읽습니다. 상단의 기준 영상 메뉴에서 해상도, 프레임 속도, 전체 프레임 수가 맞는 출력물을 선택할 수 있습니다.
- **기존 출력물**은 `output/flow`, `flow`, `out`, `output` 순으로 영상이 있는 폴더를 찾습니다. 영상 옆의 `timeline.json`이 초 단위 `start`, `duration`을 가진 배열이고 전체 길이가 맞으면 컷 목록으로 사용합니다.
- **첨부 파일**은 이미지 PNG·JPG, 대체 영상 MP4·MOV, 음원 WAV·MP3·M4A를 지원합니다. 파일당 150 MB까지 등록합니다. 교체 영상은 화면만, 음원은 소리만 바꿉니다. 짧은 영상은 마지막 프레임으로, 짧은 소리는 무음으로 채웁니다.

### 타임라인과 단축키

R은 읽기 전용 원본입니다. V1 영상, C1 배역, P1 소품, M1 동작, K1 키프레임, T1 대사, S1 효과음, A1 음원을 따로 편집합니다. 같은 트랙의 클립은 겹칠 수 없습니다. 트랙 잠금은 편집을 방지하고 비활성화는 해당 트랙을 결과에서 제외합니다. 시간 표시는 분·초·프레임입니다. 구간의 마지막 프레임 번호는 포함하지 않습니다.

| 작업 | Windows 및 Linux | macOS |
|---|---|---|
| 재생·일시정지, 한 프레임 이동 | Space, ← → | 동일 |
| 역재생·정지·정재생 | J K L | 동일 |
| 구간 시작·종료, 구간 재생 | I O, / | 동일 |
| 분할, 복제 | Ctrl+B, Ctrl+D | ⌘B, ⌘D |
| 실행 취소, 다시 실행 | Ctrl+Z, Ctrl+Shift+Z | ⌘Z, ⇧⌘Z |
| 저장 | Ctrl+S | ⌘S |
| 삭제, 스냅, 확대·축소, 전체 보기 | Delete 또는 Backspace, S, + 또는 −, 0 | 동일 |
| 단축키 도움말 | Shift+/ | 동일 |

Esc로 텍스트 입력을 마친 뒤 단축키를 사용하세요. J 또는 L을 반복해서 누르면 최대 4배속으로 재생합니다. Alt 또는 Option을 누른 채 드래그하면 스냅을 잠시 끌 수 있습니다.

## 저장과 복구

같은 원본 경로와 저장 위치를 다시 열면 최근 저장본을 불러옵니다. 원본 경로나 내용이 달라지면 별도 프로젝트로 인식할 수 있습니다. 원본과 첨부 파일을 함께 보관하세요. JSON 파일에는 첨부 파일 자체가 포함되지 않습니다.

| 시스템 | 기본 데이터 폴더 |
|---|---|
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` 또는 `~/.local/share/rea-video-gui` |

기본 저장 경로는 데이터 폴더 아래 `projects/<id>`입니다. 직접 지정하면 선택한 폴더 아래 `rea-video-gui/<id>`를 사용합니다. 이전 기록이 자동으로 이동되지는 않습니다.

```text
HANDOFF.md                       최신 작업지시서
exports/<version>/HANDOFF.md     버전별 지시서
exports/<version>/edit.json      트랙, 구간, 검토 상태 및 첨부 참조
exports/<version>/remake/intent.yaml
                                 REA용 swaps 및 adapt 사본
assets/                          등록한 자료
renders/                         출력 MP4 및 검수 JSON
```

`adapt.at`은 시작 시각입니다. 종료 시각과 정확한 프레임은 `edit.json`에 남습니다. 기존 동작 지시 중 새 동작 구간 안에서 시작한 항목은 사본에서 교체됩니다. 이전 버전 열기 후 저장하면 새 버전이 추가됩니다. 같은 프로젝트를 여러 창에서 열었다면 다른 창에서 저장한 뒤에는 JSON을 별도 보관하고 새로고침하세요.

**현재 JSON 내려받기**를 누르면 앱은 프로젝트 데이터 폴더의 `downloads/`에 현재 편집 상태를 새 JSON 파일로 저장하고 경로를 표시합니다. 기존 작업지시서와 저장 버전은 바뀌지 않습니다.

## REA Video 분석에서 Capsule Cinema 조립까지

![REA 원본 컷 11을 선택한 편집기. 왼쪽에 컷 목록, 중앙에 좌우 비교 화면, 오른쪽에 REA 분석, 아래에 멀티트랙 타임라인이 보입니다.](../assets/editor.png)

*0.1 화면 예시* · 스크린샷의 11번 컷을 선택하면 오른쪽 **REA** 탭에서 분석 내용을 읽을 수 있습니다. 중앙 **좌우 비교**에서 교체 전후를 확인하고 아래 트랙에서 변경 구간을 지정합니다.

[REA Video](https://github.com/JuneYaooo/rea-video)는 원본의 컷과 타이밍을 분석합니다. **rea-video-gui**에서 바꿀 내용을 정하면 에이전트나 작업자가 저장한 파일을 [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)에 전달해 제작과 검수를 진행합니다. 세 도구는 로컬 파일을 통해 연결됩니다. GUI에서 저장해도 원본 분석 폴더는 바뀌지 않으며 생성 작업도 시작되지 않습니다.

### 1. 분석 패키지를 열고 20~29초만 수정하기

1. **분석 결과가 있으면 재사용합니다.** `Remake257/package/VIDEO.md`가 있다면 **폴더 선택…**으로 `Remake257`을 열고 목록에서 **REA Video**를 선택하세요. 처음이라면 REA Video가 설치된 환경에서 `rea-video decompose ref.mp4 -o episode/package --lang en`을 실행하고 컷 경계를 검토합니다. `VIDEO.md` 옆에 `source.file`과 일치하는 원본을 두고 `video/shots/`와 `breakdown.json`을 보관합니다.
2. **전체 설정**에서 그림체·구도·편집 리듬을 유지합니다. 전편에 적용할 교체만 **배역표**에 등록하세요. 예를 들어 주인공을 마루양으로 바꾸고 참조 이미지를 첨부합니다. 20~29초에만 바꿀 소품은 해당 구간에 직접 적습니다.
3. **P1 소품**과 **M1 동작**에 같은 구간을 만듭니다. 소품에는 ‘과자 대신 샴푸 거품’, 동작에는 ‘강아지가 거품을 건네고 마루양이 고양이의 두피를 부드럽게 마사지한다’를 입력합니다. **K1 키프레임**에서 시작 자세와 손 위치를 확인하고 **에이전트용 저장**을 누릅니다.
4. **저장 기록 → 에이전트 요청문 복사**를 누르면 `HANDOFF.md` 경로가 포함된 요청문을 얻을 수 있습니다. 지시서에 적힌 같은 버전의 `edit.json`과 `remake/intent.yaml`을 사용하세요. `swaps`는 전역 교체, `adapt.at`은 원본 기준 시작 초입니다. 프레임에 맞추면 20초가 19.986633초처럼 기록될 수 있습니다. 정확한 끝은 `edit.json`의 종료 프레임 직전입니다.

**에이전트에게 보낼 예시** · 대괄호 부분을 실제 경로로 바꾸세요.

> [HANDOFF.md 경로]와 [분석 패키지 경로]를 읽고 원본을 보존한 채 사본에서 작업해 줘. 배역표는 전편에 적용하고 거품과 마사지 동작은 edit.json의 지정 구간에만 적용해 줘. 해당 컷과 앞뒤 연결을 검토한 뒤 키프레임 검토안, 생성 단위와 예상 호출 수를 보여 줘. 파일 업로드와 유료 생성은 승인 전까지 보류해 줘.

### 2. 작업 사본에서 계획 확인하기

직접 진행하려면 `rea-video`를 PATH에 추가하고 Capsule Cinema 설치 폴더에서 Python 3.12 가상환경을 활성화합니다. 아래 예시는 macOS·Linux 셸용입니다. **분석 패키지 전체를 새 작업 폴더에 복사**하고 `PKG`를 그 사본의 `VIDEO.md`가 있는 폴더로 바꾸세요. GUI의 `exports/`에는 원본 영상과 분석 데이터가 없습니다.

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

`brief/remake_brief.md`에서 준비할 자료와 확인이 필요한 컷을 검토하고 `brief/recipe_options.md`에서 맞는 제작 방식을 찾습니다. 아래는 범용 제작 절차입니다.

- GUI에서 저장한 버전의 `remake/intent.yaml`과 사본의 `$PKG/remake/intent.yaml`을 비교합니다. 사본에 파일이 없으면 해당 경로로 복사하세요. 이미 있으면 `swaps`, `adapt`, `notes`를 반영하고 모델 설정과 참조 이미지 경로를 확인합니다. **GUI에서 저장한 YAML만으로는 제작 요청이 실행되지 않습니다.**
- `rea-video plan`에서 오류가 나면 먼저 해당 단위의 참조 수와 길이를 조정하세요. 영상 참조가 필요 없는 경우에만 첫 줄을 `rea-video plan "$PKG" --video-ref none &&`로 바꿉니다. 이 옵션은 원본 영상을 모델의 동작 참고 자료에서 제외합니다.

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`prepare`는 `remake/jobs.json`과 `remake/handoff.json`을 만듭니다. `--dry-run`은 모델을 호출하지 않고 작업 목록을 보여 줍니다. 컷 여러 개가 한 생성 단위에 묶일 수 있으므로 **20~29초를 선택해도 다른 구간이 작업 목록에 포함될 수 있습니다.** 대상 컷과 단위 ID를 대조하세요. 호출 수는 가격이 아닙니다.

### 3. 클립을 반영하고 검수하기

- **이미 만든 클립이 있다면** GUI의 **미디어**에서 해당 구간에 연결하고 **전체 조립 · 자동 검수**를 실행하면 됩니다. Capsule Cinema에서 조립할 때는 `$PKG/remake/mine.json`에 원본 컷 번호와 절대 경로를 적습니다. 예를 들어 11번 컷 하나를 교체하는 형식은 `{"results":{"11":{"video":"/media/shot-11.mp4"}}}`입니다.
- **새로 생성한다면** 사용할 모델, 비용과 외부 전송 범위를 확인하고 승인을 받습니다. 승인 후에만 `run` 명령에서 `--dry-run`을 `--only G2`처럼 실제 대상 단위 ID로 바꿔 한 단위를 먼저 검토합니다. 나머지도 승인된 단위만 실행하세요.
- **Capsule Cinema로 조립할 때** 아래 명령을 실행합니다. `remake/status.md`에서 원본이 대신 들어간 미완성 컷을 찾고 `remake/compare.mp4`에서 표정·손·거품과 구간 전후의 연결을 확인합니다. `remake/remake.mp4`는 원본 오디오를 사용하므로 대사와 효과음도 따로 확인하세요.

```sh
python scripts/remake_reference.py assemble "$PKG"
```

## 개발 및 빌드

소스에서 실행할 때는 Python 3.12 및 FFmpeg·FFprobe가 필요합니다. 아래 명령은 프로젝트 루트에서 실행합니다. Windows는 가상환경의 `Scripts\python.exe`를 사용할 수 있습니다.

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang ko
```

실행 파일과 `app/launch.py` 모두 다음 옵션을 받습니다. macOS의 명령행 실행 파일은 `rea-video-gui.app/Contents/MacOS/rea-video-gui`입니다.

| 옵션 | 동작 |
|---|---|
| `--version` | 버전 확인 |
| `--self-test` | 1초짜리 합성 영상 생성, 스트림 확인, 로컬 HTTP 응답 검사 후 종료 |
| `--lang auto` | 브라우저 언어로 시작 |
| `--lang ko`, `en`, `ja`, `zh`, `ru`, `es`, `pt`, `fr`, `de`, `vi`, `bn`, `tr` | 해당 실행의 시작 언어 지정 |
| `--project "/absolute/path"` | 후보가 하나인 폴더 바로 열기 |
| `--no-browser` | 브라우저 자동 실행 생략 |

`REA_GUI_DATA` 환경 변수로 데이터 폴더를 지정할 수 있습니다. 번역은 `app/locales.json`에서 관리합니다. 이전 편집 데이터와 호환되도록 일부 내부 필드 값은 한국어로 유지합니다.

배포판은 대상 운영체제와 CPU에서 직접 빌드합니다. Python 3.12, curl, 안정 버전의 Rust와 Cargo, [Tauri 운영체제별 빌드 도구](https://v2.tauri.app/start/prerequisites/)를 설치하세요. macOS는 Apple Silicon만 지원합니다. 아래 세 명령 중 현재 시스템에 해당하는 한 줄만 실행하세요. Python으로 `app/launch.py`만 실행하면 브라우저 모드로 시작합니다.

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

첫 빌드에서는 `packaging/dependencies.json`에 고정된 공개 패키지를 다운로드하고 해시를 확인합니다. 빌드는 `builds/`에 생성됩니다. `--no-archive`는 실행 폴더만 생성하고, `--refresh`는 이미 빌드한 런타임을 재사용해 앱 코드와 문서를 갱신합니다. 런처 또는 의존성이 바뀌면 해당 대상의 새 빌드 폴더에서 전체 빌드를 실행하세요. 외부 구성 요소는 [THIRD_PARTY.md](../../THIRD_PARTY.md)를 참고하세요.
