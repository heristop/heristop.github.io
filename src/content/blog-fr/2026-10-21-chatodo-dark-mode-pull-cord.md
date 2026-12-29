---
title: "J’ai mis une tirette au mode sombre. Évidemment."
metaTitle: "Animer le mode sombre avec SVG et View Transitions"
description: "Une tirette, une ampoule qui se balance et un masque SVG en forme de patte. Comment j’ai animé le passage au mode sombre de ChaTodo avec View Transitions."
conclusion: "Mes utilisateurs ont un TDAH. Je crois que je viens de leur ajouter une tâche. Clic, la nuit. Clic, le jour. Clic, la nuit. Le son y est pour beaucoup. Il paraît que c’est ça, trouver son marché."
updatedDate: "2026-12-28"
---

ChaTodo, c’est mon appli de gestion de tâches pour les cerveaux avec un TDAH. Pour le mode sombre, j’ai suspendu une ampoule à l’en-tête. Pour changer de thème, **on tire sur la chaînette**. Oui, j’ai prévu un budget de simulation physique pour un bouton de réglage.

La chaîne s’étire. L’ampoule se balance. Une **View Transition en forme de patte de chat** déploie le nouveau thème sur toute la page. Si le son est activé, on entend le clic de l’interrupteur. Autant de fonctions indispensables à tout gestionnaire de tâches, bien sûr.

<figure class="img-figure" style="width: 100%; max-width: 32rem; margin-inline: auto">
  <video
    class="img-large post-video"
    style="width: 100%; height: auto; border-radius: 0.875rem"
    poster="/images/posts/2026-10-21-chatodo-dark-mode/poster.webp"
    aria-label="Démonstration du mode sombre de ChaTodo. Une main tire sur la chaînette de l’ampoule. Une transition en forme de patte révèle le mode sombre. Une seconde traction rétablit le thème clair."
    width="720"
    height="900"
    controls
    playsinline
    preload="metadata"
  >
    <source src="/videos/2026-10-21-chatodo-dark-mode/demo.mp4" type="video/mp4" />
  </video>
  <figcaption class="img-caption">On tire une fois pour éteindre et une autre pour rallumer. La démo dure 35 secondes. L’envie de la revoir dure plus longtemps.</figcaption>
</figure>

C’était vraiment nécessaire ? **Chat va de soi.**

## Sous l’abat-jour

La chaînette est un petit SVG redessiné à mesure qu’on tire dessus. Sa boucle d’animation tourne **uniquement quand elle bouge** et écrit directement dans le SVG sans solliciter React à chaque image. Elle s’arrête quand l’onglet est masqué. Un élastique qui a de bonnes manières.

Au déclic, `document.startViewTransition()` capture les deux thèmes. La nouvelle vue apparaît à travers un masque SVG en forme de patte qui grandit depuis l’ampoule jusqu’au coin le plus éloigné de l’écran. Le tout prend 680 millisecondes. Le changement est **instantané** si le navigateur ne prend pas en charge l’API ou si vous avez demandé à réduire les animations. Le bouton fonctionne aussi au clic et au clavier.

Côté design, je ne suis plus un chaton. J’ai donc offert à cet interrupteur un défilé de haute couture. Je suis irresponsable, mais *à ce point-là*, quand même pas.

## Verdict

Derrière toute cette mise en scène, il y a un seul réglage de thème. **La chaînette me fait m’en servir deux fois.** J’appelle ça une interface réussie et je refuse catégoriquement de calculer le nombre d’heures de développement par coup de tirette.

Les décisions raisonnables attendront une prochaine version stable. Si tant est qu’elle voie le jour.

**[Essayez sur ChaTodo](https://chatodo.app).** Tirez une fois pour changer de thème. Puis six fois de plus pour l’assurance qualité, évidemment.
