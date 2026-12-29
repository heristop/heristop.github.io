---
title: "Des données aux diapos, le suivi du frontend chez Carrefour"
metaTitle: "Tableaux de bord frontend sur GitLab Pages chez Carrefour"
description: "Cinq mois après l’Observatoire frontend, un tableau de bord par projet et des diaporamas générés pour chaque Digital Factory, déployés sur GitLab Pages."
conclusion: "Au départ, l’outil devait rendre lisibles les données brutes de GitLab. Il sert aujourd’hui de support principal à nos revues de performance frontend. Pour passer de « on a des données » à « on s’en sert », il a fallu travailler autant sur l’expérience utilisateur que sur les données elles-mêmes."
updatedDate: "2026-12-28"
---

Il y a quelques mois, je racontais **[comment nous avons construit un observatoire frontend à 360° chez Carrefour](/blog/2025-11-28-frontend-observatory-design-system-ast/fr/)**. Deux fois par semaine, on parcourt les arbres syntaxiques (AST) de centaines de dépôts frontend pour mesurer entre autres l’adoption de Marcel, la conformité au Tech Radar et l’accessibilité.

Ce premier billet posait les bases. Que suit-on ? Comment fait-on les calculs ? Pourquoi le nombre brut d’installations npm ne dit-il rien d’utile ? Cette fois, je vais vous parler de **ce qu’on a construit par-dessus**.

## Les limites d’une vue d’ensemble

L’Observatoire nous donnait une vision de toute la plateforme. Pratique pour repérer les tendances, moins pour savoir qui doit agir. Quand un Tech Manager demande « où en est *mon* périmètre ? », **un tableau de bord de 500 projets ne répond pas à sa question**.

Il nous manquait deux possibilités. Il fallait pouvoir **descendre au niveau d’un seul projet** et **restreindre toute l’analyse à une Digital Factory donnée**.

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2026-05-26-gitlab-frontend-insights-df-slideshow/home-dashboard.png"
      alt="Page d’accueil de GitLab Frontend Insights avec 551 projets actifs, 64 % de conformité C4 et 16 % d’adoption de Marcel"
      class="img-three-quarter img-rounded"
      style="width: 85%;"
    />
    <figcaption class="img-caption">
      551 projets actifs · 64 % de conformité C4 · 16 % d’adoption de Marcel. La Software Factory arrive en tête des Digital Factories avec 75/100.
    </figcaption>
  </figure>
</div>

## Une page par projet

La première nouveauté est simple. C’était aussi la plus demandée. Chaque projet a désormais sa propre page. Avant, il tenait sur une ligne de tableau. Maintenant, on peut ouvrir sa fiche, consulter le **détail de sa conformité C4** dans les six catégories, voir son framework et son arbre de dépendances, suivre ses vulnérabilités et lire ses scores Marcel et accessibilité.

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2026-05-26-gitlab-frontend-insights-df-slideshow/project-nuxt-kit.png"
      alt="Fiche du projet Nuxt Kit de la Software Factory, score C4 de 90/100, Nuxt et Vue"
      class="img-three-quarter img-rounded"
      style="width: 85%;"
    />
    <figcaption class="img-caption">
      Nuxt Kit · 90/100 en C4 · Nuxt et Vue · 8 vulnérabilités. Le diagramme radar montre exactement où se perdent les points.
    </figcaption>
  </figure>
</div>

Le calcul du score C4 d’un projet est **entièrement vérifiable**. Les données brutes du projet expliquent chaque point. L’équipe sait donc précisément quoi corriger pour faire évoluer son score.

## Un diaporama généré automatiquement par Digital Factory

C’est la partie la plus ambitieuse. Chaque Digital Factory dispose de sa propre présentation, générée automatiquement à partir de la dernière analyse, déployable sur GitLab Pages et exportable en PNG.

L’usage est très concret. Ces présentations servent de **support aux revues de performance des Tech Managers et des CTO**. Aucune préparation, aucun chiffre à copier-coller dans des diapos. **La présentation reflète directement les dernières données.**

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2026-05-26-gitlab-frontend-insights-df-slideshow/slideshow-banner.png"
      alt="Diapositive de titre de l’état des lieux frontend, filtré sur les 10 dépôts de la Software Factory"
      class="img-three-quarter img-rounded"
      style="width: 85%;"
    />
    <figcaption class="img-caption">
      Software Factory · 21 diapositives · 10 dépôts · Inventaire général et chapitre Marcel · Données du 19 mai 2026.
    </figcaption>
  </figure>
</div>

Le filtre recalcule toute la présentation dans le navigateur. Indicateurs, graphiques, trio de tête, tout s’adapte au périmètre choisi. Le badge `FILTERED · SOFTWARE FACTORY` en haut à droite rappelle en permanence le filtre actif.

### Au programme de la présentation

La présentation comporte deux chapitres.

