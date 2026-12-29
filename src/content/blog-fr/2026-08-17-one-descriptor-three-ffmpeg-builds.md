---
title: "Un descripteur, trois versions de FFmpeg"
metaTitle: "Faire tourner FFmpeg sur Node.js, WebAssembly et mobile"
description: "LeClap exécute FFmpeg sous Node.js, en WebAssembly et sur mobile avec Rust. Comment rendre la même vidéo quand les filtres disponibles changent ?"
conclusion: "Le processeur n’a jamais été la contrainte la plus intéressante. Le même graphe de filtres n’existe pas sur les trois cibles. La seule solution honnête consiste à faire vérifier au moteur ce qui est disponible avant qu’il produise la commande."
updatedDate: "2026-12-28"
---

## Le point de départ

Tous les éditeurs vidéo en ligne que j’ai utilisés fonctionnent sur le même principe. On envoie ses rushes, un serveur fait le rendu et on télécharge le résultat. Ça marche. Ça veut aussi dire que les images brutes restent sur le disque de quelqu’un d’autre et que quelqu’un paie une ferme de rendu.

À l’origine de **[LeClap](https://leclap.dev)**, il y avait donc une question précise, facile à mettre à l’épreuve. **Peut-on faire le rendu là où se trouvent déjà les rushes ?** Je voulais aller au-delà d’un rendu partiel ou d’un simple aperçu. Je voulais l’encodage final sur l’appareil lui-même, avec le moteur qu’on utiliserait sur un serveur.

<figure class="img-figure" style="width: 100%; max-width: calc(var(--article-measure, var(--prose-measure)) + 4rem)">
  <video
    class="img-large post-video"
    style="border-radius: 0.875rem; width: 100%; height: auto"
    poster="/images/posts/2026-08-17-one-descriptor-three-ffmpeg-builds/leclap-showcase-poster.webp"
    aria-label="Film de présentation de LeClap. Un même modèle est rendu sur ordinateur, dans le navigateur et sur téléphone, sans serveur."
    width="1280"
    height="720"
    muted
    playsinline
    loop
    controls
    preload="none"
    data-motion-autoplay
  >
    <source src="/videos/2026-08-17-one-descriptor-three-ffmpeg-builds/leclap-showcase.mp4" type="video/mp4" />
    <track kind="subtitles" src="/videos/2026-08-17-one-descriptor-three-ffmpeg-builds/leclap-showcase.fr.vtt" srclang="fr" label="Français" default />
    <track kind="captions" src="/videos/2026-08-17-one-descriptor-three-ffmpeg-builds/leclap-showcase.en.vtt" srclang="en" label="English" />
  </video>
  <figcaption class="img-caption">
    Le film de la page d’accueil de LeClap. Un modèle pour tous les écrans, et c’est le téléphone qui fait le rendu.
  </figcaption>
</figure>

La réponse est oui, avec un astérisque sur lequel je reviendrai. Je m’attendais à me battre avec les performances. En réalité, **la difficulté, c’est que le nom « FFmpeg » recouvre des réalités différentes.** Compilez-le de trois façons, vous obtiendrez trois jeux de filtres et trois encodeurs différents. Un graphe qui fonctionne sur votre portable peut échouer sans un bruit sur un téléphone.

## Le descripteur fait office de contrat

Dans LeClap, tout part d’un fichier JSON qui décrit la vidéo comme une partition décrit la musique. On y trouve les sections, les transitions, le texte, la musique, les effets et le minutage.

```json
{
  "global": { "fps": 30, "orientation": "landscape" },
  "sections": [
    { "name": "intro", "duration": 3, "text": { "content": "Shoot." } },
    { "name": "clip", "video": "@user", "transition": "fade" }
  ]
}
```

Ce descripteur est l’unique entrée. Tout en découle, du *graphe de filtres* (le nom que donne FFmpeg à la chaîne d’effets que traverse chaque image) à la liste des segments en passant par les réglages de l’encodeur. Le moteur a donc une seule mission, **transformer un document déclaratif en ligne de commande FFmpeg**. À la sortie, on a une *commande*, une très longue ligne de texte qu’un autre programme exécutera pour produire la vidéo.

C’est cette distinction qui permet de gérer trois environnements d’exécution. Si le moteur produisait des pixels, il faudrait écrire un moteur de rendu par plateforme. Puisqu’il produit une commande, chaque plateforme doit simplement savoir l’*exécuter*.

## Trois implémentations derrière une seule interface

Le moteur définit un adaptateur abstrait et trois implémentations concrètes. Ici, un *adaptateur* est un simple traducteur qui sait exécuter une commande dans un environnement précis. Le moteur écrit les instructions une fois et chaque adaptateur les applique sur son terrain.

```mermaid
flowchart TD
    accTitle: Un descripteur, trois versions de FFmpeg
    accDescr: Le moteur lit descriptor.json et vérifie les filtres disponibles. Si tous sont présents, il produit la commande FFmpeg. Avec le sous-ensemble LGPL, il remplace d’abord eq et retire boxblur. La commande s’exécute sous Node et dans le navigateur avec libx264 et sur téléphone avec openh264.
    D["descriptor.json"] --> E["Moteur"]
    E --> C{"Filtres disponibles ?"}

    C -->|"tous"| CMD["Commande FFmpeg"]
    C -->|"version LGPL"| R["remplacer eq · retirer boxblur"]
    R --> CMD

    CMD --> N["Node · libx264"]
    CMD --> W["Navigateur · libx264"]
    CMD --> V["Téléphone · openh264"]

    classDef src fill:#faf3e8,stroke:#c4a294,color:#4a1f2c;
    classDef gate fill:#f7dde3,stroke:#9c4f63,color:#4a1f2c,font-weight:600;
    classDef out fill:#f4ece4,stroke:#c4a294,color:#4a1f2c;
    classDef dev fill:#f7e6c8,stroke:#a8722a,color:#4a2c12,font-weight:600;
    class D,E,CMD src;
    class C,R gate;
    class N,W out;
    class V dev;
    %% mobile-stack: N W V
```

Un même paquet, trois points d’entrée (`src/index.ts`, `src/browser.ts`, `src/reactnative.ts`) et un descripteur. La version Node fait référence. C’est la plus rapide pour itérer et la plus simple à déboguer. On copie la commande dans un terminal et on la regarde planter comme tout le monde.

Je pensais que le navigateur me donnerait du fil à retordre. Dans l’ensemble, [ffmpeg.wasm](https://ffmpegwasm.netlify.app/) fait le gros du travail. On le paie en poids de téléchargement et en manipulations pour gérer un système de fichiers virtuel. Celui-ci repose sur IndexedDB, ce qui impose une limite d’environ **2 Go de données en entrée** pour la compilation. Sur le principe, c’est toujours le même moteur qui exécute les mêmes arguments.

Sur mobile, les choses sont devenues intéressantes.

## Embarquer fftools en Rust

Il n’existe pas de « SDK FFmpeg ». Ce qu’on appelle *la ligne de commande FFmpeg*, ce sont `fftools/ffmpeg.c` et `fftools/ffprobe.c`, deux programmes C avec un `main()` qui s’appuient sur libavcodec, libavfilter et compagnie.

On ne peut pas appeler `main()` depuis une bibliothèque. Le script de compilation transforme donc ces deux points d’entrée en `ffmpeg_main()` et `ffprobe_main()`, les lie statiquement aux bibliothèques LGPL de FFmpeg et enveloppe le tout dans une petite crate Rust qui expose les fonctions suivantes.

```rust
extern "C" {
    fn leclap_ffmpeg_run(argc: c_int, argv: *const *mut c_char) -> c_int;
    fn leclap_ffprobe_run(argc: c_int, argv: *const *mut c_char) -> c_int;
    fn av_version_info() -> *const c_char;
    fn leclap_ffmpeg_cancel();
}
```

J’en ai tiré trois enseignements que je n’avais pas anticipés.

**fftools conserve son état dans des variables globales au processus.** Les auteurs de `ffmpeg.c` l’ont conçu comme un programme à part entière. Or, un programme a la maison pour lui tout seul. Il range ses réglages, sa progression et sa journalisation dans des variables partagées en supposant que personne d’autre n’y touchera. Dans une appli, lancez deux rendus à la fois et chacun écrasera l’état de l’autre. La crate ne laisse donc entrer qu’un rendu à la fois.

```rust
// fftools keep parsing/transcode state in process globals (ffmpeg.c) and write to the
// shared stdout/stderr fds, so only ONE invocation may run at a time.
static ENGINE_LOCK: Mutex<()> = Mutex::new(());
```

Lever cette limite aurait demandé des modifications de FFmpeg bien plus invasives que ce que j’étais prêt à faire. En pratique, ça convient très bien. La compilation enchaîne de toute façon les commandes dans l’ordre. Reste que sur la question produit « peut-on rendre deux vidéos à la fois ? », l’architecture a déjà tranché pour vous.

**Pour récupérer la sortie, il faut rediriger les descripteurs de fichiers.** `ffprobe` écrit du JSON sur stdout. Depuis la bibliothèque, je n’ai pas de flux stdout à lire directement. La crate redirige donc le descripteur, exécute l’appel, lit le tampon et rétablit le descripteur d’origine. Même traitement pour les journaux de `ffmpeg`, envoyés sur stderr. Eux seuls expliquent un échec. Soigner cette plomberie fait toute la différence entre « le rendu a échoué » et un message qui permet de corriger le problème.

**L’annulation doit être explicite.** Quand on quitte un rendu, on s’attend à ce qu’il s’arrête. Personne n’a envie de le laisser vider la batterie jusqu’au bout. D’où `leclap_ffmpeg_cancel()` et un soin particulier apporté à l’état du moteur après l’annulation.

### Deux langages générés

À lui seul, le cœur Rust ne sert à rien à une application React Native. Kotlin et Swift ne peuvent pas l’appeler directement. Il faut un intermédiaire.

C’est [uniffi](https://mozilla.github.io/uniffi-rs/) qui génère cette couche de liaison à partir du code Rust. On annote les types et la compilation produit des API Kotlin et Swift.

```rust
uniffi::setup_scaffolding!();

#[derive(uniffi::Record)]
pub struct RunResult {
    pub code: i32,
    pub log: String,
}
```

À la main, il faudrait écrire correctement deux couches d’interopérabilité, puis les synchroniser à chaque changement de signature, à vie. Avec la génération, c’est une étape de compilation. **C’est le choix que je défendrais avec le plus de conviction.** Une fine couche de C aurait aussi fait l’affaire. Ce qui compte, c’est que la génération des liaisons élimine toute une catégorie de divergences entre plateformes.

Pour iOS, on obtient un `xcframework` qui regroupe une version pour les appareils physiques et une pour le simulateur. Pour Android, il en faut trois, car tous les téléphones n’utilisent pas le même type de processeur. À chaque fois, on recompile toute la pile FFmpeg à partir des sources. Cinq compilations d’une bibliothèque de codecs vidéo pour livrer une appli. Le script de compilation remporte haut la main le titre du traitement le plus long du projet.

## Le mur des licences

La contrainte dont j’entends le moins parler est aussi celle qui conditionne toute la suite.

FFmpeg est distribué sous deux licences. Celle qui s’applique dépend des options de compilation. Par défaut, on a la LGPL, la plus permissive des deux, qui permet de lier la bibliothèque à l’application et de la distribuer. Beaucoup de composants très utiles relèvent de la GPL, plus stricte, dont les obligations s’étendent à ce qu’on distribue avec elle. On les active avec `--enable-gpl`.

Les conditions de la GPL se heurtent en particulier à celles de l’App Store d’Apple. Le copyleft accorde à tout le monde le droit de redistribuer le logiciel, ce que la boutique interdit. Des applications ont déjà été retirées pour cette raison. Le problème se pose **même quand votre propre code est open source**. LeClap est sous MIT, une des licences les plus permissives qui soient. Ça ne change rien aux obligations attachées à FFmpeg.

Pour la version embarquée, j’ai donc choisi la configuration inverse.

```bash
--disable-gpl --enable-version3
```

On obtient un moteur LGPLv3 distribuable dans une application en boutique. Au passage, on perd des filtres. `eq`, qui gère la luminosité, le contraste et la saturation, soit l’essentiel de ce qu’on entend par étalonnage, est sous GPL. Idem pour `boxblur`. Si vos préréglages en dépendent, ces filtres sont tout simplement absents du téléphone.

La liste des dépendances aux versions figées en dit long sur ce que signifie « il suffit de compiler FFmpeg ».

```bash
FFMPEG_VERSION=n8.0
FREETYPE_VERSION=VER-2-13-3   # drawtext
HARFBUZZ_VERSION=8.5.0        # FFmpeg 8.0 drawtext hard-requires libharfbuzz
OPENH264_VERSION=2.5.0        # Cisco, LGPL-compatible H.264 encoder
LIBVPX_VERSION=1.14.1         # the only path that reads WebM (VP9) alpha overlays
```

La ligne qui piège tout le monde, c’est HarfBuzz. FFmpeg 8.0 a revu la composition du texte et `drawtext` refuse désormais de compiler sans cette bibliothèque. Pour afficher « Shoot. » sur une vidéo, on embarque donc indirectement une bibliothèque complète de mise en forme du texte sur trois architectures mobiles.

### L’encodeur disparaît aussi

Renoncer à la GPL coûte plus que quelques filtres. `libx264` est aussi sous GPL. La version embarquée doit donc s’en passer. Le composant qui écrit les octets varie d’une cible à l’autre.

| Cible | Encodeur | Réglages |
| --- | --- | --- |
| Node, navigateur | `libx264` | CRF, optimisation, profil |
| Android | `libopenh264` | débit |
| iOS | `h264_videotoolbox` (matériel) | débit |

Le CRF vise un niveau de qualité. Le débit vise une taille pour une durée donnée. Avec le même descripteur, les pixels diffèrent entre plateformes et la *méthode* pour les obtenir aussi.

Voilà l’astérisque du début. Le rendu se fait bien sur l’appareil avec le même moteur et le même descripteur. Le fichier diffère cependant de celui d’un serveur si on les compare octet par octet. Composition, coupes, minutage, effets, tout est reproductible d’une exécution à l’autre **sur une plateforme donnée**. Dès qu’on en change, cette garantie tombe.

## Le moteur doit se renseigner avant de produire la commande

Récapitulons. La version Node peut inclure les composants GPL. Le cœur WASM provient d’une autre compilation. Le moteur mobile est sous LGPL avec une sélection de filtres autorisés. **Un descripteur, trois jeux de filtres disponibles.**

L’approche naïve donne le pire résultat possible. Le moteur produit le graphe, FFmpeg rejette un filtre inconnu et le rendu échoue. Pire encore, le rendu réussit en oubliant discrètement l’effet demandé. Ce genre d’écart entre plateformes passe sous le radar de la CI. On le découvre six semaines plus tard dans un avis sur la boutique.

Le moteur dispose donc d’un modèle des capacités qu’il consulte avant de produire quoi que ce soit.

```ts
export type EngineCapabilities = {
  /** GPL filters available (eq, boxblur, …). False on the on-device LGPL engine. */
  gpl: boolean;
  lut3d: boolean;
  colorkey: boolean;
  /** drawtext text_shaping (HarfBuzz). Off by default — the WASM core may lack it. */
  textShaping: boolean;
  /** The curated on-device allowlist, or null on full builds. */
  deviceFilters: ReadonlySet<string> | null;
};
```

Les règles de compatibilité s’appuient sur ces indicateurs. On évite ainsi de multiplier les conditions propres à chaque plateforme. Chaque règle **remplace le filtre** par un équivalent disponible ou **le retire avec un avertissement**. Jamais en silence.

```ts
{
  // The GPL `eq` filter is absent on the LGPL engine — rewrite it to an equivalent lutyuv LUT.
  key: 'eq-to-lutyuv',
  // …
}
```

Le détail dont je suis le plus content tient en moins de lignes que les règles elles-mêmes. La liste des filtres autorisés sur mobile est **générée à partir du script de compilation**.

```ts
// GENERATED from scripts/ffmpeg/common.sh — do not edit.
export const DEVICE_FILTERS: ReadonlySet<string> = new Set([ /* … */ ]);
```

Un test vérifie qu’elle reste synchronisée. Si quelqu’un change les options de compilation de FFmpeg et que la table des capacités devient fausse, la CI passe au rouge. On évite de casser un rendu sur le téléphone d’un inconnu. Les tables tenues à la main finissent toujours par périmer. C’est toute la raison d’être de cette génération.

## Ce qu’on y gagne vraiment

Après trois environnements d’exécution, voici mon bilan.

- **Les rushes restent sur l’appareil.** L’architecture le garantit. Il n’y a aucun point d’entrée pour l’envoi de fichiers à auditer puisque rien n’est envoyé.
- **Aucune infrastructure de rendu.** Ni ferme de calcul, ni stockage objet, ni facture de trafic sortant. Le coût marginal d’un rendu se paie sur la batterie de quelqu’un d’autre. Les utilisateurs semblent s’en accommoder quand l’autre option consiste à envoyer une prise de 200 Mo.
- **Le montage fonctionne hors ligne** dès que les ressources sont disponibles localement.

La contrepartie est claire. La compilation mobile est de loin l’étape la plus lente de la CI. Les rendus simultanés restent exclus tant qu’on ne touche pas aux variables globales de FFmpeg. La LGPL réduit durablement le choix des filtres et de l’encodeur sur la plateforme où les utilisateurs passent le plus de temps. Et il faut modéliser chaque écart de capacités entre les implémentations.

Si je recommençais, je construirais le modèle des capacités *en premier*, avant la deuxième implémentation au lieu d’attendre d’avoir terminé la troisième. Toutes les difficultés du projet remontent au même scénario. Je découvrais les différences entre plateformes en aval d’un code qui supposait déjà qu’elles n’existaient pas.

---

Le moteur est sur npm sous le nom `ffmpeg-video-composer`, avec une CLI et un serveur MCP. Tout est sous licence MIT sur [github.com/heristop/leclap](https://github.com/heristop/leclap).
