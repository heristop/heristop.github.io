---
title: "La revue de code ne nous ralentit plus. Où est passé le blocage ?"
metaTitle: "Des agents IA à la CI, où se forme la file d’attente ?"
description: "Avec 28 merge requests en un jour, comment voir ce qui change à l’écran ? Chez Carrefour, les vidéos avant/après ont accéléré la revue. La CI a pris le relais."
conclusion: "En quelques secondes, une vidéo avant/après me montre ce qu’une modification a changé à l’écran. La revue a cessé de donner le rythme. Sur mon projet, la file d’attente s’est déplacée vers la CI. Décider quoi construire, l’écrire clairement et mettre une organisation d’accord prennent toujours autant de temps."
updatedDate: "2026-12-28"
---

En septembre, j’écrivais que [la revue humaine devient le goulet d’étranglement](/blog/2026-09-06-every-failure-here-exits-zero/fr/) quand les agents développent en parallèle. Une courte vidéo avant/après m’aidait à combler une partie de l’écart. Voici la suite. Aujourd’hui, autre chose que la revue donne le rythme. Et là, une vidéo ne m’est pas d’un grand secours.

## Vingt-huit merge requests en une journée

Le projet, c’était la réécriture du logiciel de caisse de supermarché dont je parlais en septembre. Une migration à l’identique d’une application historique et mon premier projet mené entièrement par des agents. Mon record sur ce projet, c’est 28 merge requests ouvertes en une journée, dont 27 fusionnées. Pour la moitié d’entre elles, j’ignorais jusqu’à l’existence des tickets que les agents avaient pris en charge. Et au démarrage, on n’avait pas un seul test de bout en bout pour me dire ce qui avait bougé à l’écran. C’est moi qui relisais. C’est aussi moi qui fusionnais. La fusion automatique est venue plus tard, avec des agents chargés de la revue et de l’orchestration, une fois qu’on a eu confiance dans nos outils de contrôle.

Un diff est un bien mauvais témoin pour ce genre de travail. Dans une migration, l’essentiel du code est neuf. C’est même le principe. La quantité de rouge et de vert en dit donc peu sur le risque. Ma question portait sur l’écran. Est-ce qu’il se comporte encore comme avant ? Et là où ça change, est-ce que quelqu’un l’a demandé ? Pour trouver la réponse dans un diff, je dois exécuter les deux versions de tête.

C’est à ça que servent les vidéos de démonstration. L’écran avant et l’écran après, côte à côte, avec un arrêt sur image au moment du changement. En quelques secondes, je sais ce qui a bougé et quelle merge request mérite que je la lise en premier.

## Que contient une vidéo de démonstration ?

