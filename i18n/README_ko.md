# <img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.2

[English](../README.md) · [简体中文](README_zh.md) · [Русский](README_ru.md) · [日本語](README_ja.md) · **한국어** · [Español](README_es.md) · [Português](README_pt.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Tiếng Việt](README_vi.md) · [বাংলা](README_bn.md) · [Türkçe](README_tr.md)

## 원하는 컷만 바꾸고, 앞뒤 장면은 그대로 두세요.

일반 영상이나 REA Video 분석 폴더를 열고 타임라인에서 바꿀 구간을 고르세요. 연출 지시를 AI 에이전트에게 전달하거나 준비한 영상과 음원을 직접 조립할 수 있습니다. 로컬 편집에는 계정과 API 키가 필요 없습니다.

**[예제 다운로드 · ZIP](assets/sample/Sail.zip)**　·　[완성 영상 · MP4](assets/sample/Sail-edit.mp4)　·　[사용 가이드](guides/ko.md)

![왼쪽은 원본, 오른쪽은 편집본입니다. 6초 중 2–4초에만 밤 장면을 넣었습니다.](assets/sail.gif)

*왼쪽은 원본, 오른쪽은 편집본입니다. 6초 중 2–4초에만 밤 장면을 넣었습니다.*

## 설치와 실행

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2)에서 운영체제에 맞는 압축 파일을 받아 전부 풀고, 실행 파일과 동봉된 폴더를 함께 두세요. [FFmpeg](https://ffmpeg.org/download.html)를 설치하고 터미널에서 `ffmpeg`와 `ffprobe`를 모두 실행할 수 있도록 PATH를 설정하세요.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui`

## 빠른 시작 · 두 번째 컷을 밤으로 바꾸기

1. 예제 ZIP을 풀고 **Daylight** 폴더를 앱 창에 끌어놓으세요. 여러 후보가 뜨면 `Sail.mp4`를 고르고 `열기`를 누르세요.
2. 왼쪽에서 **02 Open water** 항목을 선택하세요. `장면` 탭의 `소품`과 `동작`에 아래처럼 입력하세요.
   - **P1** · 초승달과 별
   - **M1** · 배는 같은 방향으로 움직이게 두고 가운데 컷만 밤으로 바꿔 주세요.
3. `미디어` → `영상 교체`에서 ZIP에 함께 든 `Night.mp4`를 고르세요. `좌우 비교`로 두 화면에서 배의 위치가 맞는지 확인하세요.
4. `에이전트용 저장`을 눌러 지시서를 저장하세요. MP4를 만들려면 `미디어` → `전체 조립 · 자동 검수`를 누르세요.

![원본과 교체 클립을 나란히 보여 주는 편집기와 2–4초 구간의 소품·동작 트랙](assets/editor-ko.png)

**이 예제의 검수 결과**　960 × 540 · 24 fps · [검수 기록](assets/sample/check.json)

144프레임 중 48–95번을 교체했습니다. 영상과 오디오 트랙은 각각 6초이고 디코딩 검사를 통과했습니다. 예제는 무음입니다.

## 어떤 작업을 할 수 있나요?

| 목표 | 편집 방법 |
| --- | --- |
| 전편의 주인공 바꾸기 | `배역표`에 기존 배역과 새 배역, 참조 이미지를 등록해 교체를 지시합니다. |
| 특정 구간의 동작 바꾸기 | P1·M1에 소품과 동작을 적고 K1에서 키프레임을 검토합니다. |
| 영상은 그대로 두고 소리만 바꾸기 | `미디어`에서 음원을 교체하고 A1의 구간 음량을 맞춥니다. |

## AI 에이전트에게 전달하기

일반 MP4만 있어도 시작할 수 있습니다. [REA Video](https://github.com/JuneYaooo/rea-video) 분석이 있다면 `VIDEO.md`와 원본이 있는 패키지를 여세요. [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)는 새 클립이 필요할 때 별도로 연동할 수 있습니다.

| 01 · 분석 | 02 · 연출 지시 | 03 · 제작 | 04 · 조립 및 검수 |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

저장 후 `저장 기록` → `에이전트 요청문 복사`를 누르세요. 복사된 경로와 함께 에이전트에게 이렇게 요청해 보세요.

> HANDOFF.md와 같은 버전의 edit.json을 읽고 두 번째 컷의 변경 사항을 정리해 줘. 원본은 보존하고 앞뒤 연결과 미검토 키프레임을 먼저 보여 줘. 업로드나 유료 생성 전에는 내 승인을 기다려 줘.

**예제 출력 파일**　[HANDOFF.md](assets/sample/ko/HANDOFF.md) · [edit.json](assets/sample/ko/edit.json) · [remake/intent.yaml](assets/sample/ko/remake/intent.yaml)

경로를 예제용으로 바꿨습니다. 실제 작업에는 직접 저장한 파일을 사용하세요.

## 자주 묻는 질문

### 글로 지시했는데 MP4가 그대로인 이유는 무엇인가요?

텍스트와 키프레임은 제작 지시로 저장됩니다. 앱은 영상을 자동 생성하거나 파일을 외부에 올리지 않습니다. 영상을 바꾸려면 교체 클립을 연결하세요.

### 폴더를 끌어놓으면 복사되나요?

0.2 데스크톱 앱은 원본을 바로 엽니다. 브라우저 모드에서 끌어놓으면 `imports/`에 복사됩니다. 원본 경로로 열려면 `폴더 선택…`을 사용하세요.

### 이전 작업을 어떻게 이어가나요?

같은 원본과 저장 위치를 다시 여세요. 0.1에서 만든 사본은 `imports/`에서 직접 여세요. JSON에는 첨부 파일이 들어 있지 않으니 함께 보관하세요.

### 컷이 하나만 보이는 이유는 무엇인가요?

컷 정보가 없으면 영상 전체가 한 컷입니다. 타임라인에서 직접 범위를 선택하거나 예제처럼 영상 옆에 `timeline.json`을 두세요.

### 문제가 생기면 어떻게 확인하나요?

실행 파일에 `--self-test`를 붙여 기본 동작을 확인하세요. 오류를 보고할 때는 운영체제, 앱 버전, 재현 단계와 오류 문구를 적고 개인 경로나 로컬 서버 주소는 지워 주세요.

---

**[단축키·저장 경로·빌드 방법](guides/ko.md)** · [외부 구성 요소](../THIRD_PARTY.md)

`에이전트용 저장`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang ko` · `--project` · `--self-test` · `--no-browser`
