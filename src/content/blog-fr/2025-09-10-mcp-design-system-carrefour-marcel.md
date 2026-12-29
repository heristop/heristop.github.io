---
title: "Comment nous avons connecté Marcel aux assistants de code avec MCP"
metaTitle: "Carrefour et le serveur MCP du design system Marcel"
description: "Chez Carrefour, notre serveur MCP donne aux assistants IA les composants, props, tokens et règles d’accessibilité de Marcel. Voici comment nous l’avons construit."
conclusion: "👉 Vous voulez mettre en place MCP pour votre design system ? Le protocole est open source et sa communauté grandit. Écrivez-moi si vous avez des questions !"
updatedDate: "2026-12-28"
---

## En bref

Chez Carrefour, au sein de l’équipe technique du design system, nous avons construit un serveur MCP qui permet aux assistants IA de comprendre notre design system et de générer du code qui en respecte les règles.

Un développeur peut désormais demander `crée une fiche produit avec le prix et la note` et obtenir du code Marcel prêt pour la production, avec les bons composants, les bons tokens et les bonnes conventions.

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2025-09-10-mcp-design-system-carrefour-marcel/marcel.webp"
      alt="Logo de Marcel"
      class="img-small img-rounded"
    />
    <figcaption class="img-caption">
      Marcel, le design system de Carrefour
    </figcaption>
  </figure>
</div>

## Quand l’IA ne connaît pas votre code

### Pourquoi les sites finissent par se ressembler

Avez-vous remarqué à quel point les sites web se ressemblent de plus en plus ? Les assistants IA y sont pour quelque chose. Ils génèrent en masse du React avec Tailwind, un duo très présent dans leurs données d’entraînement.

Chez Carrefour, notre langage visuel passe par notre propre design system, **Marcel**. Il comprend notamment les éléments suivants.

- Des composants maison pour Vue, React et Angular
- Des design tokens spécifiques
- Des modèles d’interface et des règles propres à nos métiers
- Des exigences strictes en matière d’accessibilité (WCAG)
- La méthode BEM pour le CSS

### Le quotidien de nos développeurs

```javascript
// Ce que l’IA génère par défaut
<div className="flex items-center justify-between p-4 bg-blue-500 rounded-lg shadow-md">
  <h2 className="text-xl font-bold">Nom du produit</h2>
  <span className="text-lg text-gray-700">19,99 €</span>
</div>

// Ce qu’il nous faut
<CCard>
  <CText tag="h2" variation="heading-m">Nom du produit</CText>
  <CText variation="price">19,99 €</CText>
</CCard>
```

Les développeurs passaient des heures à reprendre le code généré par l’IA pour le mettre en conformité avec Marcel.

## Notre solution, un serveur MCP

### Qu’est-ce que MCP ?

MCP (*Model Context Protocol*) est un protocole open source créé par Anthropic. Il permet de connecter les grands modèles de langage à des sources de données locales. C’est un peu comme donner à son assistant IA des superpouvoirs en lui fournissant le contexte qui lui manque.

### Le serveur MCP de Marcel

Nous avons développé un serveur MCP qui vit directement dans le monorepo du design system. Il met à la disposition des assistants IA la documentation de nos composants, nos design tokens et nos conventions de développement.

## Architecture technique

### Du build à l’utilisation

```text
Construction
1. [Code source des composants]
   ↓
2. [Extraction des métadonnées par le script de build]
   ↓
3. [Génération de metadata.json]
   ↓
4. [Création du paquet MCP avec metadata.json]
   ↓
5. [Publication sur Artifactory]

À l’exécution
1. [Requête de l’assistant IA]
   ↓
2. [Lecture de metadata.json par le serveur MCP]
   ↓
3. [Envoi des informations sur le composant]
   ↓
4. [Génération du code conforme par l’IA]
```

### 1. Intégration dans le monorepo

```bash
marcel-design-system/
├── packages/
│   ├── components-vue3/
│   ├── components-react/
│   ├── styles/
│   └── mcp-server/          # Notre serveur MCP
│       ├── index.js
│       ├── tools/
│       └── package.json
```

### 2. Communication via STDIO

Nous avons choisi STDIO, les flux d’entrée et de sortie standard, pour plusieurs raisons.

- Notre infrastructure npm et notre monorepo étaient déjà en place.
- Le serveur s’installe avec npm comme n’importe quel paquet.
- Nous n’avons aucun serveur distant à maintenir.
- Le code du serveur s’exécute en local.

```json
{
  "mcpServers": {
    "marcel-design-system": {
      "command": "npx",
      "args": ["-y", "@carrefour/design-system-mcp-server@latest"]
    }
  }
}
```

### 3. Distribution via notre Artifactory privé

Nous empaquetons et versionnons le serveur MCP avec le reste du design system.

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2025-09-10-mcp-design-system-carrefour-marcel/jfrog.webp"
      alt="Paquet du serveur MCP dans JFrog Artifactory"
      class="img-large img-rounded"
    />
    <figcaption class="img-caption">
      Le registre JFrog de Carrefour
    </figcaption>
  </figure>
