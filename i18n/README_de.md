# <img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.2

[English](../README.md) · [简体中文](README_zh.md) · [Русский](README_ru.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Español](README_es.md) · [Português](README_pt.md) · [Français](README_fr.md) · **Deutsch** · [Tiếng Việt](README_vi.md) · [বাংলা](README_bn.md) · [Türkçe](README_tr.md)

## Ändere eine Einstellung und behalte den Schnittrhythmus bei.

Öffne ein Video oder eine Analyse von REA Video und markiere einen Bereich auf der Zeitleiste. Schreibe Regieanweisungen für einen KI-Agenten oder schneide vorhandene Video- und Tonspuren. Für die lokale Bearbeitung brauchst du weder Konto noch API-Schlüssel.

**[Beispiel herunterladen · ZIP](assets/sample/Sail.zip)**　·　[Ergebnis ansehen · MP4](assets/sample/Sail-edit.mp4)　·　[Handbuch](guides/de.md)

![Links das Original, rechts der Schnitt. Von den sechs Sekunden auf See sind nur die Sekunden 2 bis 4 bei Nacht zu sehen.](assets/sail.gif)

*Links das Original, rechts der Schnitt. Von den sechs Sekunden auf See sind nur die Sekunden 2 bis 4 bei Nacht zu sehen.*

## Installation und Start

Lade das Archiv für dein System von [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2) herunter. Entpacke es vollständig und lass die Startdatei und die enthaltenen Ordner zusammen. Installiere [FFmpeg](https://ffmpeg.org/download.html) mit FFprobe und füge beide Programme zum PATH hinzu.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui`

## Schnellstart · Die zweite Einstellung zur Nachtszene machen

1. Entpacke die Beispiel-ZIP und ziehe den Ordner **Daylight** ins App-Fenster. Bei mehreren Treffern wähle `Sail.mp4` und klicke auf `Öffnen`.
2. Wähle links **02 Open water**. Fülle unter `Szene` die Felder `Requisiten` und `Aktion` wie unten gezeigt aus.
   - **P1** · Mondsichel und Sterne
   - **M1** · Halte das Boot auf Kurs. Nur die zweite Einstellung spielt bei Nacht.
3. Wähle unter `Medien` → `Video ersetzen` die Datei `Night.mp4` aus dem Paket. Prüfe mit `Vergleich`, ob das Boot in beiden Ansichten an derselben Stelle ist.
4. Speichere die Anweisungen mit `Auftrag speichern`. Für eine MP4-Datei wähle `Medien` → `Rendern und prüfen`.

![Original und Nachtszene über den Spuren für Requisiten und Handlung von Sekunde 2 bis 4](assets/editor-de.png)

**Prüfung des Beispiels**　960 × 540 · 24 fps · [Prüfbericht](assets/sample/check.json)

Von 144 Bildern wurden die Bilder 48 bis 95 ersetzt. Bild und Ton laufen jeweils sechs Sekunden. Die Dekodierung war erfolgreich. Das Beispiel ist stumm.

## Was kannst du ändern?

| Ziel | Vorgehen |
| --- | --- |
| Hauptrolle im gesamten Film neu besetzen | Gib unter `Rollen` beide Namen an und füge ein Referenzbild für die Umbesetzung hinzu. |
| Eine Bewegung festlegen | Beschreibe Requisiten auf P1 und die Bewegung auf M1. Prüfe die Schlüsselbilder auf K1. |
| Nur den Ton austauschen | Füge unter `Medien` eine Audiodatei hinzu und regle auf A1 die Lautstärke für den Bereich. |

## Auftrag an einen KI-Agenten übergeben

Eine MP4-Datei genügt. Liegt eine Analyse von [REA Video](https://github.com/JuneYaooo/rea-video) vor, öffne das Paket mit `VIDEO.md` und dem Original. Für neue Clips kannst du zusätzlich [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) verwenden.

| 01 · Analyse | 02 · Regie | 03 · Produktion | 04 · Schnitt und Prüfung |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Wähle nach dem Speichern `Verlauf` → `Anfrage kopieren`. Sende den kopierten Pfad zusammen mit einem Auftrag wie diesem.

> Lies HANDOFF.md und die zugehörige edit.json. Fasse die Änderungen an der zweiten Einstellung zusammen. Bewahre das Original und zeige mir zuerst beide Übergänge und die noch ungeprüften Schlüsselbilder. Warte vor Uploads oder kostenpflichtiger Generierung auf meine Freigabe.

**Beispieldateien**　[HANDOFF.md](assets/sample/de/HANDOFF.md) · [edit.json](assets/sample/de/edit.json) · [remake/intent.yaml](assets/sample/de/remake/intent.yaml)

Die Pfade sind gekürzt. Verwende für die Produktion deine eigenen gespeicherten Dateien.

## Häufige Fragen

### Warum verändert mein Text die MP4-Datei nicht?

Text und Schlüsselbilder dienen als Anweisungen. Die App erzeugt kein neues Bildmaterial und lädt keine Dateien hoch. Füge einen Ersatzclip ein, um das Bild zu ändern.

### Wird der Ordner beim Ablegen kopiert?

Die Desktop-App 0.2 öffnet das Original. Der Browser kopiert abgelegte Dateien nach `imports/`. Nutze dort `Durchsuchen…` für das Original.

### Wie setze ich den Schnitt fort?

Öffne dieselbe Quelle mit demselben Speicherort. Öffne Kopien aus Version 0.1 direkt in `imports/`. Bewahre Anhänge auf, da die JSON-Datei nur darauf verweist.

### Warum sehe ich nur eine Einstellung?

Ohne Schnittdaten gilt das ganze Video als eine Einstellung. Markiere einen Bereich oder lege wie im Beispiel `timeline.json` neben die Videodatei.

### Wie grenze ich einen Fehler ein?

Starte das Programm mit `--self-test`. Nenne bei einer Fehlermeldung Betriebssystem, Version, Schritte und Fehlertext. Entferne private Pfade und die lokale Serveradresse.

---

**[Tastenkürzel, Speicherorte und Build](guides/de.md)** · [Drittanbieterkomponenten](../THIRD_PARTY.md)

`Auftrag speichern`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang de` · `--project` · `--self-test` · `--no-browser`
