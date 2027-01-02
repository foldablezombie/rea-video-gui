<div align="center"><h1><img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

[English](../README.md) | [한국어](README_ko.md) | [简体中文](README_zh.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Español](README_es.md) | [Português](README_pt.md) | [Français](README_fr.md) | **Deutsch** | [Tiếng Việt](README_vi.md) | [বাংলা](README_bn.md) | [Türkçe](README_tr.md)

## Ändere, was du willst. Behalte, was du liebst.

Zeichne direkt ins Videobild, was du ändern und was du schützen möchtest. Vergleiche die Varianten und übernimm nur den gewünschten Bereich.

**Mit deinem bestehenden KI-Abo kannst du gegenüber einer nutzungsbasierten API deutlich sparen.**<br>
Du kannst in deiner KI-Desktop-App eine Szene mehrfach analysieren lassen und Änderungen anfordern. Innerhalb deines Kontingents fallen dafür keine zusätzlichen API-Gebühren an. Die Videogenerierung kann extra kosten.

[**▶ 20-Sekunden-Animation ansehen (Englisch)**](assets/approve-en.mp4) · [Beispiel ausprobieren](assets/sample/Sail.zip) · [Abo- und API-Kosten vergleichen](README_de.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · Original und Nachtszene über den Spuren für Requisiten und Handlung von Sekunde 2 bis 4](assets/editor-de.png)](assets/editor-de.png)

