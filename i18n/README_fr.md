<div align="center"><h1><img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

[English](../README.md) | [한국어](README_ko.md) | [简体中文](README_zh.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Español](README_es.md) | [Português](README_pt.md) | **Français** | [Deutsch](README_de.md) | [Tiếng Việt](README_vi.md) | [বাংলা](README_bn.md) | [Türkçe](README_tr.md)

## Modifiez ce que vous voulez. Gardez ce que vous aimez.

Dessinez sur la vidéo pour indiquer les zones à modifier et à protéger. Comparez les versions et intégrez uniquement la partie que vous validez.

**Votre abonnement IA peut vous faire économiser beaucoup par rapport à une API facturée à l’usage.**<br>
Vous pouvez répéter les analyses de plans et demander des retouches dans votre application IA de bureau sans frais d’API supplémentaires dans la limite de votre forfait. La génération vidéo peut être facturée séparément.

[**▶ Voir l’animation de 20 s (anglais)**](assets/approve-en.mp4) · [Essayer l’exemple](assets/sample/Sail.zip) · [Comparer les coûts de l’abonnement et de l’API](README_fr.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · Comparaison du plan original et du plan de nuit au-dessus des pistes accessoires et action entre 2 et 4 secondes](assets/editor-fr.png)](assets/editor-fr.png)