</div>

## Fonctionnalités principales

### 1. Vérifier les composants

Le serveur MCP permet de vérifier qu’un composant existe réellement.

```javascript
// Le serveur propose ensuite des alternatives via
get_components_list({ category: "form" })
// Renvoie les composants disponibles, par exemple c-input-select, c-popin

// Ce que garantit la vérification par les outils
// - L’IA se limite aux composants présents dans la version actuelle
// - Si un composant n’existe pas, le développeur reçoit des alternatives
// - Les informations proviennent des métadonnées générées au build
```

### 2. Retrouver les bonnes props et les bons événements

Chaque composant est documenté avec ses véritables props. L’IA n’a plus à les deviner.

```javascript
// Avant MCP, l’IA devine les props
<CButton variant="large" color="blue" onClick={handle}>

// Avec MCP, l’IA appelle d’abord get_component_details
get_component_details({ componentName: "c-button", framework: "vue3" })

// L’outil renvoie l’API du composant
{
  "props": [
    { "name": "variation", "type": "string", "values": ["primary", "secondary"] },
    { "name": "size", "type": "string", "values": ["s", "m", "l"] },
    { "name": "disabled", "type": "boolean" }
  ],
  "events": [
    { "name": "click", "payload": "MouseEvent" }
  ]
}

// Après vérification, l’IA utilise les bonnes props
<CButton variation="primary" size="m" @click="handle">
```

### 3. Des design tokens préfixés par `--ds-*`

Tous nos tokens suivent la même convention de nommage.

```css
.product-card {
  /* Tokens Marcel à la place des valeurs en dur */
  padding: var(--ds-spacing-m);
  background: var(--ds-color-surface-primary);
  border-radius: var(--ds-border-radius-m);
  box-shadow: var(--ds-shadow-up-s);
}
```

### 4. Des règles intégrées

Le serveur MCP fournit aussi nos conventions de développement.

#### Méthode BEM pour le CSS

```css
/* Structure BEM obligatoire */
.product-card { }
.product-card__title { }
.product-card__price { }
.product-card--featured { }
```

#### Accessibilité et WCAG

```html
<!-- Attributs aria-* obligatoires quand le composant les accepte -->
<CInputText
  label="Email"
  v-model="email"
  aria-describedby="email-help"
  aria-invalid="false"
  aria-required="true"
/>
```

#### Syntaxe des imports

```javascript
// Import groupé officiel
import { CButton, CInputText, CModal } from '@carrefour/design-system-components-vue3'
```

#### La règle essentielle pour éviter les hallucinations

```javascript
// La règle numéro un de notre guide
get_guidelines({ guideline: "anti-hallucination" })

// Réponse du serveur
"MANDATORY: Always call get_component_details before using ANY component"
"FORBIDDEN: Using a component without verification"
"CRITICAL: Only use what exists, never guess"
```

Cette règle est si importante que les assistants ont pour consigne de **toujours** vérifier les composants avant de générer le moindre code. La consigne anti-hallucination contient notamment les éléments suivants.

- Les composants que l’IA risque d’inventer alors qu’ils n’existent pas dans Marcel, comme CDropdown, CNavbar ou CSidebar
- Les erreurs de nommage courantes à éviter
- Les vérifications obligatoires avant toute génération de code
- Les alternatives aux composants souvent demandés qui n’existent pas

## Comment rédiger ses prompts

### Des consignes efficaces pour Marcel

Quand votre assistant a accès au serveur MCP de Marcel, structurez clairement vos demandes.

```markdown
# Pour commencer
"Crée un formulaire de connexion avec les composants Marcel"
"Construis une fiche produit avec le design system Marcel"
"Génère une mise en page responsive avec les composants Marcel et BEM"

# Préciser ses exigences
"Crée un formulaire Vue 3 avec les composants Marcel et les éléments suivants
- Champs e-mail et mot de passe
- Messages de validation
- Attributs d’accessibilité
- Design tokens Marcel pour les espacements"
```

### Préciser ses préférences

Le serveur MCP sait travailler aussi bien avec des tokens qu’avec des valeurs en dur.

```markdown
"Crée un composant carte en utilisant
- les tokens Marcel (--ds-*) pour tous les espacements et toutes les couleurs"

OU

"Crée un composant carte en utilisant
- des valeurs CSS en dur (px, rem, couleurs hexadécimales)"
```

## En pratique côté développeur

### Ce qui change

Avant MCP, les développeurs obtenaient du code générique et passaient beaucoup de temps à l’adapter. Désormais, l’IA dispose dès le départ du contexte de Marcel.

Prenons un formulaire de connexion. Voici le travail que fait l’assistant quand on lui demande d’en créer un.

1. Il consulte la liste des composants Marcel disponibles.
2. Il récupère les bonnes props et les bons événements.
3. Il applique les conventions BEM aux styles personnalisés.
4. Il utilise les design tokens Marcel.
5. Il ajoute les attributs d’accessibilité appropriés.

