# rea-video-gui 0.4.10 · Guide pratique

[← README](../README_fr.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · **Français** · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

## Guide en images

**[Télécharger l’exemple · ZIP](../assets/sample/Sail.zip)**

### 1 · Open water · 2–4 s

Décompressez le ZIP d’exemple et déposez le dossier **Daylight** dans la fenêtre de l’application. Si plusieurs choix apparaissent, sélectionnez `Sail.mp4` puis `Ouvrir`.

Sélectionnez **Open water** à gauche. Dans **Scène**, vérifiez la plage de 2 à 4 secondes et renseignez les accessoires et l’action.

[![Scène · Open water · 2–4 s · Accessoires / Action](../assets/scene-fr.png)](../assets/scene-fr.png)

### 2 · Cibler

Sous la vidéo, cliquez sur **◎ Cibler** et entourez le soleil. Ce cercle désigne la cible, inutile de le remplir.

**Élément à remplacer** · Soleil　→　**Remplacer par** · Croissant de lune

> Remplace le soleil par un croissant de lune et ajoute des étoiles. Garde le cap du voilier.

[![Cibler · Soleil → Croissant de lune · 2–4 s](../assets/sketch-fr.png)](../assets/sketch-fr.png)

### 3 · Vérifier la demande

Cochez le seul calque à transmettre et cliquez sur **Requête à l’agent**. Vérifiez la consigne et la plage de 2 à 4 s, puis choisissez **Préparer les retouches**. Les modifications en attente sont enregistrées dans une version.

[![Vérifier la demande · Soleil → Croissant de lune · 2–4 s](../assets/review-fr.png)](../assets/review-fr.png)

**Requête à l’agent** → **Préparer les retouches** → **Copier**

Sélectionnez le passage, écrivez votre consigne et vérifiez les calques cochés. Collez la demande et le chemin de `request.json` dans un assistant de bureau qui peut lire le dossier du projet, puis envoyez le message. La copie seule ne transmet rien.

### 0.4.10 · Actions rapides `⌘K / Ctrl+K`

Le menu **☰** regroupe les réglages, la distribution, la production avancée et l’historique. Choisissez un calque à gauche, annotez la vidéo avec les outils situés dessous et écrivez les consignes à droite. Ouvrez **•••** pour appliquer ou annuler la modification.

**Enregistrer la version** `⌘S / Ctrl+S` · ☑ **Requête à l’agent** → `request.json` · **Demandes et résultats**

**Toute la plage** · La sélection groupée ajoute les calques de la vidéo actuelle. Cochez séparément ceux des autres vidéos et confirmez avant de copier. Rouvrez la demande pour comparer le résultat reçu.

Au démarrage et à l’ouverture d’un dossier, l’application affiche la fenêtre de sélection du système. Sur Mac, choisissez un dossier ou une vidéo dans la même fenêtre. Annulez au démarrage ou cliquez sur **▾** pour accéder aux vidéos, aux projets récents, au glisser-déposer et au dossier de sauvegarde.

Montez vos vidéos et analyses REA Video localement, puis enregistrez les consignes plan par plan pour un agent. Python, Pillow, PyYAML sont inclus. Aucun compte, clé API ou installation de REA Video ou Capsule Cinema n’est nécessaire.

Téléchargez l’archive de votre système sur [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Décompressez-la entièrement et gardez le lanceur avec les dossiers fournis. Installez [FFmpeg](https://ffmpeg.org/download.html) avec FFprobe et ajoutez les deux commandes au PATH.

Sélectionnez une unité sur la piste G pour consulter l’analyse REA. Choisissez un modèle et une recette dans Production et vérifiez les modifications avec Dry Run. Définissez séparément les images de début et de fin.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Contrôle local](../../AGENTS.md)** · Activer → Copier l’ID de session  
Un agent sur cet ordinateur peut lire les images et l’état du projet, modifier les croquis et enregistrer les changements. Une action manuelle suspend l’automatisation. La session prend fin au changement de projet ou après 15 minutes sans requête.

**⚙ Préférences** · macOS `⌘,` · Windows / Linux `Ctrl+,`

Général · Langue d’affichage · Raccourcis clavier · Croquis · Chronologie · Instructions à l’agent

Par défaut, l’agent choisit les compétences et la méthode. Vous pouvez les attribuer par étape dans les préférences. Pour une retouche ou une production, le texte copié inclut une consigne courte et le chemin de `request.json` qui précise le périmètre, les références et les autorisations.

## Demandes · 0.4.10

Exécutez la demande dans le client de bureau. `$rea-video` analyse et vérifie la source. `$capsule-cinema` réutilise les résultats. Après réception de `complete.json`, vérifiez les rapports et les fichiers manquants dans Analyse, puis enregistrez le ZIP.

Dans **Demandes et résultats**, regroupez les calques de plusieurs images ou rédigez une consigne. Importez les éléments choisis, comparez puis validez ou refusez le résultat. Restaurez la version précédente depuis l’historique.

**Importer le plan** → [review-plan.json](../assets/sample/review-plan.json) · **Comparer** → **Historique des décisions**

La validation vidéo remplace les images entières de cette plage. Le son reste intact.

## 0.4.10 · D / X / Enter

**Ajouter une retouche** · **Propriétés** · **Plage de retouche** · **Plage de travail** · **Masquer les pistes vides**

Le projet s’ouvre sur un canevas unique. Sélectionnez une plage sur la pellicule. **D** active le stylo et **Esc** désactive l’outil sans effacer les traits. Cliquez sur une fiche pour retrouver le calque. Vous pouvez continuer à dessiner après avoir appliqué ou copié les retouches choisies. Annuler abandonne uniquement les changements depuis la dernière application.

Réglez le pinceau avec **Option/Alt + molette** ou **[ / ]**. Faites glisser un numéro pour le déplacer. Cliquez dans un espace vide pour fermer la note. L’aperçu final enregistre les modifications en attente.

**B** Stylo · **E** Gomme · **P** Polygone · **M** Pinceau de mouvement · **T** Texte

**V** Sélection · **X** Remplacer · **Shift+B** Ajouter · **Shift+E** Supprimer · **Shift+P** Protéger · **Shift+M** Action · **Shift+T** Note

**Outils avancés** → **L** Lasso · **P** Polygone · **Space** Déplacer · **▦** Storyboard

Modifications → Tout sélectionner → Copier la sélection → Aperçu de la copie → Copier

`sketches/<id>/directions.json` · `CHANGES.md` · `changes.json` · `changes/<stage>.json`

### Transmettre uniquement les modifications du croquis

**Historique → Modifications → version → Croquis → Demande personnalisée**

Modifiez la **Demande personnalisée**, consultez l’**Aperçu de la copie** puis cliquez sur **Copier la demande**. La demande par défaut, votre texte et le chemin sont copiés ensemble. Le texte est mémorisé localement par projet et par étape.

```text
{project} · {stage} · {units}
Modifie uniquement les passages des croquis révisés. Conserve le style et les personnages. Montre-moi les images clés révisées et attends mon accord avant tout envoi à Google Flow ou toute génération vidéo.
```

La copie mémorise le texte pour ce projet et cette étape. Videz le champ pour copier uniquement la demande par défaut.

`{project}` → Remake257 · `{stage}` → Croquis · `{units}` → G7, G8, G9, G10 · `{version}` → 20261230-105000-123456

Les ajouts ou modifications dans **Mise en scène** figurent dans le champ `note` de `changes/sketch.json`. Les notes inchangées peuvent être omises. Répétez les contraintes essentielles dans la conversation. Le chemin copié suppose que l’agent a accès au fichier et à la version de référence.

### Donner des consignes écrites sans croquis

Indiquez un chemin de projet accessible à l’agent, la plage de temps, l’action, les éléments à conserver et le résultat à présenter en premier.

```text
Dans Remake257, remplace les biscuits par de la mousse de shampoing entre 20 et 29 secondes. Le chiot fait mousser le shampoing et Maru masse la tête du chat. Garde le style, les personnages, le cadrage et les autres plans. Montre-moi les images clés et attends mon accord avant tout envoi ou toute génération vidéo.
```

## Démarrage

Décompressez le paquet complet, gardez sa structure et ouvrez la fenêtre dédiée de Tauri 2.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.4.10-linux-x64.tar.gz
cd rea-video-gui-0.4.10-linux-x64
./rea-video-gui
```

Enregistrez avant de fermer et quittez avec **⏻**. Sur Mac, le Dock permet de retrouver la fenêtre.

La langue choisie est mémorisée. Le mode automatique suit le navigateur et utilise l’anglais par défaut. Enregistrez avant de changer.

## Ouvrir un projet

Déposez un dossier sur l’accueil ou dans la fenêtre d’ouverture. L’application ouvre le dossier original sans copie. Si plusieurs choix apparaissent, sélectionnez-en un et cliquez sur **Ouvrir**.

Retrouvez l’historique avec les mêmes chemins source et de sauvegarde. Dans le navigateur, le dépôt copie encore les fichiers dans `imports/`. Conservez les anciennes copies et leurs historiques distincts.

- La lecture MP4, MOV, M4V et WebM dépend du navigateur. Préférez MP4 avec H.264 et AAC. Sans découpage, la vidéo forme un seul plan.
- REA requiert `VIDEO.md` ou `package/VIDEO.md` v1 et la source. L’éditeur lit `video/shots/01.md` ou le `work/ref.json` correspondant ainsi que `remake/intent.yaml`. Les autres vidéos de base doivent avoir les mêmes dimensions, cadence et nombre d’images.
- La recherche suit `output/flow`, `flow`, `out`, `output`. À côté de la vidéo, `timeline.json` peut fournir une liste de plans avec `start` et `duration` en secondes si la durée totale correspond.

## Montage et export

1. Dans `Réglages`, décidez des 15 éléments à garder, modifier ou retirer. Décrivez chaque changement. Dans `Rôles`, précisez les noms avant et après et joignez une référence.
2. Choisissez un plan ou tracez une plage. Dans `Scène`, indiquez rôles, accessoires, actions, dialogues et bruitages. Exemple entre 2 et 4 secondes, le personnage recueille de la mousse de savon dans ses mains.
3. Vérifiez les `Images clés`, indiquez leur état et copiez les consignes d’image et de vidéo dans `Consigne`. Comparez côte à côte, par volet ou superposition. Cliquez sur `Enregistrer la version`. Aucun envoi ni appel à un service de génération.
4. Dans `Remplacer vidéo/audio`, remplacez image ou son séparément, réglez le volume puis utilisez `Exporter la plage en MP4` ou `Calculer et vérifier`. Seuls les médias modifient le MP4. Joignez PNG/JPG, MP4/MOV ou WAV/MP3/M4A de 150 Mo maximum chacun. La dernière image ou du silence complète les clips courts. Le contrôle porte sur les images, la résolution, la cadence, la durée audio et le décodage.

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
| Enregistrer la version | Ctrl+S | ⌘S |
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

`Télécharger le JSON` → `downloads/` · 0.4.10

## De l’analyse REA Video au montage dans Capsule Cinema

[![rea-video-gui 0.4.8 · Comparaison du plan original et du plan de nuit au-dessus des pistes accessoires et action entre 2 et 4 secondes](../assets/editor-fr.png)](../assets/editor-fr.png)

Choisissez **Multipiste** en bas et **Comparer** au-dessus de la vidéo. La source est à gauche, le nouveau clip à droite.

1. Avec [REA Video](https://github.com/JuneYaooo/rea-video), exécutez `rea-video decompose ref.mp4 -o episode/package --lang en`. Si l’analyse existe, ouvrez `episode` et choisissez REA Video. Gardez ensemble `VIDEO.md`, la vidéo source correspondante, `video/shots/` et `breakdown.json`.
2. Conservez le style, le cadrage et le rythme. Réservez `swaps` aux changements de distribution sur tout le film. De 20 à 29 secondes, remplacez le biscuit par de la mousse de shampoing sur P1. Sur M1, précisez que le chiot tend la mousse et que la brebis masse la tête du chat. Vérifiez la pose sur K1.
3. Cliquez sur **Enregistrer la version**, puis **Historique → Copier la demande à l’agent**. Donnez à l’agent les chemins de `HANDOFF.md` et de l’analyse. Demandez d’abord les images clés envisagées et le nombre d’appels. `adapt.at` indique le début. La limite de fin figure dans le `edit.json` de la même version.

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
