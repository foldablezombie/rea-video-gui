# Bundled components for rea-video-gui 0.2

GitHub downloads include the Python runtime. Install [FFmpeg and FFprobe](https://ffmpeg.org/download.html) separately and put both on PATH. On macOS the app also checks `/opt/homebrew/bin` and `/usr/local/bin`.

Local test builds produced by `packaging/build.py` bundle the two media programs listed below. The pinned macOS FFmpeg reports `--enable-nonfree` and cannot be redistributed. See the [FFmpeg license notes](https://ffmpeg.org/doxygen/trunk/md_LICENSE.html). Run `python packaging/github_bundle.py <target>` after building locally to create an archive in `builds/github/` that excludes both tools. The exact download URLs and SHA-256 or SHA-512 hashes are recorded in `dependencies.json` in each bundle and in `packaging/dependencies.json` in the source project.

| Component | Version or source | Notices |
|---|---|---|
| [Tauri 2](https://github.com/tauri-apps/tauri) | Native desktop shell using the system WebView | MIT or Apache-2.0. See the source distribution’s `src-tauri/Cargo.lock` for the resolved Rust dependencies. |
| [CPython](https://github.com/python/cpython) via [python-build-standalone](https://github.com/astral-sh/python-build-standalone/releases/tag/20261215) | 3.12.16, release 20261215 | Python Software Foundation license, see runtime/LICENSE.txt or runtime/lib/python3.12/LICENSE.txt and [runtime notices](https://github.com/astral-sh/python-build-standalone/tree/main/licenses) |
| [PyYAML](https://github.com/yaml/pyyaml) | 6.0.3 | MIT, see the package dist-info directory |
| [Pillow](https://github.com/python-pillow/Pillow) | 12.2.0 | HPND, see the package dist-info directory for dependency licenses |
| [FFmpeg and FFprobe](https://ffmpeg.org/) | Windows and Linux binaries from [ffmpeg-binaries 1.1.0](https://pypi.org/project/ffmpeg-binaries/1.1.0/) | See the build-specific configuration in the binary and the FFmpeg license files |
| FFmpeg and FFprobe on Apple Silicon | [@ffmpeg-installer/darwin-arm64 4.1.5](https://www.npmjs.com/package/@ffmpeg-installer/darwin-arm64/v/4.1.5) and [@ffprobe-installer/darwin-arm64 5.0.1](https://www.npmjs.com/package/@ffprobe-installer/darwin-arm64/v/5.0.1) | FFmpeg 4.4 and FFprobe n4.4.1 |

The media executables are invoked as separate processes. Run each executable with `-version`, `-buildconf` or `-L` for its build flags, enabled libraries and license. The binaries are in `bin` under the bundle root or macOS Contents/Resources. This project includes copies of the [FFmpeg license documents](https://github.com/FFmpeg/FFmpeg/tree/n4.4) in `licenses` (source tree `packaging/licenses`). See [FFmpeg source releases](https://ffmpeg.org/releases/) and [x264 source](https://code.videolan.org/videolan/x264).

These local builds are for testing. Before redistributing a binary bundle, check the exact licenses for that build and supply corresponding source code, patches, build scripts and notices as required. This source archive contains the editor and its packaging code. It does not include the complete source trees of the third-party binaries.

## Local planning data in 0.2.1

The model capability subset in `app/models.json` was extracted and reformatted from [rea-video](https://github.com/JuneYaooo/rea-video) (3e83a386, copyright 2026 JuneYaooo). The preset skeleton in `app/preset.json` was generated with [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) 2.0.0 and serialized for offline editing. Both projects use Apache-2.0. See the bundled REA-NOTICE.txt and REA-Capsule-Apache-2.0.txt under licenses (packaging/licenses in source).
