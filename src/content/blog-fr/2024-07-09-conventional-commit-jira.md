---
title: "Valider les Conventional Commits avec un numéro de ticket Jira"
metaTitle: "Conventional Commits et Jira avec Commitlint et Husky"
description: "Où placer la clé Jira dans un commit Git ? Configurez Commitlint et Husky pour vérifier un préfixe facultatif et relier vos commits GitLab aux tickets."
conclusion: "Un message de commit clair facilite la vie de toute l’équipe. Le lien avec Jira permet de retrouver le contexte de la modification. Et par pitié, évitez de devenir la personne qui écrit toujours « dernier commit ». Vos collègues vous remercieront ! 💪"
updatedDate: "2026-12-28"
---

Où mettre le numéro du ticket Jira dans un *Conventional Commit* ? Dans nos projets, on le place au début du sujet, après le type et l’éventuel périmètre. Par exemple, `feat(auth): PROJ-123 add passkeys` rattache le travail à un ticket Jira. Un commit sans ticket, comme `fix: handle an empty response`, est également accepté.

Voici comment appliquer cette convention dans un projet JavaScript avec Commitlint et le hook `commit-msg` de Husky, puis connecter GitLab à Jira. Le format du ticket relève d’un choix d’équipe. Adaptez le motif de la clé à vos projets.

<div class="img-container">
  <img src="/images/posts/2024-07-09-conventional-commit-jira/gitmessage.webp" alt="Exemple de message de commit Git" class="img-responsive" />
</div>

## Prérequis

Avant de commencer, vérifiez que vous avez les éléments suivants.

- Un dépôt Git (GitLab, GitHub, etc.)
- Node.js installé
- Un gestionnaire de paquets parmi `pnpm`, `npm` et `yarn`. Les exemples utilisent `pnpm`.
- Un compte Jira avec un projet configuré pour la dernière partie

## Étape 1 — Installer Commitlint et Husky

Installez d’abord les dépendances nécessaires.

```bash
pnpm add -D @commitlint/config-conventional @commitlint/cli husky
```

> 💡 **Astuce.** Si vous préférez `npm` ou `yarn`, choisissez la commande correspondante.
>
> ```bash
> # npm
> npm install --save-dev @commitlint/config-conventional @commitlint/cli husky
> # yarn
> yarn add --dev @commitlint/config-conventional @commitlint/cli husky
> ```

## Étape 2 — Configurer Commitlint

### 2.1 Configuration de base

Une fois Commitlint installé, créez un fichier `commitlint.config.mjs` à la racine du projet et placez-y cette configuration minimale.

```javascript
export default {
  extends: ["@commitlint/config-conventional"],
};
```

On hérite ainsi des règles par défaut de `@commitlint/config-conventional`.

### 2.2 Les règles par défaut

Le paquet `@commitlint/config-conventional` propose un ensemble de règles qui font respecter la convention Conventional Commits. En voici quelques-unes.

- `type-enum` limite les types autorisés, par exemple feat, fix et docs.
- `type-case` impose un type en minuscules.
- `type-empty` interdit d’omettre le type.
- `subject-case` contrôle la casse du sujet.
- `subject-empty` interdit un sujet vide.
- `subject-full-stop` interdit le point final dans le sujet.

