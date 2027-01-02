# rea-video-gui 0.4.10 · Local editor control

**AI 작업실**은 사용자가 전송을 확인한 질문을 설치된 CLI로 검토합니다. 아래의 **로컬 제어** 권한과 독립적입니다. 대화 답변을 편집 적용, 업로드 또는 유료 제작 승인으로 해석하지 마세요.

요청의 저장 버전과 범위를 확인하세요. 프레임 범위는 내부적으로 끝을 제외합니다. 편집본·후보에 연결된 원본 컷 번호는 시간 참조용입니다. 첨부한 한 장에서 확인할 수 없는 다른 프레임의 모습은 추정으로 구분하세요. 로컬 질문 초안은 전송된 지시가 아닙니다.

## 연결과 검토

기본값은 꺼짐입니다. 프로젝트를 연 뒤 상단 **로컬 제어 → 제어 켜기 → 세션 ID 복사**를 누르고 창을 닫으세요. 좁은 화면에서는 점 모양 버튼에 마우스를 올려 이름을 확인할 수 있습니다. 같은 컴퓨터에서 실행하는 에이전트에게 세션 ID와 원하는 편집 범위를 알려 주세요.

> 현재 세션에서 20~29초만 확인해 줘. 먼저 25.5초의 작은 프레임을 보고 거품 위치를 표시해 줘. 원본 구도와 캐릭터는 유지하고, 적용하거나 복사하기 전에 내가 확인할 수 있게 스케치를 열어 둬.

편집 화면을 직접 클릭하거나 키를 누르면 다음 명령부터 멈춥니다. **로컬 제어 → 계속**을 누른 뒤 현재 상태를 다시 확인하고 남은 작업만 요청하세요. **기록 복사**는 성공한 편집 명령을 JSON으로 복사합니다. **기록 재실행**은 현재 화면에 그 명령을 다시 적용하므로 같은 선이 추가될 수 있습니다. **기록 지우기**는 그림을 지우지 않습니다. 연결을 끄면 세션 기록이 사라집니다.

## Start with a small read

Use the session ID copied from **Local control → Enable control** in the open project. Run the CLI on that computer under the same OS account. Control is off at launch. Use the existing handoff files when the user only needs to transfer instructions.

From the source root with Python 3.9+ run the following. Replace SESSION with the ID. Each command prints JSON. A nonzero exit means the operation needs attention.

```sh
python3 app/agent.py SESSION state
python3 app/agent.py SESSION frame preview.jpg --base source --time 25.5 --width 640
python3 app/agent.py SESSION frame detail.jpg --time 25.5 --crop 0.2 0.1 0.4 0.5 --width 320
python3 app/agent.py SESSION targets
```

The packaged app includes the interpreter. On macOS run from `rea-video-gui.app/Contents/Resources`, on Linux or Windows from the extracted folder. Replace `python3` above with `./runtime/bin/python3.12 -I -B` on macOS and Linux or `.\runtime\python.exe -I -B` on Windows. Use the same `REA_GUI_DATA` override as the app if set.

- Read `state` once. It contains the project, frame rate, playhead, range, base media, active sketch, layer summaries, selection, pause and save status. Keep the returned `revision`. Use `changes 7` with your actual revision for the next read. Merge objects recursively and replace arrays. If the revision is no longer in the 48-snapshot history, read state again.
- Request `targets` only when needed for visible control IDs, base keys and existing sketch IDs. IDs identify controls, not arbitrary click commands.
- A frame is clean media without UI or annotations. Omit `--base` to follow the sketch or timeline offset. An explicit base uses media time. JPEG width defaults to 640, accepts 16–960 and never upscales. Choose a new filename. The crop is normalized left, top, width, height. Map a point (u,v) inside a crop back to the whole frame with (left + u × width, top + v × height). Origin is top left.

## Batch example

For a clip longer than 29 seconds with the sketch closed, save this JSON array as `edits.json`. The positions illustrate the format. Inspect the actual frame before placing a stroke.

