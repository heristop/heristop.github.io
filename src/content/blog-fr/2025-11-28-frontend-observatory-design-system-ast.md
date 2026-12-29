---
title: "Comment nous avons construit l’observatoire frontend de Carrefour"
metaTitle: "Mesurer l’adoption de Marcel chez Carrefour avec les AST"
description: "Comment nous analysons les dépôts GitLab avec Tree-sitter pour mesurer l’usage du design system Marcel, des tokens et des attributs d’accessibilité."
conclusion: "☝ Investir dans un design system sans en mesurer l’usage, c’est avancer à l’aveugle. Notre observatoire frontend nous donne une vue d’ensemble qui va de l’écosystème technique jusqu’au moindre composant et à ses attributs d’accessibilité. Pour progresser, il faut pouvoir mesurer."
updatedDate: "2026-12-28"
---

Imaginez que vous pilotiez l’architecture frontend d’une grande entreprise. Plusieurs centaines de projets actifs, de nombreuses équipes, différents frameworks et autant de conventions de développement.

Essayez maintenant de répondre à ces questions.

- Quels frameworks vos équipes utilisent-elles vraiment ?
- Suivent-elles vos standards techniques ?
- Votre design system est-il adopté… ou simplement installé ?
- Vos applications sont-elles accessibles ?

Si vous avez hésité, bienvenue au club. Chez Carrefour, nous avions plusieurs centaines de projets frontend répartis entre différentes Digital Factories et aucune visibilité sur ce qui se passait réellement dans le code. Chaque décision d’architecture reposait sur des hypothèses.

Il fallait que ça change.

## 📊 Première étape, construire l’observatoire frontend

### L’idée

Nous avons créé un outil qui analyse automatiquement tous nos dépôts GitLab deux fois par semaine. Plus besoin de questionnaires ni de rapports à remplir à la main. On va directement lire le code à grande échelle.

### Ce que nous suivons

Nous examinons chaque projet sous cinq angles.

**Les frameworks.** Nous regardons comment se répartissent React, Vue, Angular et Svelte, ainsi que les méta-frameworks comme Next.js, Nuxt et SvelteKit. Nous vérifions aussi la compatibilité des versions.

**Les kits de démarrage.** Quelles équipes utilisent nos kits officiels ? Leurs versions sont-elles conformes ? Quel rapport observe-t-on avec les indicateurs de qualité ?

**L’outillage.** Nous vérifions la présence des outils recommandés, de Renovate pour les mises à jour de dépendances à Sonar pour la qualité du code, en passant par les modèles GitLab CI, ESLint, Prettier et Husky.

**Le respect du Tech Radar.** L’outil vérifie les versions minimales, signale les technologies obsolètes et suit l’avancement des migrations.

**La sécurité.** Nous récupérons les vulnérabilités via l’API de sécurité de GitLab, les classons par gravité et suivons leur évolution pour repérer les problèmes au plus tôt.

### Se situer par rapport au marché

Les chiffres bruts disent peu de choses sans point de comparaison. Nous confrontons donc nos choix techniques aux résultats de l’enquête annuelle **[State of JS](/blog/2024-06-21-state-of-js/fr/)**, une référence pour les tendances frontend. Cela nous aide à voir sur quels sujets nous suivons le marché, sommes en avance ou prenons du retard.

### 💡 Le constat après un an

Une tendance s’est dégagée. **Les équipes qui utilisent nos kits de démarrage adoptent plus souvent les outils de qualité et intègrent plus tôt le design system.**

L’utilisation du kit va de pair avec une meilleure adoption des standards.

<div class="img-container">
  <img src="/images/posts/2025-11-28-frontend-observatory/starter-kit.webp" alt="Taux d’adoption des kits de démarrage par Digital Factory" class="img-responsive" />
</div>

## 🎨 Deuxième étape, observer le design system de plus près

### Le problème des chiffres d’« adoption »

La plupart des équipes évaluent l’adoption d’un design system en comptant les **installations npm**. Or on peut très bien installer un paquet sans jamais s’en servir.

Nous voulions répondre à une question plus difficile. *Les équipes utilisent-elles vraiment Marcel, notre design system, dans leur code ?*

Pour le savoir, il fallait ouvrir les fichiers.

### Analyser les arbres syntaxiques

Un **AST** (*Abstract Syntax Tree*, ou arbre syntaxique abstrait) permet de lire le code comme le ferait un compilateur, en tenant compte de sa structure.

Là où les expressions régulières achoppent sur les cas particuliers, l’analyse de l’AST apporte plusieurs avantages.

- Repérer précisément les composants dans React, Vue et Angular.
- Reconnaître plusieurs conventions de nommage, du kebab-case (`<c-button>`) au PascalCase (`<CButton>`).
- Analyser les imports.
- Extraire les attributs et les props.

Notre analyseur principal est **Tree-sitter**. Nous gardons les expressions régulières en solution de repli pour certains cas particuliers.

### Ce que nous détectons

L’analyse syntaxique en place, nous pouvons extraire trois catégories de données de chaque projet.

#### Utilisation des composants

<div class="img-container">
  <img src="/images/posts/2025-11-28-frontend-observatory/marcel-component-distribution.webp" alt="Répartition des usages des composants Marcel" class="img-responsive" />
</div>

Nous repérons chaque composant Marcel utilisé dans le code. Voici quelques éléments qu’on retrouve couramment au fil d’une analyse.

