---
title: "Mes agents livrent six fonctionnalités en parallèle. Comment tout relire ?"
metaTitle: "Relire le travail des agents IA grâce aux vidéos avant/après"
description: "Mes agents finissent plusieurs user stories avant que j’aie relu la première. Désormais, chacun joint une courte vidéo avant/après à sa merge request."
conclusion: "Quand les agents développent en parallèle, la revue humaine devient le goulet d’étranglement. Une courte vidéo avant/après me permet de vérifier le comportement livré et de cibler ma revue de code. Fournir cette preuve fait désormais partie du travail de l’agent."
updatedDate: "2026-12-28"
---

Je réécris un logiciel de caisse de supermarché. Il faut scanner les articles, appliquer les promotions, encaisser les paiements et imprimer les tickets. Le logiciel actuel cumule près de vingt ans de règles et de comportements. Je le reconstruis en quelques semaines, avec des agents qui écrivent l’essentiel du code.

Je peux avoir cinq ou six user stories en cours à la fois. Les agents travaillent en parallèle. Je relis ce qu’ils livrent.

C’est là que le rythme se casse.

Un agent termine une story et ouvre une merge request. Puis un deuxième fait de même. Chacune arrive avec sa description, ses tests et assez de modifications pour mériter vingt minutes d’attention. Les livraisons s’enchaînent plus vite que je ne peux les examiner sérieusement.

Je me suis surpris à approuver un diff que j’avais à peine lu. Tout semblait plausible, les tests passaient et la merge request suivante attendait déjà.

Il me fallait un moyen de voir ce que chaque agent avait réellement livré. J’ai donc commencé à demander une courte vidéo avant/après avec chaque merge request.

## Montre-moi la fonctionnalité en action

La vidéo répond à une question simple. Est-ce que l’application fait maintenant ce que demandait le ticket ?

On voit le ticket, le parcours concerné avant la modification, puis le même parcours après. En général, ça prend moins d’une minute. De quoi voir l’action et son résultat sans lancer d’environnement local ni reconstituer la fonctionnalité à partir du diff.

Voici un cas réel. Les notifications temporaires de la caisse affichaient une barre de décompte qui ressemblait à un indicateur de chargement. On avait l’impression que la personne en caisse devait attendre quelque chose. En moins de vingt secondes, la vidéo montre le problème puis le comportement corrigé.

<div class="img-container">
  <figure class="img-figure" style="width: 100%; max-width: 48rem;">
    <video controls loop playsinline preload="metadata" aria-label="Vidéo avant/après jointe à une merge request"
      poster="/images/posts/2026-09-06-every-failure-here-exits-zero/title-card.webp"
      style="width: 100%; border-radius: 0.5rem; border: 2px solid var(--border-image);">
      <source src="/videos/2026-09-06-every-failure-here-exits-zero/spos3-3099-evidence.mp4" type="video/mp4" />
      Votre navigateur ne prend pas en charge la vidéo.
    </video>
    <figcaption class="img-caption">
      Extrait d’une vraie merge request. En moins de vingt secondes, on voit la même notification avant et après correction. La barre a disparu et la notification se ferme toujours au bout de huit secondes.
    </figcaption>
  </figure>
</div>

J’ai désormais un point de départ concret pour ma revue. Je compare le résultat à la demande, puis je lis le code en sachant quel comportement il doit produire. Si l’agent a mal compris le ticket, je peux m’en apercevoir avant de passer vingt minutes sur l’implémentation.

## L’agent livre aussi la démonstration

Enregistrer moi-même ces vidéos ne ferait que déplacer le problème. C’est à l’agent de les produire dans le cadre de sa mission.

Le déroulé est simple.

1. L’agent lit la user story directement dans Jira.
2. Il écrit les tests et réalise la modification.
3. Il compile le projet et lance l’application.
4. Il rejoue le parcours concerné dans le navigateur et enregistre les écrans avant et après la modification.
5. Il monte la vidéo et la joint à la merge request et au ticket Jira.