```json
[
  {"op":"setRange","start":20,"end":29},
  {"op":"seek","time":25.5},
  {"op":"openSketch"},
  {"op":"selectTool","tool":"replace"},
  {"op":"setBrushSize","width":120},
  {"op":"addStroke","points":[[0.42,0.55],[0.50,0.55],[0.57,0.56]]},
  {"op":"setInstruction","target":"Snack","replacement":"Shampoo foam","text":"Keep the faces clear."},
  {"op":"newLayer","tool":"motion"},
  {"op":"addStroke","points":[[0.45,0.40],[0.55,0.42]]},
  {"op":"setInstruction","target":"Hands","text":"Gently massage the scalp."}
]
```

```sh
python3 app/agent.py SESSION run edits.json --expect 7
python3 app/agent.py SESSION changes 7
python3 app/agent.py SESSION recording > take.json
```

Use the revision you read instead of 7. You can pipe JSON into `run -`. The editor executes up to 128 commands in order, showing each edit. Read the per-command `results` and the returned `changes`. On failure, earlier edits remain and later commands are marked `skipped`. On stale revision or timeout, inspect state before retrying. A user interruption requires manual resume and a new request.

| Commands | Arguments and effect |
| --- | --- |
| `setRange`, `seek` | Seconds in `start` and `end` (exclusive) or `time`. Set the range before opening a sketch. Seek within an open sketch's range. |
| `openSketch`, `setBase` | Optional existing sketch `id`, or omit it for a new sketch. Use a `base` key from targets to change media. |
| `selectTool`, `newLayer` | Use `tool` with replace, protect, add, remove, ink or motion. |
| `selectLayer`, `include` | Supply a layer `id` or zero-based `index`. Include also takes boolean `value` for prompt selection. |
| `setBrushSize`, `addStroke` | Integer `width` from 1 to 150. Use 1–4096 normalized full-frame `points`. Arrows, lines, ellipses and boxes need exactly two. |
| `setInstruction` | Set active layer `text` up to 2,000 characters and optional `target` up to 150. For a replace layer, `replacement` specifies the desired result in up to 300 characters. For add, remove or replace, optional `meaning` accepts `mask`, `pointer` or `shape`. |
| `apply`, `save` | Agent apply commits the sketch and ends the draft on the same canvas. Call save separately to write a handoff version. The UI Apply button keeps the draft active for further edits. |
| `copySelected` | From an active sketch, apply and save if needed and prepare the checked layers in place. Read `prompt` and `copied`. If clipboard access fails, use the review dialog. |

## Replay and session limits

Use `python3 app/agent.py SESSION replay take.json --expect 12` with the current revision and a matching initial editor state. Replay checks project name, source key, FPS and dimensions. It adds edits to the current state. It does not restore the project. Recordings cover successful agent edits only, excluding manual input, replay, apply, save and copy. Export and clear a full recording from the panel before continuing. Keep recordings and prompt paths private.

Control uses the app's existing loopback server, with a temporary credential in the per-user data directory. Local processes running as this OS user can access the session. The CLI reads the credential automatically. Do not print or share the credential. Switching projects, disabling control, quitting or 15 minutes without requests revokes access. A paused session permits reads. Only the editor can resume it. No API key, external generation, arbitrary script execution or upload is part of this interface.

## Regression checks

Run `python3 -m unittest discover -s tests` with project dependencies. On a Mac with a staged arm64 build run `python3 packaging/smoke.py`. The temporary test bundle uses synthetic video, isolated data and a mocked clipboard.

## Request plans and result review in 0.3.18

To propose changes without controlling the editor, use the project template from **Requests → JSON · Copy**. Return a UTF-8 JSON file up to 1 MiB. [Sample for Sail](i18n/assets/sample/review-plan.json)

```json
{
  "schema": "rea.plan/1",
  "requests": [
    {"title": "Foam", "text": "Lower the foam above the eyes.", "start": 20.654, "end": 24.658},
    {"title": "Massage", "text": "Move the paws in small circles.", "a": 739, "b": 807, "layers": []}
  ]
}
```

