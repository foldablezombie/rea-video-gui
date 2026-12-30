# rea-video-gui 0.2 · Guide pratique

[← README](../README_fr.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · **Français** · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

Montez vos vidéos et analyses REA Video localement, puis enregistrez les consignes plan par plan pour un agent. Python, Pillow, PyYAML sont inclus. Aucun compte, clé API ou installation de REA Video ou Capsule Cinema n’est nécessaire.

Téléchargez l’archive de votre système sur [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2). Décompressez-la entièrement et gardez le lanceur avec les dossiers fournis. Installez [FFmpeg](https://ffmpeg.org/download.html) avec FFprobe et ajoutez les deux commandes au PATH.

## Démarrage

Décompressez le paquet complet, gardez sa structure et ouvrez la fenêtre dédiée de Tauri 2.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

Enregistrez avant de fermer et quittez avec **⏻**. Sur Mac, le Dock permet de retrouver la fenêtre.

Au démarrage, la première langue prise en charge dans les préférences du navigateur est prioritaire. pt-BR donne le portugais et zh-TW le chinois simplifié. En cas d’échec, l’anglais est utilisé. Enregistrez avant de choisir une langue ou Auto. Le choix concerne cet onglet et les nouvelles fiches. Vos textes et analyses restent intacts.

## Ouvrir un projet

Déposez un dossier sur l’accueil ou dans la fenêtre d’ouverture. L’application ouvre le dossier original sans copie. Si plusieurs choix apparaissent, sélectionnez-en un et cliquez sur **Ouvrir**.

Retrouvez l’historique avec les mêmes chemins source et de sauvegarde. Dans le navigateur, le dépôt copie encore les fichiers dans `imports/`. Conservez les anciennes copies et leurs historiques distincts.

- La lecture MP4, MOV, M4V et WebM dépend du navigateur. Préférez MP4 avec H.264 et AAC. Sans découpage, la vidéo forme un seul plan.
- REA requiert `VIDEO.md` ou `package/VIDEO.md` v1 et la source. L’éditeur lit `video/shots/01.md` ou le `work/ref.json` correspondant ainsi que `remake/intent.yaml`. Les autres vidéos de base doivent avoir les mêmes dimensions, cadence et nombre d’images.
- La recherche suit `output/flow`, `flow`, `out`, `output`. À côté de la vidéo, `timeline.json` peut fournir une liste de plans avec `start` et `duration` en secondes si la durée totale correspond.

## Montage et export

1. Dans `Réglages`, décidez des 15 éléments à garder, modifier ou retirer. Décrivez chaque changement. Dans `Rôles`, précisez les noms avant et après et joignez une référence.
2. Choisissez un plan ou tracez une plage. Dans `Scène`, indiquez rôles, accessoires, actions, dialogues et bruitages. Exemple entre 2 et 4 secondes, le personnage recueille de la mousse de savon dans ses mains.
3. Vérifiez les `Images clés`, indiquez leur état et copiez les consignes d’image et de vidéo dans `Consigne`. Comparez côte à côte, par volet ou superposition. Cliquez sur `Enregistrer la fiche`. Aucun envoi ni appel à un service de génération.
4. Dans `Médias`, remplacez image ou son séparément, réglez le volume puis utilisez `Exporter la plage en MP4` ou `Calculer et vérifier`. Seuls les médias modifient le MP4. Joignez PNG/JPG, MP4/MOV ou WAV/MP3/M4A de 150 Mo maximum chacun. La dernière image ou du silence complète les clips courts. Le contrôle porte sur les images, la résolution, la cadence, la durée audio et le décodage.

### Chronologie · Raccourcis clavier

Le temps est en minutes, secondes et images. L’image finale est exclue. R est en lecture seule. Glissez les blocs pour les déplacer ou leurs bords pour les raccourcir. Aucun chevauchement sur une même piste. Le verrouillage empêche les modifications et la désactivation exclut la piste de la fiche et du rendu.

**R** Source REA · **V1** Vidéo · **C1** Rôles · **P1** Accessoires · **M1** Action · **K1** Images clés · **T1** Dialogue · **S1** Bruitages · **A1** Audio

| Modifier | Windows / Linux | macOS |
| --- | --- | --- |
| Lecture / arrêt | Space | Space |
| Image précédente / suivante | ← → | ← → |
| Recul / arrêt / lecture | J K L | J K L |
| Première / dernière image | I O | I O |
| Lire la sélection | / | / |
| Scinder | Ctrl+B | ⌘B |
| Dupliquer | Ctrl+D | ⌘D |
| Annuler | Ctrl+Z | ⌘Z |
| Rétablir | Ctrl+Shift+Z | ⇧⌘Z |
| Enregistrer la fiche | Ctrl+S | ⌘S |
| Supprimer le bloc | Delete / Backspace | Delete / Backspace |
| Aligner sur les bords | S | S |
| Zoom avant / arrière | + / − | + / − |
| Ajuster | 0 | 0 |
| Raccourcis clavier | Shift+/ | Shift+/ |

Échap quitte la saisie. Répétez J ou L pour atteindre 4×. Maintenez Alt ou Option pour ignorer le magnétisme.

## Historique

Rouvrez la même source et le même emplacement pour retrouver la dernière version. Le dossier par défaut est `projects/<id>`. Un emplacement personnalisé utilise `rea-video-gui/<id>` sans déplacer l’historique. Gardez les originaux et pièces jointes, le JSON ne contient que des références.

| OS | Emplacement |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

Transmettez au besoin le dernier `HANDOFF.md` à l’agent. Chaque `exports/<version>/` contient la fiche, `edit.json` et `remake/intent.yaml` avec swaps et adapt. `adapt.at` marque le début. La fin et les images sont dans edit.json. Une action remplace celles qui commencent dans sa plage. Les pièces jointes sont dans `assets/`, le MP4 et le JSON de contrôle dans `renders/`.

Ouvrez une ancienne version ou importez un JSON dans `Historique`. Enregistrer crée une nouvelle version. Si une autre fenêtre a enregistré, téléchargez le JSON avant de recharger.

`Télécharger le JSON` → `downloads/` · 0.2

## De l’analyse REA Video au montage dans Capsule Cinema

![Plan 11 en comparaison côte à côte avec analyse REA et montage multipiste](../assets/editor.png)

*v0.1* · Sélectionnez un plan à gauche pour lire son analyse REA à droite. Comparez les images au centre et délimitez la modification sur les pistes du bas.

1. Avec [REA Video](https://github.com/JuneYaooo/rea-video), exécutez `rea-video decompose ref.mp4 -o episode/package --lang en`. Si l’analyse existe, ouvrez `episode` et choisissez REA Video. Gardez ensemble `VIDEO.md`, la vidéo source correspondante, `video/shots/` et `breakdown.json`.
2. Conservez le style, le cadrage et le rythme. Réservez `swaps` aux changements de distribution sur tout le film. De 20 à 29 secondes, remplacez le biscuit par de la mousse de shampoing sur P1. Sur M1, précisez que le chiot tend la mousse et que la brebis masse la tête du chat. Vérifiez la pose sur K1.
3. Cliquez sur **Enregistrer la fiche**, puis **Historique → Copier la demande à l’agent**. Donnez à l’agent les chemins de `HANDOFF.md` et de l’analyse. Demandez d’abord les images clés envisagées et le nombre d’appels. `adapt.at` indique le début. La limite de fin figure dans le `edit.json` de la même version.

Pour procéder manuellement, copiez tout le dossier d’analyse dans un nouvel espace de travail. À la racine de [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema), activez l’environnement Python 3.12 avec `rea-video` dans le PATH. Sous macOS ou Linux, faites pointer `PKG` vers le dossier contenant la copie de `VIDEO.md`.

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

Lisez `brief/remake_brief.md` et `brief/recipe_options.md`. Pour suivre la procédure générale, intégrez le fichier exporté `remake/intent.yaml` à `$PKG/remake/intent.yaml` et vérifiez les chemins des images. L’éditeur préserve l’analyse d’origine.

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` liste les tâches. Une unité peut couvrir plusieurs plans. Après validation du périmètre et du coût, remplacez cette option par un identifiant réel comme `--only G2` pour tester une unité. Si les clips sont prêts, associez leurs chemins absolus aux numéros des plans dans `remake/mine.json`.

```sh
python scripts/remake_reference.py assemble "$PKG"
```

Repérez les plans provisoires dans `remake/status.md`. Vérifiez les raccords dans `remake/compare.mp4` et le son d’origine dans `remake/remake.mp4`.

## Sources, terminal et compilation

À la racine, utilisez Python 3.12, FFmpeg et FFprobe. Les options sont `--version`, `--self-test` (vidéo et HTTP), `--lang` (ce lancement), `--project "/absolute/path"` (un résultat) et `--no-browser` (affiche l’URL). Sur Mac utilisez `rea-video-gui.app/Contents/MacOS/rea-video-gui`. Définissez `REA_GUI_DATA` pour les données. Traductions dans `app/locales.json`.

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang fr
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

Installez Rust stable et les [prérequis de Tauri](https://v2.tauri.app/start/prerequisites/). Compilez sur le système cible.

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
