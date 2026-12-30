# <img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.2

[English](../README.md) · [简体中文](README_zh.md) · [Русский](README_ru.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Español](README_es.md) · [Português](README_pt.md) · **Français** · [Deutsch](README_de.md) · [Tiếng Việt](README_vi.md) · [বাংলা](README_bn.md) · [Türkçe](README_tr.md)

## Modifiez un seul plan en gardant le rythme du montage.

Ouvrez une vidéo ou une analyse REA Video et délimitez un passage sur la timeline. Rédigez des consignes pour un agent IA ou assemblez vos propres images et sons. Le montage local ne demande ni compte ni clé API.

**[Télécharger l’exemple · ZIP](assets/sample/Sail.zip)**　·　[Voir le résultat · MP4](assets/sample/Sail-edit.mp4)　·　[Guide pratique](guides/fr.md)

![À gauche, la vidéo d’origine. À droite, le montage. Sur les six secondes de navigation, seule la séquence de 2 à 4 secondes passe en nuit.](assets/sail.gif)

*À gauche, la vidéo d’origine. À droite, le montage. Sur les six secondes de navigation, seule la séquence de 2 à 4 secondes passe en nuit.*

## Installation et lancement

Téléchargez l’archive de votre système sur [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2). Décompressez-la entièrement et gardez le lanceur avec les dossiers fournis. Installez [FFmpeg](https://ffmpeg.org/download.html) avec FFprobe et ajoutez les deux commandes au PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui`

## Prise en main · Passer le deuxième plan en nuit

1. Décompressez le ZIP d’exemple et déposez le dossier **Daylight** dans la fenêtre de l’application. Si plusieurs choix apparaissent, sélectionnez `Sail.mp4` puis `Ouvrir`.
2. À gauche, choisissez **02 Open water**. Dans `Scène`, remplissez `Accessoires` et `Action` comme ci-dessous.
   - **P1** · Croissant de lune et étoiles
   - **M1** · Garde le cap du voilier. Seul le deuxième plan passe en nuit.
3. Dans `Médias` → `Remplacer la vidéo`, choisissez `Night.mp4` fourni dans le ZIP. Utilisez `Comparer` pour vérifier que le voilier est au même endroit dans les deux vues.
4. Cliquez sur `Enregistrer la fiche` pour enregistrer les consignes. Pour créer le MP4, choisissez `Médias` → `Calculer et vérifier`.

![Comparaison du plan original et du plan de nuit au-dessus des pistes accessoires et action entre 2 et 4 secondes](assets/editor-fr.png)

**Contrôle de l’exemple**　960 × 540 · 24 fps · [Rapport de contrôle](assets/sample/check.json)

Les images 48 à 95 sur 144 ont été remplacées. Les pistes vidéo et audio durent six secondes et le décodage a réussi. L’exemple est muet.

## Que peut-on modifier ?

| Objectif | Méthode |
| --- | --- |
| Changer le rôle principal sur toute la vidéo | Indiquez les deux noms et joignez une image de référence dans `Rôles`. |
| Diriger une action précise | Décrivez les accessoires sur P1 et les mouvements sur M1. Vérifiez les images clés sur K1. |
| Remplacer uniquement le son | Ajoutez un fichier audio dans `Médias` et réglez le volume du passage sur A1. |

## Transmettre les consignes à un agent IA

Un simple MP4 suffit. Pour reprendre une analyse [REA Video](https://github.com/JuneYaooo/rea-video), ouvrez le dossier contenant `VIDEO.md` et la vidéo d’origine. Vous pouvez utiliser [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) séparément pour produire de nouveaux clips.

| 01 · Analyse | 02 · Consignes | 03 · Production | 04 · Montage et contrôle |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Après l’enregistrement, choisissez `Historique` → `Copier la demande à l’agent`. Envoyez le chemin copié avec une demande de ce type.

> Lis HANDOFF.md et le fichier edit.json de la même version. Résume les modifications du deuxième plan. Conserve l’original et montre-moi d’abord les deux raccords et les images clés à vérifier. Attends mon accord avant tout envoi de fichiers ou toute génération payante.

**Exemples de fichiers**　[HANDOFF.md](assets/sample/fr/HANDOFF.md) · [edit.json](assets/sample/fr/edit.json) · [remake/intent.yaml](assets/sample/fr/remake/intent.yaml)

Les chemins sont simplifiés. Utilisez vos propres enregistrements pour la production.

## Questions fréquentes

### Pourquoi le texte ne change-t-il pas le MP4 ?

Le texte et les images clés servent de consignes. L’application ne génère pas de vidéo et ne transmet aucun fichier. Ajoutez un clip pour remplacer l’image.

### Le dépôt d’un dossier crée-t-il une copie ?

L’application de bureau 0.2 ouvre l’original. Le navigateur copie les fichiers déposés dans `imports/`. Utilisez `Parcourir…` pour ouvrir l’original.

### Comment reprendre un montage ?

Rouvrez la même source et le même emplacement de sauvegarde. Pour une copie de la version 0.1, ouvrez son dossier dans `imports/`. Gardez les pièces jointes, car le JSON ne contient que leurs références.

### Pourquoi un seul plan apparaît-il ?

Sans données de découpage, la vidéo forme un seul plan. Sélectionnez un passage ou placez `timeline.json` à côté de la vidéo comme dans l’exemple.

### Comment diagnostiquer un problème ?

Lancez le programme avec `--self-test`. Pour signaler une erreur, précisez le système, la version, les étapes et le message affiché. Retirez les chemins privés et l’adresse du serveur local.

---

**[Raccourcis, stockage et compilation](guides/fr.md)** · [Composants tiers](../THIRD_PARTY.md)

`Enregistrer la fiche`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang fr` · `--project` · `--self-test` · `--no-browser`
