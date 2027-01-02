# rea-video-gui 0.4.10 · Handbuch

[← README](../README_de.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · **Deutsch** · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

## Anleitung in Bildern

**[Beispiel herunterladen · ZIP](../assets/sample/Sail.zip)**

### 1 · Open water · 2–4 s

Entpacke die Beispiel-ZIP und ziehe den Ordner **Daylight** ins App-Fenster. Bei mehreren Treffern wähle `Sail.mp4` und klicke auf `Öffnen`.

Wähle links **Open water**. Prüfe unter **Szene** den Bereich von Sekunde 2 bis 4 und trage Requisiten und Aktion ein.

[![Szene · Open water · 2–4 s · Requisiten / Aktion](../assets/scene-de.png)](../assets/scene-de.png)

### 2 · Zeigen

Klicke unter dem Video auf **◎ Zeigen** und kreise die Sonne ein. Der Kreis markiert das Ziel und muss nicht ausgemalt werden.

**Ersetzen von** · Sonne　→　**Ersetzen durch** · Mondsichel

> Ersetze die Sonne durch eine Mondsichel und füge Sterne hinzu. Das Boot soll auf Kurs bleiben.

[![Zeigen · Sonne → Mondsichel · 2–4 s](../assets/sketch-de.png)](../assets/sketch-de.png)

### 3 · Anfrage prüfen

Markiere nur die gewünschte Ebene und wähle **Agentenanfrage**. Prüfe den Auftrag und die Zeitspanne von 2,00 bis 4,00 s. Klicke auf **Änderungen anfordern**. Offene Änderungen werden als Version gespeichert.

[![Anfrage prüfen · Sonne → Mondsichel · 2–4 s](../assets/review-de.png)](../assets/review-de.png)

**Agentenanfrage** → **Änderungen anfordern** → **Kopieren**

Wähle den Abschnitt, beschreibe die Änderung und prüfe die angekreuzten Ebenen. Füge den Auftrag und den Pfad zu `request.json` in eine Desktop-KI mit Zugriff auf den Projektordner ein und sende die Nachricht. Beim Kopieren allein wird nichts gesendet.

### 0.4.10 · Schnellaktionen `⌘K / Ctrl+K`

Über **☰** öffnen Sie Einstellungen, Besetzung, erweiterte Produktion und Verlauf. Wählen Sie links eine Ebene, markieren Sie das Video mit den Werkzeugen darunter und geben Sie rechts die Anweisung ein. Unter **•••** können Sie Änderungen anwenden oder verwerfen.

**Version speichern** `⌘S / Ctrl+S` · ☑ **Agentenanfrage** → `request.json` · **Anfragen und Ergebnisse**

**Bereich wählen** · Die Sammelauswahl fügt Ebenen des aktuellen Videos hinzu. Wähle Ebenen anderer Videos einzeln aus und bestätige sie vor dem Kopieren. Öffne denselben Auftrag erneut, um das Ergebnis zu vergleichen.

Beim Start und beim Öffnen eines Ordners erscheint der Systemdialog. Auf dem Mac kannst du Videos und Ordner im selben Fenster wählen. Brich den Dialog beim Start ab oder klicke auf **▾**, um ein Video oder ein kürzlich verwendetes Projekt zu öffnen, Ordner abzulegen oder den Speicherort zu wählen.

Videos und REA-Video-Analysen lokal bearbeiten und Anweisungen pro Szene für einen Agenten speichern. Python, Pillow, PyYAML sind enthalten. Kein Konto, kein API-Schlüssel und keine Installation von REA Video oder Capsule Cinema erforderlich.

Lade das Archiv für dein System von [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases) herunter. Entpacke es vollständig und lass die Startdatei und die enthaltenen Ordner zusammen. Installiere [FFmpeg](https://ffmpeg.org/download.html) mit FFprobe und füge beide Programme zum PATH hinzu.

Wähle eine Einheit auf Spur G für die REA-Analyse. Wähle unter Produktion ein Modell und ein Rezept und prüfe die Änderungen mit Dry Run. Start- und Endbild lassen sich getrennt festlegen.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Lokale Steuerung](../../AGENTS.md)** · Aktivieren → Sitzungs-ID kopieren  
Ein Agent auf diesem Computer kann Bilder und Bearbeitungsstand dieses Projekts lesen, Skizzen bearbeiten und Änderungen speichern. Manuelle Eingaben pausieren die Automatik. Ein Projektwechsel oder 15 Minuten ohne Anfragen beenden die Sitzung.

**⚙ Einstellungen** · macOS `⌘,` · Windows / Linux `Ctrl+,`

Allgemein · Anzeigesprache · Tastenkürzel · Skizze · Zeitleiste · Agentenanweisungen

Der Agent wählt Skills und Methoden standardmäßig selbst. In den Einstellungen kannst du Skills pro Schritt zuweisen. Bei Teiländerungen und Produktionsaufträgen enthält die Kopie eine kurze Anweisung und den Pfad zu `request.json` mit Umfang, Referenzen und Freigaben.

## Aufträge · 0.4.10

Führe die Anfrage in der Desktop-App aus. `$rea-video` prüft das gesamte Video. `$capsule-cinema` übernimmt die Analyse für die Produktion. Prüfe nach Eingang von `complete.json` die Berichte und fehlenden Dateien unter Analyse und speichere die ZIP-Datei.

Unter **Anfragen und Ergebnisse** lassen sich Ebenen aus mehreren Bildern bündeln oder reine Textaufträge erstellen. Ausgewählte Planeinträge importieren, Ergebnisse vergleichen und freigeben oder ablehnen. Der Verlauf stellt frühere Stände wieder her.

**Plan importieren** → [review-plan.json](../assets/sample/review-plan.json) · **Ergebnisse vergleichen** → **Entscheidungen**

Die Videofreigabe ersetzt ganze Bilder im Bereich. Der Ton bleibt erhalten.

## 0.4.10 · D / X / Enter

**Änderung hinzufügen** · **Eigenschaften** · **Änderungsbereich** · **Arbeitsbereich** · **Leere Spuren ausblenden**

Das Projekt öffnet sich auf einer Zeichenfläche. Ziehe einen Bereich im Filmstreifen auf. **D** wählt den Stift, **Esc** beendet das Werkzeug und erhält die Striche. Klicke auf eine Karte, um die Ebene zu bearbeiten. Nach dem Anwenden oder Kopieren der Auswahl kannst du weiterzeichnen. Abbrechen verwirft nur Änderungen seit der letzten Übernahme.

**Option/Alt + Mausrad** oder **[ / ]** ändert die Pinselgröße. Ziehe die Nummer zum Verschieben. Ein Klick ins Leere schließt das Eingabefeld. Die endgültige Vorschau speichert offene Änderungen.

**B** Stift · **E** Radierer · **P** Polygon · **M** Bewegungspinsel · **T** Text

**V** Auswahl · **X** Ersetzen · **Shift+B** Hinzufügen · **Shift+E** Löschen · **Shift+P** Schützen · **Shift+M** Aktion · **Shift+T** Notiz

**Erweitert** → **L** Lasso · **P** Polygon · **Space** Verschieben · **▦** Storyboard

Änderungen → Alle auswählen → Auswahl kopieren → Kopiervorschau → Kopieren

`sketches/<id>/directions.json` · `CHANGES.md` · `changes.json` · `changes/<stage>.json`

### Nur Änderungen an der Skizze weitergeben

**Verlauf → Änderungen → Version → Skizze → Eigener Auftrag**

Passe **Eigener Auftrag** an, prüfe die **Kopiervorschau** und wähle **Änderungsauftrag kopieren**. Die App kopiert Standardauftrag, eigenen Text und Pfad zusammen. Der Text wird lokal pro Projekt und Arbeitsschritt gespeichert.

```text
{project} · {stage} · {units}
Ändere nur die Abschnitte der überarbeiteten Skizzen. Behalte Stil und Figuren bei. Zeige mir zuerst die neuen Schlüsselbilder. Warte vor dem Hochladen in Google Flow oder der Videogenerierung auf meine Freigabe.
```

Beim Kopieren wird der Text für dieses Projekt und diesen Schritt gespeichert. Leer lassen für den Standardauftrag.

`{project}` → Remake257 · `{stage}` → Skizze · `{units}` → G7, G8, G9, G10 · `{version}` → 20261230-105000-123456

Neuer oder geänderter Text aus **Regie** steht im Feld `note` in `changes/sketch.json`. Unveränderte Notizen können entfallen. Wiederhole wichtige Vorgaben im Chat. Da die App den Pfad kopiert, braucht der Agent Zugriff auf die Datei und die Ausgangsversion.

### Anweisungen ohne Skizze formulieren

Nenne einen für den Agenten zugänglichen Projektpfad, den Zeitraum, die Handlung, was bleiben soll und was du zuerst sehen möchtest.

```text
Ersetze in Remake257 von Sekunde 20 bis 29 die Kekse durch Shampooschaum. Der Welpe schäumt das Shampoo auf und Maru massiert die Kopfhaut der Katze. Behalte Stil, Figuren, Bildausschnitt und alle anderen Szenen bei. Zeige mir die Schlüsselbilder und warte vor dem Hochladen oder der Videogenerierung auf meine Freigabe.
```

## Start

Entpacke das gesamte Archiv und behalte die Ordnerstruktur bei. Der Editor öffnet ein eigenes Tauri-2-Fenster.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.4.10-linux-x64.tar.gz
cd rea-video-gui-0.4.10-linux-x64
./rea-video-gui
```

Speichere vor dem Schließen und beende die App mit **⏻**. Auf dem Mac bringt das Dock das Fenster zurück.

Die Sprachwahl bleibt erhalten. Automatisch folgt den Browserpräferenzen und verwendet sonst Englisch. Vor dem Wechsel speichern.

## Projekt öffnen

Ziehe einen Ordner auf die Startseite oder in den Öffnen-Dialog. Die App öffnet das Original ohne Kopie. Bei mehreren Treffern wähle einen aus und klicke auf **Öffnen**.

Verwende dieselben Quell- und Speicherpfade für den bisherigen Verlauf. Im Browser werden abgelegte Dateien weiter nach `imports/` kopiert. Bewahre frühere Kopien mit ihrem eigenen Verlauf auf.

- MP4, MOV, M4V und WebM hängen vom Browser ab. Empfohlen ist MP4 mit H.264 und AAC. Ohne Szenenliste bildet das Video eine Szene.
- REA benötigt `VIDEO.md` oder `package/VIDEO.md` in Version 1 und das Original. Gelesen werden `video/shots/01.md` oder die passende `work/ref.json` sowie `remake/intent.yaml`. Alternative Basisvideos müssen Auflösung, Bildrate und Bildanzahl teilen.
- Gesucht wird in `output/flow`, `flow`, `out`, `output`. Neben dem Video kann eine passende `timeline.json` die Szenen mit `start` und `duration` in Sekunden liefern.

## Schnitt und Export

1. Wähle unter `Einstellungen` für 15 Elemente Beibehalten, Ändern oder Entfernen. Beschreibe die Änderungen. Gib unter `Rollen` alte und neue Namen an und füge Referenzen hinzu.
2. Wähle eine Szene oder ziehe einen Bereich auf. Trage unter `Szene` Rollen, Requisiten, Aktion, Dialog und Effekte ein. Beispiel für Sekunde 2 bis 4 ist eine Figur, die Seifenschaum mit beiden Händen auffängt.
3. Prüfe die `Schlüsselbilder`, setze den Status und kopiere unter `Prompt` die Bild- und Videoprompts. Vergleiche nebeneinander, per Wischen oder Überlagerung. Klicke auf `Version speichern`. Die App lädt keine Dateien hoch und ruft keine Generierungsdienste auf.
4. Ersetze unter `Bild/Ton ersetzen` Bild und Ton getrennt, regle die Lautstärke und wähle `Bereich als MP4 exportieren` oder `Rendern und prüfen`. Nur Medienänderungen wirken sich auf das MP4 aus. PNG/JPG, MP4/MOV und WAV/MP3/M4A sind bis 150 MB je Datei möglich. Standbild oder Stille ergänzen kurze Clips. Geprüft werden Bilder, Größe, Rate, Tonlänge und Dekodierung.

### Zeitleiste · Tastenkürzel

Die Zeit steht in Minuten, Sekunden und Bildern. Das Endbild zählt nicht mit. R ist schreibgeschützt. Ziehe Blöcke zum Verschieben und Ränder zum Kürzen. Clips einer Spur dürfen sich nicht überlappen. Sperren verhindert Änderungen. Deaktivierte Spuren entfallen im Auftrag und im Export.

**R** REA-Original · **V1** Videoschnitt · **C1** Rollen · **P1** Requisiten · **M1** Aktion · **K1** Schlüsselbilder · **T1** Dialog · **S1** Effekte · **A1** Ton

| Bearbeiten | Windows / Linux | macOS |
| --- | --- | --- |
| Start / Stopp | Space | Space |
| Vorheriges / nächstes Bild | ← → | ← → |
| Rückwärts / Stopp / vorwärts | J K L | J K L |
| Erstes / letztes Bild | I O | I O |
| Auswahl abspielen | / | / |
| Teilen | Ctrl+B | ⌘B |
| Duplizieren | Ctrl+D | ⌘D |
| Rückgängig | Ctrl+Z | ⌘Z |
| Wiederholen | Ctrl+Shift+Z | ⇧⌘Z |
| Version speichern | Ctrl+S | ⌘S |
| Block löschen | Delete / Backspace | Delete / Backspace |
| An Kanten einrasten | S | S |
| Vergrößern / verkleinern | + / − | + / − |
| Einpassen | 0 | 0 |
| Tastenkürzel | Shift+/ | Shift+/ |

Esc beendet die Eingabe. Wiederhole J oder L für bis zu 4×. Halte Alt oder Option beim Ziehen, um das Einrasten zu umgehen.

## Verlauf

Öffne dieselbe Quelle und denselben Speicherort für die neueste Version. Standard ist `projects/<id>`. Ein eigener Speicherort verwendet `rea-video-gui/<id>`, ohne den Verlauf zu verschieben. Behalte Originale und Anhänge, JSON enthält nur Verweise.

| OS | Speicherort |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

Gib dem Agenten die aktuelle `HANDOFF.md`. Jeder Ordner `exports/<version>/` enthält Auftrag, `edit.json` und `remake/intent.yaml` mit swaps und adapt. `adapt.at` markiert den Start. Ende und Bildbereich stehen in edit.json. Neue Aktionen ersetzen frühere mit Start im Bereich. Anhänge liegen in `assets/`, MP4 und Prüf-JSON in `renders/`.

Öffne unter `Verlauf` eine alte Version oder importiere JSON. Speichern erzeugt eine neue Version. Hat ein anderes Fenster gespeichert, lade vor dem Aktualisieren die JSON-Datei herunter.

`JSON herunterladen` → `downloads/` · 0.4.10

## Von der Analyse mit REA Video zum Schnitt mit Capsule Cinema

[![rea-video-gui 0.4.8 · Original und Nachtszene über den Spuren für Requisiten und Handlung von Sekunde 2 bis 4](../assets/editor-de.png)](../assets/editor-de.png)

Klicke unten auf **Mehrspur** und wähle über dem Video **Vergleich**. Links steht das Original, rechts der Ersatz.

1. Führe mit [REA Video](https://github.com/JuneYaooo/rea-video) `rea-video decompose ref.mp4 -o episode/package --lang en` aus. Liegt die Analyse bereits vor, öffne `episode` und wähle REA Video. Bewahre `VIDEO.md`, das passende Originalvideo, `video/shots/` und `breakdown.json` zusammen auf.
2. Behalte Zeichenstil, Bildausschnitt und Schnittrhythmus bei. Nutze `swaps` für Rollenwechsel im gesamten Film. Ersetze auf P1 von Sekunde 20 bis 29 den Keks durch Shampooschaum. Beschreibe auf M1, wie der Welpe den Schaum reicht und das Schaf der Katze den Kopf massiert. Prüfe die Haltung auf K1.
3. Wähle **Version speichern**, dann **Verlauf → Anfrage kopieren**. Gib dem Agenten die Pfade zu `HANDOFF.md` und zum Analyseordner. Bitte zuerst um einen Vorschlag für Schlüsselbilder und die Anzahl der Modellaufrufe. `adapt.at` enthält die Startzeit. Das genaue Ende steht in `edit.json` derselben Version.

Für den manuellen Ablauf kopiere das gesamte Analysepaket in einen neuen Arbeitsordner. Aktiviere im Stammverzeichnis von [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) die Python-3.12-Umgebung mit `rea-video` im PATH. Setze unter macOS oder Linux `PKG` auf den Ordner mit der Kopie von `VIDEO.md`.

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

Prüfe `brief/remake_brief.md` und `brief/recipe_options.md`. Für den allgemeinen Ablauf überträgst du die Änderungen aus der exportierten `remake/intent.yaml` in `$PKG/remake/intent.yaml` und prüfst die Bildpfade. Die Originalanalyse bleibt beim Speichern unverändert.

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` listet die Aufgaben auf. Eine Einheit kann mehrere Einstellungen umfassen. Ersetze die Option erst nach Freigabe von Umfang und Kosten durch eine gültige ID wie `--only G2`, um eine Einheit zu testen. Vorhandene Clips kannst du in `remake/mine.json` über die Einstellungsnummer und den absoluten Pfad zuordnen.

```sh
python scripts/remake_reference.py assemble "$PKG"
```

Prüfe `remake/status.md` auf Platzhalter, `remake/compare.mp4` auf saubere Übergänge und `remake/remake.mp4` auf den Originalton.

## Quellcode, Terminal und Build

Nutze im Projektstamm Python 3.12, FFmpeg und FFprobe. Verfügbar sind `--version`, `--self-test` (Video und HTTP), `--lang` (dieser Start), `--project "/absolute/path"` (ein Treffer) und `--no-browser` (URL ausgeben). Auf dem Mac nutze `rea-video-gui.app/Contents/MacOS/rea-video-gui`. Setze `REA_GUI_DATA` für den Datenordner. Übersetzungen liegen in `app/locales.json`.

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang de
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

Installiere Rust Stable und die [Tauri-Abhängigkeiten](https://v2.tauri.app/start/prerequisites/). Erstelle die App auf dem Zielsystem.

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