L’**inventaire général** s’ouvre sur les chiffres agrégés du périmètre, du nombre de dépôts à la couverture des tests en passant par le taux d’adoption de TypeScript par version et la conformité C4 moyenne. Viennent ensuite les graphiques sur la répartition des frameworks, les outils de compilation et les vulnérabilités.

<div style="display: flex; gap: 1.5rem; align-items: flex-start;">
  <figure class="img-figure" style="flex: 1; min-width: 0;">
    <img
      src="/images/posts/2026-05-26-gitlab-frontend-insights-df-slideshow/slide-typescript.png"
      alt="Adoption de TypeScript dans les 10 dépôts, dont 70 % en version 6.x"
      class="img-rounded"
      style="width: 100%;"
    />
    <figcaption class="img-caption">
      10 dépôts sur 10 utilisent TypeScript · 70 % sont en 6.x · 30 % sont encore en 5.x.
    </figcaption>
  </figure>
  <figure class="img-figure" style="flex: 1; min-width: 0;">
    <img
      src="/images/posts/2026-05-26-gitlab-frontend-insights-df-slideshow/slide-framework-distribution.png"
      alt="Répartition des frameworks avec 30 % de Nuxt/Vue, 20 % d’Angular, 10 % de Vue et 10 % de React Router"
      class="img-rounded"
      style="width: 100%;"
    />
    <figcaption class="img-caption">
      Nuxt et Vue 30 % · Angular 20 %. Le rouge indique les versions en retard sur les minimums du Tech Radar.
    </figcaption>
  </figure>
</div>

Viennent ensuite les indicateurs phares (« North Stars ») et les projets les mieux classés. Ces deux diapos suscitent le plus de discussions en réunion. Le deuxième chapitre est consacré au **design system Marcel**. Il détaille le taux d’adoption, l’utilisation des composants, la répartition des tokens par catégorie et les principaux projets du périmètre qui utilisent Marcel.

<div style="display: flex; gap: 1.5rem; align-items: flex-start;">
  <figure class="img-figure" style="flex: 1; min-width: 0;">
    <img
      src="/images/posts/2026-05-26-gitlab-frontend-insights-df-slideshow/slide-top10-projects.png"
      alt="Les dix premiers projets de la Software Factory, avec Nuxt Kit et Vue Kit à égalité à 90/100"
      class="img-rounded"
      style="width: 100%;"
    />
    <figcaption class="img-caption">
      Top 10 · Nuxt Kit et Vue Kit à égalité à 90/100. Les badges TS et M indiquent l’utilisation de TypeScript et de Marcel.
    </figcaption>
  </figure>
  <figure class="img-figure" style="flex: 1; min-width: 0;">
    <img
      src="/images/posts/2026-05-26-gitlab-frontend-insights-df-slideshow/slide-marcel.png"
      alt="Chapitre Marcel, 8 dépôts utilisateurs et 80 % d’adoption dans la Software Factory"
      class="img-rounded"
      style="width: 100%;"
    />
    <figcaption class="img-caption">
      8 dépôts sur 10 utilisent Marcel · 80 % d’adoption · Tendance à la hausse.
    </figcaption>
  </figure>
</div>

### L’export

Chaque présentation dispose d’un bouton qui **exporte chaque diapositive dans un fichier PNG distinct**. Les Tech Managers peuvent les glisser dans une présentation ou les envoyer dans un message sans avoir à manipuler l’outil eux-mêmes.

## Démonstration

La vidéo ci-dessous parcourt toute la présentation de la Software Factory, du filtrage à l’export en passant par la navigation et le chapitre Marcel.

<div class="img-container">
  <figure class="img-figure" style="width: 100%; max-width: 48rem;">
    <video controls preload="none" width="1440" height="1080" poster="/images/posts/2026-05-26-gitlab-frontend-insights-df-slideshow/demo-poster.webp" loop playsinline aria-label="Démonstration du diaporama de la Software Factory" style="width: 100%; border-radius: 0.5rem; border: 2px solid var(--border-image);">
      <source src="/videos/2026-05-26-gitlab-frontend-insights-df-slideshow/demo.mp4" type="video/mp4" />
      Votre navigateur ne prend pas en charge la vidéo.
    </video>
    <figcaption class="img-caption">
      Présentation de la Software Factory, filtrage, navigation, vue par projet et export PNG.
    </figcaption>
  </figure>
</div>

## Un projet plus large

Le diaporama et la vue par projet constituent le volet frontend du **Tech Score** que nous construisons à la Software Factory. Cet indicateur composite de maturité technique couvre les bonnes pratiques GitLab, la sécurité, l’adoption de l’IA pour l’aide au développement et la qualité du frontend.

Je suis responsable du volet frontend. Les autres arrivent.

Le principe est le même pour tous. On récupère automatiquement les données de GitLab, on calcule les scores et **on les rend visibles là où se prennent les décisions**. Le Tech Score a vocation à alimenter les revues de performance, les discussions sur la feuille de route et les rétrospectives d’équipe, bien au-delà d’une visite ponctuelle sur un tableau de bord.

**Tant qu’elles ne circulent pas, les données restent des données.**