Dès la première génération, on obtient du code prêt pour la production qui respecte nos standards.

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2025-09-10-mcp-design-system-carrefour-marcel/login-form.webp"
      alt="Formulaire de connexion créé avec les composants Marcel"
      class="img-three-quarter img-rounded"
    />
    <figcaption class="img-caption">
      Un formulaire de connexion avec Marcel
    </figcaption>
  </figure>
</div>

## Les bénéfices

### Pour les développeurs

- Moins de temps passé à reprendre le code généré par l’IA
- Une utilisation cohérente des composants Marcel
- Un meilleur respect des conventions de code
- Une meilleure prise en compte de l’accessibilité

### Pour l’équipe du design system

- Moins de questions sur l’utilisation des composants
- Une adoption plus large des design tokens
- Des implémentations cohérentes d’une équipe à l’autre
- Une documentation vivante grâce au serveur MCP

### Pour l’entreprise

- Une identité visuelle cohérente sur tous les produits
- Un développement plus rapide des fonctionnalités
- Moins de dette technique
- Un code plus facile à maintenir

## Les enseignements

### 1. Cerner le problème avant de se lancer

Avant de mettre en place MCP, nous avons étudié trois points.

- Les problèmes précis que les LLM posaient à nos développeurs
- Les outils d’IA réellement utilisés dans les équipes
- L’infrastructure dont nous disposions déjà

### 2. STDIO se prête bien aux design systems

Cette approche a fonctionné chez nous pour plusieurs raisons.

- Nous disposions déjà d’une infrastructure npm.
- Les développeurs connaissent les paquets npm.
- Les versions du serveur suivent celles de Marcel.
- Aucune infrastructure supplémentaire n’est nécessaire.
- **Compatibilité entre outils.** Le serveur fonctionne avec Gemini CLI, Claude et d’autres assistants.

### 3. Les règles comptent autant que les composants

Au-delà du nom des composants, le serveur indique comment et quand les utiliser, pourquoi nous privilégions certains modèles et quelles exigences d’accessibilité respecter.

### 4. Des consignes claires limitent les hallucinations

Nous avons imposé quelques règles strictes.

- Toujours vérifier qu’un composant existe avant de l’utiliser.
- Ne jamais deviner les props ni les événements.
- S’en tenir aux usages documentés.
- Respecter les conventions de nommage établies.

## Comment mettre en place MCP pour votre design system

### 1. Faire le point

- Votre design system est-il documenté ?
- Vos développeurs utilisent-ils des assistants IA ?
- Vos composants suivent-ils une structure cohérente ?
- Y a-t-il un écart entre le code généré et vos standards ?

### 2. Commencer par les composants essentiels

Pour les composants les plus utilisés, documentez les props et les événements, ajoutez des exemples et précisez les contraintes particulières.

### 3. Avancer par étapes

```javascript
// Commencer par la liste des composants
// Documenter ensuite les props
// Ajouter les tokens et les règles
// Terminer par les modèles d’interface complexes
```

### 4. Intégrer le serveur à vos pratiques

- Ajoutez-le au monorepo existant.
- Distribuez-le avec le design system.
- Documentez son installation.
- Formez les équipes à son utilisation.

## La suite pour notre équipe

Nous continuons à faire évoluer le serveur MCP de Marcel. Nous enrichissons le catalogue de modèles d’interface complexes, intégrons les règles métier et améliorons les messages d’erreur et les suggestions. Nous recueillons aussi des indicateurs pour mesurer son utilisation et son impact.

## Ressources

### Publication LinkedIn d’origine

- [Lire la publication](https://www.linkedin.com/posts/heristop_designsystems-developerexperience-mcp-activity-7370858309102231552-EuiZ?utm_source=share)

### À propos de MCP

- [Documentation du Model Context Protocol](https://modelcontextprotocol.io)
- [Spécification de MCP](https://spec.modelcontextprotocol.io)
- [Annonce de MCP par Anthropic](https://anthropic.com/news/model-context-protocol)

### Pour démarrer

- [SDK MCP en TypeScript et Python](https://github.com/modelcontextprotocol)
- [Créer des serveurs MCP](https://modelcontextprotocol.io/tutorials)
- [Application Claude Desktop](https://claude.ai/download)

## Conclusion

Le serveur MCP de Marcel a changé la façon dont nos développeurs travaillent avec les assistants IA. En donnant à l’IA le contexte dont elle a besoin dès le départ, nous lui permettons de produire directement du code conforme à Marcel et nous évitons de longues reprises.

**Même un design system propriétaire peut fonctionner avec un assistant IA.**

Chez nous, cette connexion via MCP a harmonisé l’usage des composants entre les équipes, réduit le temps de développement, amélioré le respect des règles d’accessibilité et préservé notre identité visuelle.

Les développeurs utilisent de plus en plus ces outils. À nous de leur rendre nos design systems accessibles.

Pour savoir quels composants Marcel les équipes utilisent vraiment, nous [mesurons l’adoption du design system avec Tree-sitter](/blog/2025-11-28-frontend-observatory-design-system-ast/fr/).