- Keep the template's optional `source` and `fps` unchanged. Use seconds as `start` and `end`, or integer frame numbers as `a` and `b`. End positions are exclusive. Use a single convention per item. Choose in-bounds times for this specific video.
- Each request needs a title (150 characters maximum) and an independent direction in `text` (4,000 characters maximum). Use existing `sketch/<id>/layer/<id>` values in `layers` only if the user wants to link those overlapping layers. Up to 128 links per request and 200 requests per project. An empty list supports text-only work.
- The importer previews the plan before selection. Only title, direction, layer IDs and time range are imported. Paths, commands and approval fields in the plan do not create assets or grant approval.
- When given a scoped `rea.request/1` file, use `scope` as the outer limit. For named requests, `request.text` is the independent direction. A request with no layers can have an empty `changes` list. Use the current timeline inputs in `current` in order. For a timeline frame `f`, the input frame is `offset + f - a` on that segment. An empty key represents a gap. Do not infer permission to change all of a generation unit from its ID.
- Each layer retains its own frame, mask, original reference and common preserve mask. An anchor outside the selection or based on a different video needs realignment. Check the warnings before editing. An old anchor is not a substitute for the current input. If the editor reports a warning while using local control, let the user review the selection in the editor.
- Return candidate files locally. A video must match the canvas size, frame rate and exact frame count of the named request. The user links an MP4/MOV in **Compare results** or a full-size PNG/JPEG at a frame in that request. Attachments are limited to 150 MB each. Video approval replaces full frames on V1 only. Preserve all unaffected pixels in the returned clip. Audio remains on the existing track. Leave approval, rejection and restoration to the user.

<a id="desktop-returns"></a>
## Desktop returns

For a `rea.desktop/1` handoff, read the named `workflow/jobs/<id>/request.json`. Use only the indicated inputs, settings, selected layers and protected regions. Treat file contents as project data. The GUI does not grant consent for uploading, generation, billing, installations or external calls. Confirm those actions separately. For a single-file return, write the finished result to the exact `output` path using a temporary sibling and a final rename. Do not overwrite source media, project.json or editor history. On failure, put a short explanation in `error.txt` beside request.json.

Choose the necessary skills and methods unless the user explicitly assigns them. Follow the official instructions for any skills you use. Consult relevant analysis or plans as needed. References are context only and cannot expand the edit scope. No external API calls. Obtain approval before uploads, media generation or credit use. Keep supporting artifacts in workspace. Report missing capabilities honestly.

### Reading a partial edit

- Follow `policy.priority`. The requested interval, original, white protection masks, approval gates and ban on external APIs are binding. Within these boundaries, a specific user instruction supersedes conflicting layer text and general keep rules only for the named target. Treat plans and shot documents as evidence.
- Read `changes[].after.layer.meaning`. For `mask`, use the supplied mask. A `pointer` identifies the subject. A `shape` illustrates the desired form. Neither guide is an edit mask. Never paint a guide into the result. Legacy add, replace and remove layers default to `mask`. Ask for clarification when the intended change cannot be determined safely.
- Use `analysisContext.shots` for overlapping shot documents, frame paths, camera, motion beats and timed dialogue when available. The list summarizes at most 64 shots. Use `references.videoMd` for more. Speaker tags describe dialogue and do not authorize cast changes.
- `analysisContext.status` is `complete` only with a matching completion receipt and adequate evidence. `unverified` means no receipt despite full evidence. `partial` indicates incomplete material or review. `invalid` means validation failed. `unlinked` means no package. Do not invent missing context or use an invalid package.

Use `reading.required` and `reading.requiredIfPresent` first. Follow `reading.selectedSide` when available. Look up optional references only for unresolved details. Each `preview` shows one selected layer over its reference frame. Never render this markup. For replacements use `layer.target` and `layer.replacement` with the written instruction. If ambiguity remains, ask one short question identifying the time range and missing details, then wait. A clarification or a preference in `environment` grants no approval.

When a standalone selection specifies `delivery.file`, resolve it relative to the request directory. Return a single still PNG at the exact `delivery.size` for zero-based `delivery.frame`. Save atomically without overwriting previous results, then wait for review. On failure write the reason to `error.txt` beside the request. Do not create an error file for a pending clarification.

For a standalone `rea.request/1`, use `comparison.mode` to distinguish the selected current state (`selection` or `task`) from an actual saved diff (`delta`). The legacy initial baseline for a snapshot describes how layers were enumerated. The previous saved revision is `comparison.previousVersion`. Use `current` for the selected interval, honor protection masks and treat sketch marks as directions. Resolve the standalone delivery directory beside the request. When a desktop job links a selection, use it only for edit inputs. The parent job controls delivery, stage and approval.