```html
<c-button>Envoyer</c-button>
<c-input-text label="E-mail" />
<c-modal title="Confirmer">...</c-modal>
```

Pour chaque composant, nous comptons ses occurrences, étudions ses usages et relevons les variantes préférées des équipes.

#### Références aux design tokens

<div class="img-container">
  <img src="/images/posts/2025-11-28-frontend-observatory/token-usage-category.webp" alt="Répartition des design tokens utilisés par catégorie" class="img-responsive" />
</div>

Nous cherchons également les références aux design tokens dans les fichiers CSS.

```css
.my-component {
  color: var(--ds-color-primary);
  padding: var(--ds-spacing-md);
  font-size: var(--ds-font-size-body);
}
```

On découvre ainsi les catégories les plus sollicitées (couleurs, espacements, typographie…) et les endroits où les équipes créent leurs propres tokens alors qu’il en existe déjà dans le design system.

#### Accessibilité

Pour chaque instance de composant, nous examinons les attributs d’accessibilité.

```html
<c-button aria-label="Envoyer le formulaire">Envoyer</c-button>
<c-input-text label="E-mail" aria-describedby="email-hint" />
<c-modal role="dialog" aria-labelledby="modal-title">...</c-modal>
```

Nous vérifions la présence de `aria-label` et `aria-describedby`, l’association des libellés aux champs de formulaire, les rôles et la prise en charge de la navigation au clavier. Ces contrôles donnent des indicateurs de conformité aux WCAG à l’échelle du composant.

### Le Tech Score

Pour chaque projet, ces mesures alimentent un indice de maturité unique, le **Tech Score**. Il combine quatre critères.

- Le taux d’adoption du design system
- La conformité aux règles d’accessibilité
- La cohérence dans l’utilisation des tokens
- Le respect des bonnes pratiques

Ce score permet de repérer rapidement les projets qui demandent de l’attention et de suivre leurs progrès.

## 🏗️ Architecture technique

Pour celles et ceux qui s’intéressent à l’implémentation, voici comment les différentes briques s’articulent.

```text
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  API GitLab     │────▶│  Insight Miner  │────▶│  Insight Hub    │
│  (Source)       │     │  (Analyse)      │     │  (Agrégation)   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │                        │
                               ▼                        ▼
                        ┌─────────────────┐     ┌─────────────────┐
                        │  Tree-sitter    │     │  Chart.js       │
                        │  Analyse AST    │     │  Graphiques     │
                        └─────────────────┘     └─────────────────┘
                                                        │
                                                        ▼
                                                ┌─────────────────┐
                                                │  VitePress      │
                                                │  Documentation  │
                                                └─────────────────┘
```

- **Insight Miner** parcourt les dépôts GitLab et analyse les AST du code source.
- **Insight Hub** agrège les données recueillies et produit des rapports illustrés.
- **Insight Pages** publie la documentation interactive construite avec VitePress.

Pour accélérer le traitement, nous parallélisons les tâches avec `ThreadPoolExecutor` et mettons en cache le contenu des fichiers. Nous écartons les fichiers de plus de 1 Mo et faisons un premier contrôle rapide du contenu avant d’approfondir l’analyse. Grâce au traitement incrémental, on évite de repasser sur le code inchangé.

## 📈 Des tableaux de bord générés automatiquement

<div class="img-container">
  <img src="/images/posts/2025-11-28-frontend-observatory/dashboard.webp" alt="Vue d’ensemble du tableau de bord généré par l’observatoire frontend" class="img-responsive" />
</div>

Chaque analyse produit des tableaux de bord interactifs avec des graphiques et des rapports détaillés par Digital Factory. Chaque projet reçoit sa fiche de résultats, des recommandations concrètes et une analyse de l’évolution de ses indicateurs.

Ces tableaux de bord sont générés automatiquement et examinés à **chaque réunion de suivi de la performance des Digital Factories**. Personne n’a de rapport à remplir.

## 🎓 Ce que nous en avons retenu

**Mesurer ce qui compte.** Le nombre d’installations npm peut flatter l’ego. Le nombre de composants effectivement utilisés dans le code nous renseigne sur l’adoption.

**Tout automatiser.** À cette échelle, les rapports manuels finissent par se faire de plus en plus rares.

**Suivre le rythme des métiers.** Quand on examine les tableaux de bord en réunion de performance, chacun peut rendre compte de ses actions. Des données que personne ne voit ne servent à rien.

**Commencer simplement, puis approfondir.** Nous avons d’abord détecté les frameworks. L’analyse des AST est venue plus tard, au fil des priorités.

**Soigner les fondations.** Bien conçus, les kits de démarrage diffusent efficacement les standards d’une équipe à l’autre.

## 🔮 Et ensuite ?

Nous étudions déjà plusieurs pistes. L’IA pourrait suggérer des corrections d’accessibilité précises. Des alertes prédictives nous préviendraient avant qu’un projet s’éloigne des standards. Nous cherchons aussi à identifier des possibilités de réutilisation en comparant les composants entre projets et à donner un retour immédiat grâce à l’intégration des analyses dans la CI/CD.

L’objectif reste le même. Remplacer les hypothèses par des données, puis s’en servir pour agir.

---

*Vous aimeriez mettre en place quelque chose de similaire ? Écrivez-moi, je partagerai volontiers les détails de notre approche.*

Cinq mois plus tard, nous en avons tiré [un tableau de bord par projet et des diaporamas pour chaque Digital Factory](/blog/2026-05-26-gitlab-frontend-insights-df-slideshow/fr/).