Pour cette dernière étape, j’utilise **[LeClap](https://leclap.dev)**. Il assemble les captures dans une courte vidéo avec un titre et des repères « avant » et « après ». L’agent l’appelle via MCP, l’interface qui lui permet d’utiliser directement des outils.

<div class="img-container">
  <figure class="img-figure" style="width: 100%; max-width: 48rem;">
    <video controls loop playsinline preload="metadata" aria-label="Film de LeClap sur le développement avec des agents. Un agent enregistre le parcours avant et après une modification, puis LeClap réalise le montage."
      poster="/images/posts/2026-09-06-every-failure-here-exits-zero/leclap-agentic-poster.webp"
      style="width: 100%; border-radius: 0.5rem; border: 2px solid var(--border-image);">
      <source src="/videos/2026-09-06-every-failure-here-exits-zero/leclap-agentic.mp4" type="video/mp4" />
      <track kind="subtitles" src="/videos/2026-09-06-every-failure-here-exits-zero/leclap-agentic.fr.vtt" srclang="fr" label="Français" default />
      <track kind="captions" src="/videos/2026-09-06-every-failure-here-exits-zero/leclap-agentic.en.vtt" srclang="en" label="English" />
      Votre navigateur ne prend pas en charge la vidéo.
    </video>
    <figcaption class="img-caption">
      Le film de LeClap sur le développement avec des agents. L’agent enregistre le changement, LeClap en fait la démonstration.
    </figcaption>
  </figure>
</div>

Les images viennent de l’application en cours d’exécution. L’éditeur les assemble selon un modèle fixe. J’y tiens. Je veux voir ce que l’application a fait et pouvoir remonter au parcours enregistré.

La vidéo arrive avec le code, prête à regarder. Je n’ai plus à ouvrir une autre conversation pour demander une démo à l’agent.

## Ce qui change quand six stories arrivent en même temps

Sans vidéo, je dois reconstituer le contexte à chaque merge request. Quelle était la demande ? Comment fonctionnait l’écran ? Qu’a modifié l’agent ? Est-ce bien ce qu’on lui avait demandé ?

Avec la vidéo, je commence par regarder le résultat. Un extrait court se glisse entre deux réunions. Je repère plus facilement les stories à clarifier et j’aborde la revue de code avec une question précise en tête.

Il faut toujours lire le code. Une vidéo ne me dira jamais si le calcul d’un paiement est juste dans tous les cas, si les droits d’accès sont respectés ou si le code sera facile à maintenir. Ça reste le rôle des tests et de la revue.

Elle m’aide en revanche à distinguer deux questions qui ont tendance à se mélanger. **L’agent a-t-il livré le comportement demandé ? L’implémentation tient-elle la route ?** Voir la réponse à la première aide à se concentrer sur la seconde.

L’équipe QA y gagne aussi. La personne qui reprend le ticket pour le tester trouve une démonstration en pièce jointe. Elle voit le changement attendu et peut s’en servir comme point de départ pour ses propres vérifications, y compris les cas absents de la vidéo.

## Encore faut-il pouvoir se fier à la vidéo

Les premiers montages m’ont demandé plus de travail que prévu. Certains enregistrements rataient le moment utile. D’autres coupaient la partie de l’écran où se produisait le changement. La vidéo se lisait parfaitement sans rien montrer de ce que je devais vérifier.

C’est la leçon à retenir de ces histoires de montage. Une vidéo terminée ne constitue pas forcément une preuve utile.

J’ai rassemblé les consignes de capture et de montage dans un *skill* réutilisable, un document que l’agent lit avant de se lancer. Il décrit le format, les éléments qui doivent rester visibles et les contrôles à effectuer avant de joindre la vidéo. L’agent peut reprendre la même procédure au ticket suivant sans avoir à tout improviser.

La démonstration mérite la même rigueur que le code. Il faut vérifier qu’elle remplit son rôle.

## Pour avoir fini, il faut aussi montrer son travail

Avec les agents, il m’est devenu beaucoup plus facile de produire plusieurs implémentations à la fois. Ma capacité à les comprendre et à les approuver n’a pas progressé au même rythme.

La vidéo avant/après comble une partie de cet écart. Elle me permet de voir rapidement le comportement livré, donne du contexte à la QA et laisse une démonstration à côté du ticket et du code.

Dans cette façon de travailler, montrer ce qui a changé fait désormais partie de la mission de l’agent. Quand six stories arrivent ensemble, je peux avancer dans la file des revues sans avoir à me fier à un résumé convaincant et à un build au vert.

---

LeClap est open source sous licence MIT sur [github.com/heristop/leclap](https://github.com/heristop/leclap). Le moteur de rendu est disponible sur npm sous le nom `ffmpeg-video-composer`, avec une interface en ligne de commande et un serveur MCP.

Dans la suite, je raconte [où la file d’attente s’est déplacée une fois la revue accélérée](/blog/2026-12-22-review-is-no-longer-the-bottleneck/fr/), avec 28 merge requests en une journée.