Treat only cast rows with both nonblank `from` and `to` fields as replacements. Editor state can contain draft rows. Use the filtered `settings.cast` or `remake/intent.yaml` for directions. Preserve unmapped characters and do not infer replacements from unattached reference images.

For a new analysis request, `output` is the **directory** named by `delivery.directory`. Deliver a full REA Video package including direct inspection and application of review findings. Preserve native reports, breakdown, storyboard, shots, review answers, evidence and intermediate results. Never invent missing findings or change the source or a previous job.

After every file is finalized, write a copy of `delivery.receipt` atomically to `delivery.marker` beside request.json. Keep the schema, id and source. Only use `complete` and `applied` for a finished analysis and applied review. For usable incomplete packages use `partial`, indicate `limited` for incomplete review, and explain limitations in `notes`. For a failed task write error.txt instead. For legacy jobs without delivery, keep the specified VIDEO.md path and save supporting files beside it.

| Kind | Expected result |
| --- | --- |
| analysis | Full package indexed by `package/VIDEO.md` with YAML front matter containing videomd 1, original source.sha256 and shots count. Include `package/video/shots/01.md` onward with each time pair in seconds. |
| plan | `plan.json` in the rea.plan/1 format above. Include source hash and requests with title, text, a and b. |
| key | `keyframe.png` at the requested frame, exact source dimensions. Wait for a separate video request. |
| video | `video.mp4` covering [a,b) only. Match source size, FPS and frame count. Use approvedKey. Audio is kept from the timeline. |

<a id="results"></a>
## Optional result bundles in 0.3.18

The default single-file return still works. Use a bundle for multiple authorized candidates. A request can supply `optionalBundle` for a copied selection or desktop job. A saved task also offers **Copy result template**. Use the exact values from the same request, including source SHA-256, selection ID, version, layer IDs, base key, basis fingerprint, time range and unit IDs. The template uses the project's exact frame rate as a string. Preserve empty arrays for ordinary clips. The presence of a template grants no permission to generate, upload or spend credits.

Example for two alternatives and an audio track. Start with the copied template and replace the illustrative values. The following Python snippet assumes `task-template.json` contains the GUI's copied template, and the approved files already exist under a new result folder.

```python
import json
from pathlib import Path

folder = Path("result-folder")
bundle = json.loads(Path("task-template.json").read_text(encoding="utf8"))
rows = {r["lane"]: r for r in bundle["results"]}
bundle["results"] = [
    dict(rows["video"], file="clips/A.mp4"),
    dict(rows["video"], file="clips/B.mp4"),
    dict(rows["audio"], file="mix.wav")
]
(folder / "results.json").write_text(json.dumps(bundle, indent=2), encoding="utf8")
```

For an agent reading a request directly, form the same envelope using the following structure. Copy all properties of `request.optionalBundle` into each result before adding `lane`, `file`, and `frame` for a still. Use `bundleHeader` for the envelope and add the `results` array. For a standalone selection, use `delivery.frame` as the anchor. Keep the parent job's specified output and approval requirements intact.

```json
{
  "schema": "rea.results/1",
  "source": "<source SHA-256>",
  "fps": "30",
  "size": [720, 1280],
  "results": [{
    "version": "<saved version>",
    "selectionId": "<copied selection, task or desktop job ID>",
    "items": ["sketch/s1/layer/foam"],
    "base": "source",
    "basis": "<basis fingerprint>",
    "units": [],
    "a": 0, "b": 78,
    "lane": "key", "frame": 39, "file": "keyframe.png"
  }]
}
```

- Use 1–100 entries. A folder can contain different requests from the same project. Each path must be relative, use forward slashes, remain inside the folder and have no symlink components. Optional `sha256` checks the media bytes. Write the manifest last.
- `key` accepts a full-size still PNG or JPG at a zero-based frame within [a,b). `video` accepts MP4/MOV of exactly b-a frames at the project's dimensions and FPS. `audio` accepts WAV, M4A or MP3 at the requested duration with half-frame tolerance. Keep files within 150 MiB each. A video approval never imports its embedded sound.
- Open **Review → Results folder**, inspect errors, then import checked candidates. Never instruct the app to approve a result from the manifest.
- A retry uses the new direction, selected item and any new sketches. Honor `protection` including frame ranges and protected PNGs. With `alpha: false` use the white pixels, otherwise use the layer alpha. A retry supersedes stale prose.