L’outil a des origines assez inattendues. Au départ, c’était un moteur de modèles pour le mobile. On filmait avec son téléphone et le téléphone compilait la vidéo en l’habillant d’animations. Depuis, j’ai publié le moteur en open source sous le nom de LeClap et je l’ai fait évoluer pour créer [LeClap Evidence](https://leclap.dev/evidence).

La vidéo s’ouvre sur un carton avec le ticket et un résumé en une ligne. Les deux versions déroulent ensuite le même parcours côte à côte. L’image se fige sur le changement, avec un cercle autour de la zone concernée et une courte légende si on en a fourni une. On peut enchaîner les vues ordinateur et téléphone dans une même vidéo. La documentation conseille de viser 15 à 40 secondes au total.

<div class="img-container">
  <figure class="img-figure" style="width: 100%; max-width: 48rem;">
    <a href="https://leclap.dev/evidence">
      <img src="/images/posts/2026-12-22-review-is-no-longer-the-bottleneck/leclap-evidence-freeze.webp" alt="Arrêt sur image au moment du changement. À gauche, sur la fiche produit mobile, seul le compteur du panier est entouré dans l’en-tête. À droite, le panier occupe tout l’écran. Un cercle le met en évidence avec son bouton de paiement." width="960" height="540" class="img-large img-rounded" style="width: 100%; height: auto;" loading="lazy" />
    </a>
    <figcaption class="img-caption">L’arrêt sur image sur la boutique de démonstration de LeClap. Les vidéos sont visibles sur <a href="https://leclap.dev/evidence">leclap.dev/evidence</a>.</figcaption>
  </figure>
</div>

L’agent s’en charge en trois étapes dans le cadre de sa mission.

1. **Enregistrer.** Un script rejoue le parcours dans le navigateur, une fois sur l’ancêtre commun des branches et une fois sur la branche de travail. `leclap capture` s’en charge à partir d’un scénario Playwright.
2. **Faire le rendu.** Un fichier JSON indique le ticket et les deux enregistrements. La commande `leclap render evidence --content content.json -o out/evidence.mp4` en fait une vidéo.
3. **Joindre la vidéo.** Sur GitLab, `leclap attach gitlab out/evidence.mp4` envoie le fichier et affiche le Markdown qui permet de le lire dans la merge request.

Le JSON tient en quelques lignes. Voici l’exemple minimal de la [documentation](https://github.com/heristop/leclap/blob/main/docs/evidence-video.md).

```json
{
  "ticket": "SHOP-482",
  "summary": "Add to cart is now a button that opens the cart",
  "viewports": [
    {
      "name": "desktop",
      "sides": [
        {
          "capture": "raw/before.webm",
          "pane": { "title": "A link nobody sees" }
        },
        {
          "capture": "raw/after.webm",
          "pane": { "title": "One obvious button" }
        }
      ]
    }
  ]
}
```

L’identité visuelle du projet (nom, logo, polices, couleurs) se trouve dans un deuxième fichier, `leclap.config.json`, qu’on écrit une fois par dépôt. Les captures sont des fichiers vidéo ordinaires. On peut tout aussi bien filmer une application mobile ou un terminal qu’une page web. Aucune image de l’application n’est générée. Dans les deux volets, c’est elle qu’on regarde tourner.

## Pas de place pour l’improvisation au montage

En octobre, j’expliquais que [plus la production de code devient probabiliste, plus son environnement doit être déterministe](/blog/2026-10-12-deterministic-engineering/fr/). La démonstration fait partie de cet environnement. L’agent écrit déjà le code et le résumé qui en vante les mérites. Je préfère éviter de lui confier aussi la réalisation du film.

L’étape de rendu ne laisse donc rien à l’interprétation. Avec le même JSON, les mêmes enregistrements et la même compilation de FFmpeg, on obtient le même fichier, à l’octet près. Avec `--manifest`, LeClap consigne les empreintes des fichiers d’entrée et de sortie. La commande `leclap verify --rerender` peut refaire le rendu et comparer les résultats. Aucun modèle n’intervient en chemin. Une clé mal orthographiée ou un texte trop long pour son cadre bloque le rendu avant même son démarrage.

Pour la personne qui relit, l’intérêt est très terre à terre. Toutes les vidéos sont construites de la même façon, donc je sais où regarder. Si une image me paraît bizarre, elle vient de l’application ou de sa capture. Je peux écarter un choix de montage.

L’enregistrement lui-même est moins docile. Une application qui affiche l’heure ou des données en direct ne se comportera jamais deux fois de la même manière. Aucun modèle de vidéo n’y changera rien. Il faut partir du même état et des mêmes données des deux côtés. Et ça, c’est à nous de le garantir.

## Ce qui échappe à une capture d’écran

La vidéo que j’ai publiée en septembre montrait une notification sur la caisse. Sa barre de décompte ressemblait à un indicateur de chargement. La correction consistait à la retirer. Une capture d’écran prouve que la barre a disparu. Comment savoir si la notification se ferme toujours toute seule ? Sur la vidéo, on la voit disparaître au bout de huit secondes.

Les animations sont le cas extrême. Prenez une image fixe d’une animation défectueuse et une autre de l’animation corrigée. Bon courage pour trouver la différence.

Pour un correctif, même principe. Le bug à gauche, la correction à droite, les mêmes clics des deux côtés. Dans le film ci-dessous, un menu refuse de s’ouvrir une deuxième fois. Une capture d’écran d’un menu fermé ne vous aurait pas appris grand-chose.

Chez Carrefour, on s’en sert sur plusieurs projets, du site web à la caisse.

<div class="img-container">
  <figure class="img-figure" style="width: 100%; max-width: 28rem;">
    <video controls playsinline preload="metadata" width="864" height="1080" aria-label="Le film LeClap Evidence présente une page web avant et après modification, un nouvel écran expliqué pas à pas, un gain de performance, une interface mobile, un bug de menu, un terminal et une caisse avec son afficheur client."
      poster="/images/posts/2026-12-22-review-is-no-longer-the-bottleneck/leclap-evidence-poster.webp"
      style="width: 100%; height: auto; border-radius: 0.5rem; border: 2px solid var(--border-image);">
      <source src="/videos/2026-12-22-review-is-no-longer-the-bottleneck/leclap-evidence.mp4" type="video/mp4" />
      Votre navigateur ne prend pas en charge la vidéo.
    </video>
    <figcaption class="img-caption">
      Le film LeClap Evidence en 54 secondes. Des pages web, un téléphone, un terminal, un bug et une caisse avec son afficheur client. Les sous-titres incrustés permettent de le regarder sans le son.
    </figcaption>
  </figure>
</div>

## Ce que la vidéo ne prouve pas

C’est surtout utile pour le frontend, quand la modification se voit à l’écran. Un contrat d’API, une migration de base de données ou un traitement par lots laissent bien peu de choses à filmer. Les tests et le diff gardent alors tout le travail pour eux.

Même en frontend, on ne voit qu’un parcours avec un seul jeu de données. C’est l’agent qui a choisi les deux. Ce qu’il n’a pas filmé compte donc autant que ce qu’il a filmé.

La vidéo mélange aussi deux sources d’information. Les images viennent de l’application. Les titres et les légendes viennent de la personne qui a écrit le JSON, généralement l’agent. Quand la légende dit « corrigé » et que l’image dit le contraire, je crois l’image.

Un rendu reproductible garantit seulement que la vidéo n’a pas changé. Il ne dit rien de la qualité du code derrière. Il ne tient pas non plus lieu de test de non-régression. Si quelqu’un casse le même écran le mois prochain, la vidéo du mois dernier ne passera pas au rouge. Les tests de bout en bout qui nous manquaient le premier jour, il a bien fallu les écrire.

Alors, la revue de code est morte ? Non. Peu d’équipes sont près de l’abandonner et je lis toujours du code. Simplement, quand je l’ouvre, je sais déjà ce qu’il a changé à l’écran.

## Où le blocage s’est déplacé

La vidéo raccourcit une file d’attente, celle où les modifications patientent jusqu’à ce que quelqu’un comprenne leur effet. Elle n’a pas fait ça toute seule. Sur la caisse, des agents participent désormais aux revues et la fusion est automatique. Le travail attend tout simplement ailleurs.

**La CI.** Sur ce projet, je peux nommer les arrêts successifs. D’abord la revue. Ensuite la validation par la QA, qu’on a automatisée elle aussi. Aujourd’hui, c’est l’intégration continue. Les agents écrivent, relisent, valident, puis font la queue pour un pipeline comme tout le monde.

Les autres points de blocage auxquels je pense se situent en amont du code.

**La spécification.** Une migration à l’identique nous facilite la vie sur ce point. En cas de doute, l’ancienne application a la réponse. Pour une fonctionnalité ordinaire, on a un ticket. S’il est ambigu, l’agent choisit une interprétation et je reçois une vidéo impeccablement cadrée de la mauvaise fonctionnalité. Comme je l’écrivais en octobre, attendre la revue pour découvrir un désaccord sur la démarche oblige à refaire un travail déjà terminé. Cette discussion doit avoir lieu avant que l’agent démarre et elle avance à la vitesse d’une conversation entre humains.

**Le choix de ce qu’on construit.** La moitié des merge requests de cette journée record venait de tickets que je ne connaissais pas. Certains avaient été écrits par le product owner, d’autres par l’équipe et d’autres encore par les agents eux-mêmes. Une vidéo peut me montrer ce que la modification fait à l’écran. Qui a décidé qu’elle valait la peine d’être faite ? La vidéo ne me le dira pas et, au moment de la revue, il est un peu tard pour le découvrir.

En février, j’ai [mis en production une fonctionnalité depuis mon téléphone en pleine expo photo](/blog/2026-02-26-shipped-feature-while-visiting-expo/fr/). Je n’aurais sans doute jamais pris le temps de l’écrire à la main. Avant, l’effort faisait une partie du tri pour nous. Maintenant, il faut que quelqu’un dise non. La vidéo ne nous aide guère sur ce point. Elle donne à une fonctionnalité inutile l’air d’un travail abouti.

**L’organisation.** Parfois, le blocage tient à l’organisation. Si une modification dépend de plusieurs équipes ou d’une validation centralisée, accélérer la revue la fait simplement arriver plus tôt dans la salle d’attente suivante. Je n’ai pas de modèle JSON pour ça.

La question que je proposais en octobre me paraît toujours la bonne. « Où est le goulet d’étranglement de cette équipe, sur ce projet, aujourd’hui ? » En septembre, ma réponse était la revue. Aujourd’hui, c’est la CI. Si chez vous c’est encore la revue et que les changements se voient à l’écran, essayer les vidéos avant/après coûte peu. Attendez-vous simplement à devoir vous reposer la question ensuite.

---

LeClap est open source sous licence MIT. Les vidéos, le modèle et la procédure suivie par l’agent sont sur [leclap.dev/evidence](https://leclap.dev/evidence).