**Eine eigene grafische Oberfläche für [REA Video](https://github.com/JuneYaooo/rea-video) und [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)**

Gestalte Videos mit deinem bestehenden KI-Abo neu. Dieser unabhängig entwickelte Editor zeigt die von REA Video erkannten Einstellungen auf der Zeitleiste. Markiere Änderungen und Schutzbereiche und übergib den Auftrag über deinen KI-Desktop-Agenten an Capsule Cinema.

[**KI-Videoeditoren im Vergleich**](README_de.md#compare) · [Warum dein bestehendes KI-Abo nutzen?](README_de.md#subscription) · [Anleitung in Bildern](README_de.md#walkthrough)

</div>

Sende diese Zeile an einen KI-Agenten, der auf deinem Rechner Software installieren kann.

```text
Installiere https://github.com/foldablezombie/rea-video-gui auf meinem Rechner. Installiere auch alle drei Skills in der Reihenfolge im README.
```

<div align="center">

**[Beispiel herunterladen · ZIP](assets/sample/Sail.zip)**　·　[Ergebnis ansehen · MP4](assets/sample/Sail-edit.mp4)　·　[Handbuch](guides/de.md)

</div>

## Eine einzelne Einstellung ändern

1. **Schnitt finden.** Prüfe die von [REA Video](https://github.com/JuneYaooo/rea-video) erkannten Einstellungen und Bewegungen. Wähle beim Segelboot die Sekunden 2 bis 4.
2. **Änderung markieren.** Male den Himmel an und schütze das Boot. Kopiere den Auftrag für die markierten Ebenen in eine KI-Desktop-App mit Zugriff auf den Projektordner. Der Editor braucht keinen API-Schlüssel.
3. **Ergebnis prüfen.** Fordere vor der Videogenerierung ein Schlüsselbild über [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) an. Vergleiche Original, Schnitt und Vorschlag nebeneinander. Prüfe die Masken und gib nur den Himmel frei. **Masken prüfen → Auswahl freigeben**

> Die normale Videofreigabe ersetzt das ganze Bild im ausgewählten Zeitraum. Prüfe für Teiländerungen den Schutzbereich und die Ankerbilder, bevor du die Auswahl freigibst.

<a id="compare"></a>

## KI-Videoeditoren im Vergleich

**Direkte Integration** · Der Editor öffnet das `VIDEO.md`-Paket von REA Video und prüft `remake/jobs.json` mit dem lokal installierten Capsule Cinema, ohne Videos zu erzeugen. Die Unterstützung desselben KI-Agenten allein belegt keine Integration.

| Produkt | REA Video | Capsule Cinema | KI-Anbindung | Schwerpunkt | Zeichnen im Bild | Prüfen und übernehmen |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](../AGENTS.md) | [✓ `VIDEO.md`](../app/projects.py) | [✓ `jobs.json`](../app/planning.py) | Codex Desktop / Claude Code · Auftrag an Desktop-Agenten | Einstellungen analysieren, Figuren und Aktionen ändern | Ziel, Form, Bearbeitungs- und Schutzmasken | Schlüsselbild prüfen und Bereich außerhalb der Schutzmaske freigeben |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | Unbestätigt | Unbestätigt | Claude Code / Codex | Analyse und Nachbau mit Style Spy | Stift in der Vorschau | Referenz und Schnitt nebeneinander vergleichen |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | Unbestätigt | Unbestätigt | Claude Code / Codex / Gemini | Dialogschnitt und Stilextraktion (Alpha) | Zeichnen und Einrahmen in Bild oder Zeitraum | Vergleichen, behalten, überarbeiten oder ablehnen |
| [CNEX Cut](https://www.cnexcut.com/assistant) | Unbestätigt | Unbestätigt | Claude Desktop / Claude Code (MCP) | Dialogsuche, Clipanordnung und Untertitel | — | Änderungen live sehen und rückgängig machen |
| [Kadr](https://kadr.uk/en/) | Unbestätigt | Unbestätigt | Claude Code / Codex | Skripte und Schnitt pro Kanal automatisieren | — | Projekt vor dem Rendern anpassen |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | Unbestätigt | Unbestätigt | Claude / Codex (MCP) | Transkriptschnitt, Pausen und Untertitel | — | Im Browser anpassen oder rückgängig machen |
| [ButterCut](https://buttercut.io/) | Unbestätigt | Unbestätigt | Claude | Material sichten und Rohschnitt erstellen | — | In Premiere, Final Cut oder Resolve fertigstellen |

Die Produktnamen führen zu den offiziellen Quellen. „Unbestätigt“ oder ein Strich bedeutet, dass die Quelle die Funktion nicht bestätigt. Stand 2027-01-02.

<a id="subscription"></a>

## Warum dein bestehendes KI-Abo nutzen?

Wenn ein Editor nur kostenpflichtige API-Schlüssel unterstützt, kann jede Überarbeitung die Rechnung erhöhen. **Mit rea-video-gui fügst du den Auftrag in deine KI-Desktop-App ein und vergleichst das Ergebnis auf derselben Zeitleiste.** Für Aufgaben innerhalb deines Kontingents fallen keine zusätzlichen API-Gebühren an.

Für den lokalen Schnitt und Vergleich brauchst du kein Konto. Die Grenzen deines Abos gelten weiterhin. Für die Videoerzeugung können zusätzliche Kosten anfallen.

### Geschätzter API-Gegenwert pro Dollar Abogebühr · Beispieltarife 10–77×

Bei voller Nutzung entspricht ein Dollar Abogebühr laut Grafik 10 Dollar API-Nutzung bei OpenCode Go und 77 Dollar bei Claude Max 5x. ChatGPT Plus erreicht 15× und Google AI Pro 21×.

<p align="center">
  <img src="assets/ai-subscription-api-comparison.jpg" width="400" alt="Geschätzter API-Gegenwert pro Dollar Abogebühr">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

Der niedrigste Wert liegt bei 5× für OpenCode Go Plus. Einige Schätzungen verwenden die Preise anderer Modelle. Die tatsächlichen Schnittkosten hängen vom Modell und der Nutzung ab.

<a id="walkthrough"></a>

## Probier diese Anweisung aus

**[Beispiel herunterladen · ZIP](assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

Klicke unter dem Video auf **◎ Zeigen** und kreise die Sonne ein. Der Kreis markiert das Ziel und muss nicht ausgemalt werden.

**Ersetzen von** · Sonne　→　**Ersetzen durch** · Mondsichel

> Ersetze die Sonne durch eine Mondsichel und füge Sterne hinzu. Das Boot soll auf Kurs bleiben.

[![Zeigen · Sonne → Mondsichel · 2–4 s](assets/sketch-de.png)](assets/sketch-de.png)

Markiere nur die gewünschte Ebene und wähle **Agentenanfrage**. Prüfe den Auftrag und die Zeitspanne von 2,00 bis 4,00 s. Klicke auf **Änderungen anfordern**. Offene Änderungen werden als Version gespeichert.

[![Anfrage prüfen · Sonne → Mondsichel · 2–4 s](assets/review-de.png)](assets/review-de.png)

**Agentenanfrage** → **Änderungen anfordern** → **Kopieren**

Wähle den Abschnitt, beschreibe die Änderung und prüfe die angekreuzten Ebenen. Füge den Auftrag und den Pfad zu `request.json` in eine Desktop-KI mit Zugriff auf den Projektordner ein und sende die Nachricht. Beim Kopieren allein wird nichts gesendet.

## Installation und Start

### Drei erforderliche Skills für KI-Remakes mit Google Flow

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · Analysiert Einstellungen und Bewegungen und erstellt `VIDEO.md`.
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · Erstellt aus Analyse und Anweisungen ein Produktionsrezept und bereitet Schlüsselbilder und Clips vor.
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · Prüfe den geschätzten Credit-Verbrauch im Browser. Erstelle die freigegebenen Clips in Google Flow und lade sie ohne separaten Google-API-Schlüssel herunter.

Installiere alle drei Skills in der angegebenen Reihenfolge, um das Material zu analysieren und neue Clips mit Google Flow zu erstellen. MP4-Dateien kannst du auch ohne sie lokal öffnen, vergleichen und vorhandene Clips zusammenfügen.

### Installation per KI-Agent

```text
Installiere https://github.com/foldablezombie/rea-video-gui auf meinem Rechner.
Installiere die neueste Version für mein System, FFmpeg und FFprobe sowie die drei folgenden Skills in dieser Reihenfolge mit ihren Abhängigkeiten. Prüfe die Installation ohne kostenpflichtige Generierung.
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

Beende den Agenten vollständig, starte ihn neu und prüfe, ob er alle drei Skills erkennt.

### Manuelle Installation

Lade das Archiv für dein System von [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases) herunter. Entpacke es vollständig und lass die Startdatei und die enthaltenen Ordner zusammen. Installiere [FFmpeg](https://ffmpeg.org/download.html) mit FFprobe und füge beide Programme zum PATH hinzu.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## Schnellstart · Die zweite Einstellung zur Nachtszene machen

1. Entpacke die Beispiel-ZIP und ziehe den Ordner **Daylight** ins App-Fenster. Bei mehreren Treffern wähle `Sail.mp4` und klicke auf `Öffnen`.
2. Wähle links **02 Open water**. Fülle unter `Szene` die Felder `Requisiten` und `Aktion` wie unten gezeigt aus.
   - **P1** · Mondsichel und Sterne
   - **M1** · Halte das Boot auf Kurs. Nur die zweite Einstellung spielt bei Nacht.

   [![Szene · Open water · 2–4 s · Requisiten / Aktion](assets/scene-de.png)](assets/scene-de.png)

3. Wähle unter `Bild/Ton ersetzen` → `Video ersetzen` die Datei `Night.mp4` aus dem Paket. Prüfe mit `Vergleich`, ob das Boot in beiden Ansichten an derselben Stelle ist.
4. Speichere die Anweisungen mit `Version speichern`. Für eine MP4-Datei wähle `Bild/Ton ersetzen` → `Rendern und prüfen`.

Klicke unten auf **Mehrspur** und wähle über dem Video **Vergleich**. Links steht das Original, rechts der Ersatz.

![Links das Original, rechts der Schnitt. Von den sechs Sekunden auf See sind nur die Sekunden 2 bis 4 bei Nacht zu sehen.](assets/sail.gif)

*Links das Original, rechts der Schnitt. Von den sechs Sekunden auf See sind nur die Sekunden 2 bis 4 bei Nacht zu sehen. Mit Night.mp4 aus der ZIP-Datei kannst du den Schnitt ohne KI-Generierung ausprobieren.*

**Prüfung des Beispiels**　960 × 540 · 24 fps · [Prüfbericht](assets/sample/check.json)

Von 144 Bildern wurden die Bilder 48 bis 95 ersetzt. Bild und Ton laufen jeweils sechs Sekunden. Die Dekodierung war erfolgreich. Das Beispiel ist stumm.

## Was kannst du ändern?

| Ziel | Vorgehen |
| --- | --- |
| Hauptrolle im gesamten Film neu besetzen | Gib unter `Rollen` beide Namen an und füge ein Referenzbild für die Umbesetzung hinzu. |
| Eine Bewegung festlegen | Beschreibe Requisiten auf P1 und die Bewegung auf M1. Prüfe die Schlüsselbilder auf K1. |
| Nur den Ton austauschen | Füge unter `Bild/Ton ersetzen` eine Audiodatei hinzu und regle auf A1 die Lautstärke für den Bereich. |

## Auftrag an einen KI-Agenten übergeben

Eine MP4-Datei genügt. Liegt eine Analyse von [REA Video](https://github.com/JuneYaooo/rea-video) vor, öffne das Paket mit `VIDEO.md` und dem Original. Für neue Clips kannst du zusätzlich [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) verwenden.

| 01 · Analyse | 02 · Regie | 03 · Produktion | 04 · Schnitt und Prüfung |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Wähle nach dem Speichern `Verlauf` → `Anfrage kopieren`. Sende den kopierten Pfad zusammen mit einem Auftrag wie diesem.

> Lies HANDOFF.md und die zugehörige edit.json. Fasse die Änderungen an der zweiten Einstellung zusammen. Bewahre das Original und zeige mir zuerst beide Übergänge und die noch ungeprüften Schlüsselbilder. Warte vor Uploads oder kostenpflichtiger Generierung auf meine Freigabe.

Beim Start und beim Öffnen eines Ordners erscheint der Systemdialog. Auf dem Mac kannst du Videos und Ordner im selben Fenster wählen. Brich den Dialog beim Start ab oder klicke auf **▾**, um ein Video oder ein kürzlich verwendetes Projekt zu öffnen, Ordner abzulegen oder den Speicherort zu wählen.

Der Agent wählt Skills und Methoden standardmäßig selbst. In den Einstellungen kannst du Skills pro Schritt zuweisen. Bei Teiländerungen und Produktionsaufträgen enthält die Kopie eine kurze Anweisung und den Pfad zu `request.json` mit Umfang, Referenzen und Freigaben.

Führe die Anfrage in der Desktop-App aus. `$rea-video` prüft das gesamte Video. `$capsule-cinema` übernimmt die Analyse für die Produktion. Prüfe nach Eingang von `complete.json` die Berichte und fehlenden Dateien unter Analyse und speichere die ZIP-Datei.

### Nur Änderungen an der Skizze weitergeben

**Verlauf → Änderungen → Version → Skizze → Eigener Auftrag**

Passe **Eigener Auftrag** an, prüfe die **Kopiervorschau** und wähle **Änderungsauftrag kopieren**. Die App kopiert Standardauftrag, eigenen Text und Pfad zusammen. Der Text wird lokal pro Projekt und Arbeitsschritt gespeichert.

```text
{project} · {stage} · {units}
Ändere nur die Abschnitte der überarbeiteten Skizzen. Behalte Stil und Figuren bei. Zeige mir zuerst die neuen Schlüsselbilder. Warte vor dem Hochladen in Google Flow oder der Videogenerierung auf meine Freigabe.
```

### Anweisungen ohne Skizze formulieren

Nenne einen für den Agenten zugänglichen Projektpfad, den Zeitraum, die Handlung, was bleiben soll und was du zuerst sehen möchtest.

```text
Ersetze in Remake257 von Sekunde 20 bis 29 die Kekse durch Shampooschaum. Der Welpe schäumt das Shampoo auf und Maru massiert die Kopfhaut der Katze. Behalte Stil, Figuren, Bildausschnitt und alle anderen Szenen bei. Zeige mir die Schlüsselbilder und warte vor dem Hochladen oder der Videogenerierung auf meine Freigabe.
```

**Beispieldateien**　[HANDOFF.md](assets/sample/de/HANDOFF.md) · [edit.json](assets/sample/de/edit.json) · [remake/intent.yaml](assets/sample/de/remake/intent.yaml)

Die Pfade sind gekürzt. Verwende für die Produktion deine eigenen gespeicherten Dateien.

## Werkzeuge und Tastenkürzel

### Schnellaktionen `⌘K / Ctrl+K`

Über **☰** öffnen Sie Einstellungen, Besetzung, erweiterte Produktion und Verlauf. Wählen Sie links eine Ebene, markieren Sie das Video mit den Werkzeugen darunter und geben Sie rechts die Anweisung ein. Unter **•••** können Sie Änderungen anwenden oder verwerfen.

**Version speichern** `⌘S / Ctrl+S` · ☑ **Agentenanfrage** → `request.json` · **Anfragen und Ergebnisse**

**Bereich wählen** · Die Sammelauswahl fügt Ebenen des aktuellen Videos hinzu. Wähle Ebenen anderer Videos einzeln aus und bestätige sie vor dem Kopieren. Öffne denselben Auftrag erneut, um das Ergebnis zu vergleichen.

**⚙ Einstellungen** · macOS `⌘,` · Windows / Linux `Ctrl+,` · Allgemein · Anzeigesprache · Tastenkürzel · Skizze · Zeitleiste · Agentenanweisungen

Das Projekt öffnet sich auf einer Zeichenfläche. Ziehe einen Bereich im Filmstreifen auf. **D** wählt den Stift, **Esc** beendet das Werkzeug und erhält die Striche. Klicke auf eine Karte, um die Ebene zu bearbeiten. Nach dem Anwenden oder Kopieren der Auswahl kannst du weiterzeichnen. Abbrechen verwirft nur Änderungen seit der letzten Übernahme.

Wähle eine Einheit auf Spur G für die REA-Analyse. Wähle unter Produktion ein Modell und ein Rezept und prüfe die Änderungen mit Dry Run. Start- und Endbild lassen sich getrennt festlegen.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Lokale Steuerung](../AGENTS.md)** · Aktivieren → Sitzungs-ID kopieren<br>
Ein Agent auf diesem Computer kann Bilder und Bearbeitungsstand dieses Projekts lesen, Skizzen bearbeiten und Änderungen speichern. Manuelle Eingaben pausieren die Automatik. Ein Projektwechsel oder 15 Minuten ohne Anfragen beenden die Sitzung.

Unter **Anfragen und Ergebnisse** lassen sich Ebenen aus mehreren Bildern bündeln oder reine Textaufträge erstellen. Ausgewählte Planeinträge importieren, Ergebnisse vergleichen und freigeben oder ablehnen. Der Verlauf stellt frühere Stände wieder her. [rea.plan/1 · JSON](assets/sample/review-plan.json)

## Häufige Fragen

### Warum verändert mein Text die MP4-Datei nicht?

Text und Schlüsselbilder dienen als Anweisungen. Die App erzeugt kein neues Bildmaterial und lädt keine Dateien hoch. Füge einen Ersatzclip ein, um das Bild zu ändern.

### Wird der Ordner beim Ablegen kopiert?

Die Desktop-App 0.4.10 öffnet das Original. Der Browser kopiert abgelegte Dateien nach `imports/`. Nutze dort `Durchsuchen…` für das Original.

### Wie setze ich den Schnitt fort?

Öffne dieselbe Quelle mit demselben Speicherort. Öffne Kopien aus Version 0.1 direkt in `imports/`. Bewahre Anhänge auf, da die JSON-Datei nur darauf verweist.

### Warum sehe ich nur eine Einstellung?

Ohne Schnittdaten gilt das ganze Video als eine Einstellung. Markiere einen Bereich oder lege wie im Beispiel `timeline.json` neben die Videodatei.

### Wie grenze ich einen Fehler ein?

Starte das Programm mit `--self-test`. Nenne bei einer Fehlermeldung Betriebssystem, Version, Schritte und Fehlertext. Entferne private Pfade und die lokale Serveradresse.

---

**[Tastenkürzel, Speicherorte und Build](guides/de.md)** · [Drittanbieterkomponenten](../THIRD_PARTY.md)

`Version speichern`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang de` · `--project` · `--self-test` · `--no-browser`