La [documentation de @commitlint/config-conventional](https://github.com/conventional-changelog/commitlint/tree/master/%40commitlint/config-conventional) donne la liste complète.

### 2.3 Redéfinir les règles

L’objet `rules` permet de modifier les règles par défaut ou d’en ajouter.

```javascript
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "docs",
        "style",
        "refactor",
        "perf",
        "test",
        "chore",
        "revert",
      ],
    ],
    "subject-case": [0], // Disables the subject-case rule
    "header-max-length": [2, "always", 72],
  },
};
```

Dans cet exemple, on personnalise la liste des types autorisés, on désactive la règle `subject-case` et on fixe une longueur maximale pour la première ligne.

### 2.4 Quand utiliser un plugin ?

- **Les règles** sont des contrôles prédéfinis que Commitlint applique aux messages. On les configure directement dans l’objet `rules`.
- **Les plugins** enrichissent Commitlint. Ils peuvent définir de nouvelles règles ou modifier les règles existantes. Ils servent en particulier aux vérifications complexes que les règles standard ne permettent pas d’exprimer.

### 2.5 Ajouter une règle personnalisée avec un plugin

Pour valider le numéro de ticket Jira, on peut écrire un plugin local. Voici la configuration complète avec sa règle personnalisée.

```javascript
export default {
  extends: ["@commitlint/config-conventional"],
  plugins: [
    {
      rules: {
        "jira-ticket": (parsed) => {
          const { subject } = parsed;
          const ticketPattern = /^([a-zA-Z]+-\d+)(?:\s+|$)/;

          if (!subject) {
            return [false, "commit message subject is required"];
          }

          const ticket = subject.match(ticketPattern);
          if (ticket && !/^[A-Z]+-\d+$/.test(ticket[1])) {
            return [false, "use an uppercase Jira ticket (e.g., PROJ-123)"];
          }

          const description = subject.slice(ticket?.[0].length ?? 0).trim();
          if (/\b[A-Za-z]+-\d+\b/.test(description)) {
            return [false, "put the Jira ticket first in the subject"];
          }

          if (description.length < 3) {
            return [false, "commit message must include a description"];
          }

          if (description !== description.toLowerCase()) {
            return [false, "description must be in lowercase"];
          }

          return [true];
        },
      },
    },
  ],
  rules: {
    "jira-ticket": [2, "always"],
    "subject-case": [0], // Disable the default subject-case rule
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "docs",
        "style",
        "refactor",
        "perf",
        "test",
        "chore",
        "revert",
      ],
    ],
    "header-min-length": [2, "always", 10],
    "subject-min-length": [2, "always", 5],
    "type-case": [2, "always", "lower-case"],
    "header-max-length": [2, "always", 72],
    "subject-full-stop": [2, "never", "."],
  },
};
```

Cette configuration effectue quatre opérations.

1. Elle reprend la configuration de Conventional Commits.
2. Elle ajoute la règle personnalisée `jira-ticket` au moyen d’un plugin.
3. Elle adapte plusieurs règles pour tenir compte du format des tickets Jira.
4. Elle laisse l’analyseur fourni par la configuration de base séparer le type, le périmètre et le sujet.

### 2.6 Exemples de commits acceptés et refusés

Voyons comment Commitlint traite ces messages avec la configuration précédente.

#### Commits acceptés

1. `feat(ui): PROJ-123 add mind-reading feature to user preferences`
   - ✅ Ticket Jira suivi d’une description en minuscules.
2. `fix: resolve quantum entanglement in coffee machine`
   - ✅ Format valide sans ticket.
3. `docs(readme): UX-456 update time travel safety warnings`
   - ✅ Une autre clé de projet Jira est acceptée.
4. `chore: teach ai to make coffee while updating dependencies`
   - ✅ Format valide sans ticket.
5. `refactor(core): PROJ-101 optimize flux capacitor efficiency`
   - ✅ Périmètre et ticket Jira bien placés.
6. `feat: add ability to predict lottery numbers`
   - ✅ Format valide sans ticket.

#### Commits refusés

1. `PROJ-234 Add teleportation feature`
   - ❌ Le type du commit manque.
2. `feat(api): proj-345 implement telepathic api calls`
   - ❌ La clé du projet Jira doit être en majuscules.
3. `Fix: PROJ-456 Resolve Paradox In Time Machine`
   - ❌ Le type et la description doivent être en minuscules.
4. `chore(db): PROJ-567 Upgrade to quantum database`
   - ❌ La description doit être entièrement en minuscules.
5. `PROJ-678 feat: add invisibility cloak to user profile`
   - ❌ Le ticket Jira doit suivre le type et le périmètre éventuel.
6. `docs: Update manual on handling parallel universes PROJ-789`
   - ❌ Le ticket Jira doit figurer au début du sujet et la description doit être en minuscules.
7. `feat: Add Ability To Predict Lottery Numbers`
   - ❌ La description doit être en minuscules.

Ces exemples sont là pour s’amuser, mais des messages clairs et cohérents facilitent vraiment la collaboration et le suivi du projet. Même si vous travaillez sur le voyage dans le temps ou l’informatique quantique, gardez les pieds sur terre quand vous écrivez vos messages !

> ℹ️ **À retenir.** Dans cette configuration, la référence Jira est facultative. Avec ou sans ticket, le commit passe s’il respecte les autres règles, notamment le type autorisé et la description en minuscules.

## Étape 3 — Configurer Husky

<img src="/images/posts/2024-07-09-conventional-commit-jira/githook.webp" alt="Hook de commit Git" class="img-small" />

Pour un nouveau projet, [initialisez Husky 9](https://commitlint.js.org/guides/local-setup.html) une seule fois. Sautez cette étape si le dépôt utilise déjà Husky.

```bash
pnpm exec husky init
```

Ajoutez le contrôle dans `.husky/commit-msg` en conservant les éventuelles vérifications déjà présentes.

```sh
pnpm exec commitlint --edit "$1" || {
  echo "ⓘ   Conventional Commits are required for this repository

The type must be one of the following:
 - feat
 - fix
 - docs
 - style
 - refactor
 - perf
 - test
 - chore
 - revert

Examples:
 - feat(parser): PROJ-1234 add ability to parse arrays
 - fix: correct minor typos in code
 - docs: PROJ-5678 update api documentation

See https://www.conventionalcommits.org for more details
  "
  exit 1
}
```

Quand la validation échoue, ce hook affiche un message détaillé qui remplit quatre fonctions.

1. Il rappelle que le projet suit Conventional Commits.
2. Il énumère les types autorisés pour aider à choisir le bon.
3. Il donne des exemples valides avec et sans ticket Jira.
4. Il indique où consulter la convention pour en savoir plus.

Cette explication évite bien des tâtonnements, surtout quand on découvre le projet ou la convention. Elle arrive au moment précis où on en a besoin, quand Git vient de refuser le commit.

![Message du hook lors du refus d’un commit](/images/posts/2024-07-09-conventional-commit-jira/hook.webp)

## Étape 4 — Écrire un commit avec ou sans ticket Jira

Les deux commandes suivantes illustrent les formats possibles.

```bash
# With Jira ticket:
git commit -m 'feat(auth): PROJ-1234 implement two-factor authentication'

# Without Jira ticket:
git commit -m 'chore: update dependencies'
```

## Étape 5 — Intégrer Jira à GitLab

Pour faciliter le suivi des modifications, on peut enfin relier les commits GitLab aux tickets Jira correspondants.

### Configurer l’intégration

Dans GitLab, procédez ainsi.

1. Ouvrez les paramètres du dépôt.
2. Allez dans **Integrations > Jira**.
3. Renseignez les champs demandés.
   - **URL** correspond à l’adresse de votre instance Jira.
   - **Username** désigne l’adresse électronique de votre compte Jira.
   - **Password/API Token** reçoit votre jeton d’API Jira.
   - **Project Key** correspond à la clé du projet.
4. Testez et enregistrez les paramètres.

<div class="img-container img-margin">
  <img src="/images/posts/2024-07-09-conventional-commit-jira/gitlab.webp"  alt="Paramètres de l’intégration Jira dans GitLab" class="img-large" />
</div>

### Ce qu’apporte l’intégration

Voici deux exemples d’utilisation au quotidien.

- **Lien automatique vers le ticket.** Quand le message contient une clé comme *PROJ-123*, GitLab crée un lien vers le ticket Jira correspondant.

<div class="img-container img-margin">
  <img src="/images/posts/2024-07-09-conventional-commit-jira/gitlab-2.webp" alt="Lien vers un ticket Jira dans GitLab" class="img-large" />
</div>

- **Visibilité des commits dans Jira.** Les commits associés apparaissent dans la section « Développement » du ticket, ce qui donne du contexte aux personnes qui le consultent.

<div class="img-container img-margin">
  <img src="/images/posts/2024-07-09-conventional-commit-jira/jira.webp" alt="Section Développement d’un ticket Jira" class="img-large" />
</div>

On passe ainsi du suivi du projet dans Jira au code dans GitLab en conservant la trace des décisions et des modifications de l’équipe.

## Bonnes pratiques

1. **Nommage.** Adoptez des clés de projet Jira cohérentes dans toute l’organisation.
2. **Messages.** Expliquez en peu de mots pourquoi vous apportez la modification.
3. **Commits atomiques.** Limitez chaque commit à un changement précis.
4. **Branches.** Pensez à inclure le numéro du ticket Jira dans leur nom pour faciliter le suivi.
5. **Revues de code.** Vérifiez aussi que les messages respectent la convention.

## Résoudre les problèmes courants

1. **Commit refusé.** Vérifiez le format du message.
2. **Husky ne se lance pas.** Vérifiez son installation et son initialisation.
3. **Majuscules dans la description.** Notre règle personnalisée exige des minuscules après le ticket Jira.

## Conclusion

Avec `pnpm`, Commitlint et Husky, vous disposez maintenant d’un contrôle des messages adapté aux clés Jira de votre équipe. La connexion à GitLab permet de retrouver le ticket correspondant quand il existe.

Pour aller plus loin, essayez Commitizen. Son interface interactive en ligne de commande guide la rédaction d’un message au bon format. Elle complète les vérifications mises en place dans ce guide.

---

> 🎭 **Anecdote.** J’ai connu un développeur qui avait écrit « last commit » une douzaine de fois dans la même merge request. On devrait peut-être ajouter « non, vraiment, cette fois c’est le dernier » à la liste des types de commits… 😉