**Une interface graphique dédiée à [REA Video](https://github.com/JuneYaooo/rea-video) et [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)**

Recréez une vidéo avec votre abonnement IA actuel. Cet éditeur indépendant ouvre le découpage de REA Video sur la timeline. Marquez les zones à modifier et à protéger, puis transmettez vos consignes à Capsule Cinema par votre agent IA de bureau.

[**Comparatif des éditeurs vidéo IA**](README_fr.md#compare) · [Pourquoi utiliser votre abonnement actuel ?](README_fr.md#subscription) · [Guide en images](README_fr.md#walkthrough)

</div>

Pour installer le logiciel, envoyez cette ligne à un agent IA capable d’installer des programmes sur votre ordinateur.

```text
Installe https://github.com/foldablezombie/rea-video-gui sur mon ordinateur. Installe aussi les trois compétences dans l’ordre du README.
```

<div align="center">

**[Télécharger l’exemple · ZIP](assets/sample/Sail.zip)**　·　[Voir le résultat · MP4](assets/sample/Sail-edit.mp4)　·　[Guide pratique](guides/fr.md)

</div>

## Modifier un seul plan

1. **Repérez le plan.** Vérifiez le découpage et les mouvements relevés par [REA Video](https://github.com/JuneYaooo/rea-video). Pour le voilier, sélectionnez le passage de 2 à 4 secondes.
2. **Délimitez la retouche.** Peignez le ciel et protégez le bateau. Collez la demande des calques cochés dans une application IA de bureau ayant accès au dossier du projet. L’éditeur ne demande aucune clé API.
3. **Vérifiez le résultat.** Demandez une image clé à [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) avant la génération vidéo. Comparez la source, le montage et la proposition côte à côte. Vérifiez les masques et approuvez uniquement le ciel. **Vérifier les masques → Approuver la zone**

> L’approbation vidéo standard remplace toute l’image sur la plage choisie. Pour une retouche locale, vérifiez la zone protégée et les images d’ancrage avant d’approuver la zone sélectionnée.

<a id="compare"></a>

## Comparatif des éditeurs vidéo IA

**Intégration directe** · L’éditeur ouvre le dossier `VIDEO.md` de REA Video et lance la version installée de Capsule Cinema pour vérifier `remake/jobs.json` sans générer de vidéo. La compatibilité avec le même agent IA ne suffit pas à confirmer une intégration.

| Produit | REA Video | Capsule Cinema | Connexion IA | Usage principal | Dessin sur l’image | Contrôle et application |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](../AGENTS.md) | [✓ `VIDEO.md`](../app/projects.py) | [✓ `jobs.json`](../app/planning.py) | Codex Desktop / Claude Code · Demande à un agent de bureau | Analyse des plans, changement de personnages ou de gestes | Cible, forme, masques de retouche et de protection | Vérifier l’image clé et approuver la zone hors protections |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | Non vérifiée | Non vérifiée | Claude Code / Codex | Analyse et reconstruction avec Style Spy | Crayon sur l’aperçu | Comparer les images de référence au montage |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | Non vérifiée | Non vérifiée | Claude Code / Codex / Gemini | Montage de dialogues, extraction de style (alpha) | Dessins et cadres sur une image ou une plage | Comparer puis garder, réviser ou rejeter |
| [CNEX Cut](https://www.cnexcut.com/assistant) | Non vérifiée | Non vérifiée | Claude Desktop / Claude Code (MCP) | Recherche de dialogues, montage et sous-titres | — | Voir les changements en direct et les annuler |
| [Kadr](https://kadr.uk/en/) | Non vérifiée | Non vérifiée | Claude Code / Codex | Scripts et montage automatisés par chaîne | — | Modifier le projet avant le rendu |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | Non vérifiée | Non vérifiée | Claude / Codex (MCP) | Montage par transcription, silences et sous-titres | — | Modifier et annuler dans le navigateur |
| [ButterCut](https://buttercut.io/) | Non vérifiée | Non vérifiée | Claude | Dérushage et premier montage | — | Finaliser dans Premiere, Final Cut ou Resolve |

Les noms ouvrent les sources officielles. « Non vérifiée » ou un tiret indique une fonction sans confirmation dans la source citée. Vérification du 2027-01-02.

<a id="subscription"></a>

## Pourquoi utiliser votre abonnement actuel ?

Avec un éditeur qui impose une clé API facturée à l’usage, chaque révision peut augmenter la facture. **Avec rea-video-gui, collez la demande dans votre application IA de bureau et comparez le résultat sur la même timeline.** Les tâches couvertes par votre quota n’entraînent pas de frais d’API supplémentaires.

Le montage et la comparaison en local ne nécessitent aucun compte. Les limites de votre forfait s’appliquent et la génération vidéo peut être facturée séparément.

### Valeur estimée en API par dollar d’abonnement · Exemples de forfaits 10–77×

À quota entièrement utilisé, le graphique estime que chaque dollar d’abonnement équivaut à 10 dollars d’API pour OpenCode Go et à 77 pour Claude Max 5x. ChatGPT Plus atteint 15× et Google AI Pro 21×.

<p align="center">
  <img src="assets/ai-subscription-api-comparison.jpg" width="400" alt="Valeur estimée en API par dollar d’abonnement">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

Le minimum est de 5× pour OpenCode Go Plus. Certains calculs reprennent les tarifs d’autres modèles. Le coût de montage dépend du modèle et de votre usage.

<a id="walkthrough"></a>

## Essayez cette consigne

**[Télécharger l’exemple · ZIP](assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

Sous la vidéo, cliquez sur **◎ Cibler** et entourez le soleil. Ce cercle désigne la cible, inutile de le remplir.

**Élément à remplacer** · Soleil　→　**Remplacer par** · Croissant de lune

> Remplace le soleil par un croissant de lune et ajoute des étoiles. Garde le cap du voilier.

[![Cibler · Soleil → Croissant de lune · 2–4 s](assets/sketch-fr.png)](assets/sketch-fr.png)

Cochez le seul calque à transmettre et cliquez sur **Requête à l’agent**. Vérifiez la consigne et la plage de 2 à 4 s, puis choisissez **Préparer les retouches**. Les modifications en attente sont enregistrées dans une version.

[![Vérifier la demande · Soleil → Croissant de lune · 2–4 s](assets/review-fr.png)](assets/review-fr.png)

**Requête à l’agent** → **Préparer les retouches** → **Copier**

Sélectionnez le passage, écrivez votre consigne et vérifiez les calques cochés. Collez la demande et le chemin de `request.json` dans un assistant de bureau qui peut lire le dossier du projet, puis envoyez le message. La copie seule ne transmet rien.

## Installation et lancement

### Trois compétences requises pour recréer une vidéo avec Google Flow

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · Analyse les plans et les mouvements et crée `VIDEO.md`.
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · Transforme l’analyse et les consignes en recette de production et prépare les images clés et les clips.
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · Consultez le coût estimé en crédits dans le navigateur, puis générez et téléchargez les clips approuvés dans Google Flow sans clé API Google distincte.

Installez les trois compétences dans l’ordre indiqué pour analyser la vidéo et générer de nouveaux clips avec Google Flow. Vous pouvez ouvrir des MP4, comparer et assembler des clips existants en local sans ces compétences.

### Installation par un agent IA

```text
Installe https://github.com/foldablezombie/rea-video-gui sur mon ordinateur.
Installe la dernière version pour mon système, FFmpeg et FFprobe, puis les trois compétences ci-dessous dans cet ordre avec leurs dépendances. Vérifie l’installation sans lancer de génération payante.
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

Quittez complètement l’agent, relancez-le et vérifiez qu’il reconnaît les trois compétences.

### Installation manuelle

Téléchargez l’archive de votre système sur [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Décompressez-la entièrement et gardez le lanceur avec les dossiers fournis. Installez [FFmpeg](https://ffmpeg.org/download.html) avec FFprobe et ajoutez les deux commandes au PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## Prise en main · Passer le deuxième plan en nuit

1. Décompressez le ZIP d’exemple et déposez le dossier **Daylight** dans la fenêtre de l’application. Si plusieurs choix apparaissent, sélectionnez `Sail.mp4` puis `Ouvrir`.
2. À gauche, choisissez **02 Open water**. Dans `Scène`, remplissez `Accessoires` et `Action` comme ci-dessous.
   - **P1** · Croissant de lune et étoiles
   - **M1** · Garde le cap du voilier. Seul le deuxième plan passe en nuit.

   [![Scène · Open water · 2–4 s · Accessoires / Action](assets/scene-fr.png)](assets/scene-fr.png)

3. Dans `Remplacer vidéo/audio` → `Remplacer la vidéo`, choisissez `Night.mp4` fourni dans le ZIP. Utilisez `Comparer` pour vérifier que le voilier est au même endroit dans les deux vues.
4. Cliquez sur `Enregistrer la version` pour enregistrer les consignes. Pour créer le MP4, choisissez `Remplacer vidéo/audio` → `Calculer et vérifier`.

Choisissez **Multipiste** en bas et **Comparer** au-dessus de la vidéo. La source est à gauche, le nouveau clip à droite.

![À gauche, la vidéo d’origine. À droite, le montage. Sur les six secondes de navigation, seule la séquence de 2 à 4 secondes passe en nuit.](assets/sail.gif)

*À gauche, la vidéo d’origine. À droite, le montage. Sur les six secondes de navigation, seule la séquence de 2 à 4 secondes passe en nuit. Le fichier Night.mp4 fourni dans le ZIP permet de tester le montage sans générer de vidéo par IA.*

**Contrôle de l’exemple**　960 × 540 · 24 fps · [Rapport de contrôle](assets/sample/check.json)

Les images 48 à 95 sur 144 ont été remplacées. Les pistes vidéo et audio durent six secondes et le décodage a réussi. L’exemple est muet.

## Que peut-on modifier ?

| Objectif | Méthode |
| --- | --- |
| Changer le rôle principal sur toute la vidéo | Indiquez les deux noms et joignez une image de référence dans `Rôles`. |
| Diriger une action précise | Décrivez les accessoires sur P1 et les mouvements sur M1. Vérifiez les images clés sur K1. |
| Remplacer uniquement le son | Ajoutez un fichier audio dans `Remplacer vidéo/audio` et réglez le volume du passage sur A1. |

## Transmettre les consignes à un agent IA

Un simple MP4 suffit. Pour reprendre une analyse [REA Video](https://github.com/JuneYaooo/rea-video), ouvrez le dossier contenant `VIDEO.md` et la vidéo d’origine. Vous pouvez utiliser [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) séparément pour produire de nouveaux clips.

| 01 · Analyse | 02 · Consignes | 03 · Production | 04 · Montage et contrôle |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Après l’enregistrement, choisissez `Historique` → `Copier la demande à l’agent`. Envoyez le chemin copié avec une demande de ce type.

> Lis HANDOFF.md et le fichier edit.json de la même version. Résume les modifications du deuxième plan. Conserve l’original et montre-moi d’abord les deux raccords et les images clés à vérifier. Attends mon accord avant tout envoi de fichiers ou toute génération payante.

Au démarrage et à l’ouverture d’un dossier, l’application affiche la fenêtre de sélection du système. Sur Mac, choisissez un dossier ou une vidéo dans la même fenêtre. Annulez au démarrage ou cliquez sur **▾** pour accéder aux vidéos, aux projets récents, au glisser-déposer et au dossier de sauvegarde.

Par défaut, l’agent choisit les compétences et la méthode. Vous pouvez les attribuer par étape dans les préférences. Pour une retouche ou une production, le texte copié inclut une consigne courte et le chemin de `request.json` qui précise le périmètre, les références et les autorisations.

Exécutez la demande dans le client de bureau. `$rea-video` analyse et vérifie la source. `$capsule-cinema` réutilise les résultats. Après réception de `complete.json`, vérifiez les rapports et les fichiers manquants dans Analyse, puis enregistrez le ZIP.

### Transmettre uniquement les modifications du croquis

**Historique → Modifications → version → Croquis → Demande personnalisée**

Modifiez la **Demande personnalisée**, consultez l’**Aperçu de la copie** puis cliquez sur **Copier la demande**. La demande par défaut, votre texte et le chemin sont copiés ensemble. Le texte est mémorisé localement par projet et par étape.

```text
{project} · {stage} · {units}
Modifie uniquement les passages des croquis révisés. Conserve le style et les personnages. Montre-moi les images clés révisées et attends mon accord avant tout envoi à Google Flow ou toute génération vidéo.
```

### Donner des consignes écrites sans croquis

Indiquez un chemin de projet accessible à l’agent, la plage de temps, l’action, les éléments à conserver et le résultat à présenter en premier.

```text
Dans Remake257, remplace les biscuits par de la mousse de shampoing entre 20 et 29 secondes. Le chiot fait mousser le shampoing et Maru masse la tête du chat. Garde le style, les personnages, le cadrage et les autres plans. Montre-moi les images clés et attends mon accord avant tout envoi ou toute génération vidéo.
```

**Exemples de fichiers**　[HANDOFF.md](assets/sample/fr/HANDOFF.md) · [edit.json](assets/sample/fr/edit.json) · [remake/intent.yaml](assets/sample/fr/remake/intent.yaml)

Les chemins sont simplifiés. Utilisez vos propres enregistrements pour la production.

## Outils et raccourcis de montage

### Actions rapides `⌘K / Ctrl+K`

Le menu **☰** regroupe les réglages, la distribution, la production avancée et l’historique. Choisissez un calque à gauche, annotez la vidéo avec les outils situés dessous et écrivez les consignes à droite. Ouvrez **•••** pour appliquer ou annuler la modification.

**Enregistrer la version** `⌘S / Ctrl+S` · ☑ **Requête à l’agent** → `request.json` · **Demandes et résultats**

**Toute la plage** · La sélection groupée ajoute les calques de la vidéo actuelle. Cochez séparément ceux des autres vidéos et confirmez avant de copier. Rouvrez la demande pour comparer le résultat reçu.

**⚙ Préférences** · macOS `⌘,` · Windows / Linux `Ctrl+,` · Général · Langue d’affichage · Raccourcis clavier · Croquis · Chronologie · Instructions à l’agent

Le projet s’ouvre sur un canevas unique. Sélectionnez une plage sur la pellicule. **D** active le stylo et **Esc** désactive l’outil sans effacer les traits. Cliquez sur une fiche pour retrouver le calque. Vous pouvez continuer à dessiner après avoir appliqué ou copié les retouches choisies. Annuler abandonne uniquement les changements depuis la dernière application.

Sélectionnez une unité sur la piste G pour consulter l’analyse REA. Choisissez un modèle et une recette dans Production et vérifiez les modifications avec Dry Run. Définissez séparément les images de début et de fin.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Contrôle local](../AGENTS.md)** · Activer → Copier l’ID de session<br>
Un agent sur cet ordinateur peut lire les images et l’état du projet, modifier les croquis et enregistrer les changements. Une action manuelle suspend l’automatisation. La session prend fin au changement de projet ou après 15 minutes sans requête.

Dans **Demandes et résultats**, regroupez les calques de plusieurs images ou rédigez une consigne. Importez les éléments choisis, comparez puis validez ou refusez le résultat. Restaurez la version précédente depuis l’historique. [rea.plan/1 · JSON](assets/sample/review-plan.json)

## Questions fréquentes

### Pourquoi le texte ne change-t-il pas le MP4 ?

Le texte et les images clés servent de consignes. L’application ne génère pas de vidéo et ne transmet aucun fichier. Ajoutez un clip pour remplacer l’image.

### Le dépôt d’un dossier crée-t-il une copie ?

L’application de bureau 0.4.10 ouvre l’original. Le navigateur copie les fichiers déposés dans `imports/`. Utilisez `Parcourir…` pour ouvrir l’original.

### Comment reprendre un montage ?

Rouvrez la même source et le même emplacement de sauvegarde. Pour une copie de la version 0.1, ouvrez son dossier dans `imports/`. Gardez les pièces jointes, car le JSON ne contient que leurs références.

### Pourquoi un seul plan apparaît-il ?

Sans données de découpage, la vidéo forme un seul plan. Sélectionnez un passage ou placez `timeline.json` à côté de la vidéo comme dans l’exemple.

### Comment diagnostiquer un problème ?

Lancez le programme avec `--self-test`. Pour signaler une erreur, précisez le système, la version, les étapes et le message affiché. Retirez les chemins privés et l’adresse du serveur local.

---

**[Raccourcis, stockage et compilation](guides/fr.md)** · [Composants tiers](../THIRD_PARTY.md)

`Enregistrer la version`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang fr` · `--project` · `--self-test` · `--no-browser`
