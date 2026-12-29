---
title: "🔍 Exit le « vibe coding », place au « vibe reviewing »"
metaTitle: "Vibe reviewing, auditer du code avec des agents IA"
description: "Chez Carrefour France, je suis passé de trois semaines à une pour auditer deux applications mobiles avec des agents IA. Sept itérations, des ratés et une méthode."
conclusion: "👉 Huitième leçon, en guise de conclusion. Un bon audit ne s’arrête pas à la remise du rapport. Il se prolonge par un accompagnement dans la durée."
updatedDate: "2026-12-28"
---

**En bref.** Dans mon rôle de Chapter Lead chez Carrefour France, j’audite des projets sur des piles techniques très variées (frontend, backend, mobile…). Depuis quelque temps, je teste les agents IA pour ces audits. **Après plusieurs projets audités**, j’ai divisé le temps nécessaire par trois. Ça n’a pas été sans mal.

**Spoiler.** Il n’y a pas de magie. Méfiez-vous de ceux qui vous vendent le contraire. Parmi eux, quelques anciens gourous du no-code reconvertis en « évangélistes IA » pontifient sur des sujets pour lesquels ils n’ont jamais écrit le moindre prompt.

Je vous raconte mon apprentissage, itération après itération, des premières désillusions jusqu’à une méthode qui tient la route.

## Pourquoi « vibe reviewing » ?

C’est un clin d’œil au « vibe coding », cette idée qu’avec un bon prompt, on peut publier une appli sur les stores sans connaître le moindre framework.

Dans la vraie vie, les contraintes s’accumulent.

- Maintenir l’application dans la durée
- Écrire du code propre et facile à faire évoluer
- Éviter les failles de sécurité pour protéger les utilisateurs
- Tenir la charge
- Garder une cohérence graphique.

Bref, la vraie vie, c’est un peu plus compliqué que ça.

> « Code-moi GTA VI », puis « Ajoute des voitures » et enfin « Maintenant, ajoute un mode zombie ».

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2025-09-08-exit-vibe-coding--enter-vibe-reviewing/1751651236397.webp"
      alt="Captures du jeu réalisé en vibe coding"
      class="img-large img-rounded"
    />
    <figcaption class="img-caption">
      « Carrefour » Road Rage 3D
    </figcaption>
  </figure>
</div>

Cela dit, le vibe coding a de l’intérêt. Entre de bonnes mains, avec une vraie maîtrise technique et une validation humaine, les gains de productivité sont bien réels.

En revanche, je ne vois pas comment une appli entièrement développée en vibe coding sans supervision humaine pourrait être viable aujourd’hui. Encore moins dans la durée.

Alors pourquoi ne pas explorer la même approche pour la revue de code ? Les agents savent structurer un audit, à condition de savoir les guider.

## 🎯 Itération 0 — Le contexte est déjà posé

**La situation.** Après trois audits de projets réussis avec des agents et l’automatisation des revues de katas de code, un nouveau défi se présente. Il faut mener un **double audit** pour éclairer une décision de migration.

1. **Auditer un prototype mobile** de 40 000 lignes pour évaluer sa qualité, son architecture et sa capacité à remplacer une application existante.
2. **Auditer l’application mobile de référence** de 430 000 lignes pour dresser un état des lieux et identifier les écarts.
3. **Comparer les deux** pour décider s’il faut retravailler le prototype ou repartir de zéro.

Deux piles techniques différentes, deux audits complets à mener en parallèle, une décision stratégique à éclairer. C’était l’occasion de pousser ma méthode sur un cas complexe.

## 📝 Itération 1 — Une méthode en deux temps qui marche… puis dérape

**Première phase, le plan.** Je pars d’un prompt initial indépendant de l’agent pour produire un plan d’audit structuré et un fichier de suivi de l’avancement.

✅ La structure est cohérente, les sections s’enchaînent bien, les bases sont solides.

**Deuxième phase, l’enrichissement.** Pour chaque section, l’agent vérifie que le projet compile et tourne en local. Il installe ensuite les outils d’analyse et de contrôle qualité, puis confronte ses constats aux chiffres réels.

✅ Au départ, j’obtiens des analyses détaillées, des mesures concrètes et des exports CSV pour vérifier les chiffres.

**Première dérive.** Au fil des itérations, l’agent perd le contexte initial. Selon le modèle, ça peut aller très vite. Même la compression du contexte ne l’empêche pas de s’emmêler les pinceaux.

- **Hallucinations techniques.** L’agent m’explique que le projet utilise une bibliothèque alors qu’il en utilise une autre.
- **Estimations pessimistes.** « Migration impossible, il faut repartir de zéro », sans justification. Les estimations se comptent en mois là où des semaines auraient suffi.
- **Contradictions.** L’architecture est « excellente » page 5 et « problématique » page 12.

*👉 Première leçon.* Même une bonne méthode finit par dériver si on la pousse trop loin. Passez du temps à retravailler le prompt qui produit le premier plan. Tout repose dessus et mieux vaut éviter d’y revenir ensuite.

## 🤦 Itération 2 — La fausse bonne idée de la simplification

**Mon réflexe.** Face aux dérives, je décide de « simplifier » le plan d’audit pour le rendre plus maniable.

**L’erreur fatale.** À force de raccourcir les sections et de supprimer des étapes « non essentielles », je casse la logique du plan initial.

Les conséquences sont immédiates.

- Les sections n’ont plus de lien entre elles.
- L’agent improvise pour combler les trous, hallucine et se répète.
- Je ne retrouve plus le fil et l’agent se perd dans les détails.
- Faute de repères, il ne sait plus où aller et tourne en rond.
- Au bout du compte, j’ai plus de problèmes qu’avant la « simplification ».

*C’est comme abattre les murs porteurs pour agrandir une pièce.*

Retour à la case départ. J’ai dû reprendre la structure d’origine, complexe mais stable.

*👉 Deuxième leçon.* Simplifiez l’exécution. Pour l’architecture du plan, conservez l’ossature ou repartez de zéro.

## 🔍 Itération 3 — Compléter systématiquement chaque section

Après cette tentative ratée, je change de stratégie. Au lieu de raccourcir, je demande à l’agent de parcourir tout le code et de compléter méthodiquement chaque section du rapport.

- **Analyse exhaustive.** Il passe en revue chaque fichier, chaque module.
- **Vérification point par point.** Il confronte systématiquement les affirmations au code.
- **Lacunes.** Il complète les sections manquantes ou inachevées.
- **Deuxième lecture.** Il relit et valide ses propres ajouts.

Enfin des rapports complets et détaillés ! Mais…

Pris séparément, les rapports sont complets. La cohérence entre les sections reste problématique. L’agent excelle dans le détail et peine à garder le fil de l’ensemble.

*👉 Troisième leçon.* Compléter chaque section résout le problème de couverture et révèle les limites de l’agent quand il faut conserver une vue d’ensemble.

## 🔧 Itération 4 — Croiser les avis de plusieurs agents

**L’idée.** Demander à l’agent B de vérifier l’audit de l’agent A pour repérer les hallucinations.

Les premiers résultats sont encourageants. Dans l’ensemble, la validation croisée repère bien les incohérences et améliore la qualité.

**Le comble** (vécu). Je demande à un agent de trouver les hallucinations de son collègue… et il en invente en critiquant son travail ! J’ai cherché en vain la fameuse `CVE-9999`. 😅

J’ai donc arrêté d’utiliser cet agent, pourtant tout juste sorti et gratuit (pour peu de temps). Dure loi de la jungle des agents.

Voici la méthode qui a fonctionné pour moi.

- Comparer les réponses de deux ou trois agents sur les points critiques.
- Concentrer la validation humaine sur les désaccords.
- Laisser un humain (moi) trancher.
- S’appuyer sur les exports CSV pour départager les avis, chiffres à l’appui.
- **Dialoguer avec l’agent** qui a accès à l’ensemble du code pour éclaircir les zones d’ombre, expliquer les choix techniques et affiner l’analyse.

*👉 Quatrième leçon.* La validation croisée aide, mais gardez un œil sur les faux positifs. Il y aura forcément des ratés, surtout sur les audits longs.

## 🏗️ Itération 5 — Naviguer dans l’audit avec un générateur de sites statiques

« On a plusieurs rapports Markdown par section. Et si on rendait la documentation de l’audit interactive ? »

**Voici l’architecture testée avec VitePress.**

```text
/monorepo
├── /poc-mobile              # code à auditer
├── /app-mobile-reference    # application de référence
├── /documentation
│   ├── /docs                # documentation Markdown
├── {AGENTS}.md               # exemple de consignes initiales à la racine
```

<div class="img-container img-margin-y">
  <figure class="img-figure">
    <img
      src="/images/posts/2025-09-08-exit-vibe-coding--enter-vibe-reviewing/1751651127829.webp"
      alt="Documentation de l’audit sous VitePress"
      class="img-large img-rounded"
    />
    <figcaption class="img-caption">
      Exemple de site VitePress
    </figcaption>
  </figure>
</div>

Les fonctionnalités se sont ajoutées au fil des essais.

- **Recherche en texte intégral.** Retrouver « sécurité » en deux secondes dans l’ensemble des rapports.
- **Édition en ligne.** Modifier la documentation directement depuis le site.
- **Diagrammes Mermaid.** Générer les schémas d’architecture automatiquement sous forme de code.
- **Suivi de lecture.** Marquer les sections comme lues et obtenir des badges.
- **Ludification.** Afficher une barre de progression globale et le temps de lecture estimé par section.
- **Exports automatiques.** Produire un PDF aux couleurs de l’entreprise et du Markdown (417 ko de données structurées).
- **Double avantage.** Les humains peuvent lire la documentation et les agents peuvent l’analyser.

*👉 Cinquième leçon.* En ajoutant une dimension ludique à la documentation, on fait de l’audit une expérience collective.

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2025-09-08-exit-vibe-coding--enter-vibe-reviewing/1751897333288.webp"
      alt="Suivi des sections lues dans la documentation"
      class="img-responsive img-rounded"
    />
    <figcaption class="img-caption">
      Progression de la lecture
    </figcaption>
  </figure>
</div>

## 🔍 Itération 6 — L’agent arbitre, sources à l’appui

**Cas concret.** Deux relecteurs humains ne sont pas d’accord sur un risque de sécurité. L’un crie au danger critique, l’autre minimise.

**La solution inattendue.** Confier la recherche et l’arbitrage à l’agent.

- **Collecte sur le Web.** L’agent consulte les fiches CVE, la documentation officielle, des retours d’expérience, des discussions techniques sur GitHub…
- **Synthèse documentée.** Il rassemble les bonnes pratiques du moment et les recommandations d’experts.
- **Sources précises.** Il fournit les liens vers les documentations officielles, les bases de vulnérabilités et les études de cas.
- **Avis argumenté.** Il fonde sa recommandation finale sur les éléments recueillis.

L’agent devient ainsi un arbitre technique capable d’étayer son avis par des faits.

En prime, il a accès aux informations les plus récentes, quand les connaissances du modèle peuvent déjà avoir six mois de retard.

*👉 Sixième leçon.* Quand les humains s’enferment dans leurs biais, l’IA peut les aider à revenir aux faits.

## 🎯 Itération 7 — Standardiser et automatiser de bout en bout

Dernier objectif, automatiser toute la chaîne, de l’audit à la livraison dans plusieurs formats.

**Dans le fichier de consignes initiales, je précise le format attendu.**

```markdown
# Consignes initiales pour l’audit
- Produire du Markdown avec un en-tête YAML
- Inclure les sections Architecture, Sécurité, Performance et Tests
- Exporter les indicateurs en CSV et les diagrammes au format Mermaid
```

La chaîne peut alors s’exécuter sans intervention humaine jusqu’à la livraison.

- **Site statique interactif.** Déploiement sur GitLab Pages ou un service équivalent, avec recherche, Mermaid, suivi de progression, bouton d’édition et navigation mobile pour lire l’audit dans le métro.
- **PDF complet.** Tous les rapports réunis dans un document aux couleurs de l’entreprise, prêt à imprimer ou à archiver.
- **Markdown modifiable.** Une version distincte que l’on peut retravailler.
- **Historique versionné.** Un audit à chaque commit, avec une traçabilité complète.

Concrètement, la documentation suit les évolutions du code. On la consulte sur le Web, sur papier ou sur une liseuse. L’historique conserve chaque audit et ses évolutions, et toutes les équipes peuvent reproduire la démarche.

*👉 Septième leçon.* La standardisation facilite l’adoption par les équipes.

## 💡 Bilan sur une base de code conséquente

### Ce qui marche vraiment

- Une méthode itérative avec des garde-fous techniques
- La validation croisée par plusieurs agents
- La documentation interactive (site statique > Google Doc > PowerPoint)
- L’export automatique en PDF et Markdown
- **Un plan de migration prêt à l’emploi.** Dès que le budget est validé, les équipes ont leur feuille de route détaillée.
- **Des coûts divisés par cinq à dix.** Grâce aux CSV, aux schémas d’architecture et aux diagrammes Mermaid, l’agent consulte directement les documents produits et évite de relire tout le code.

### Les limites que j’ai rencontrées

Sans maîtrise technique de l’écosystème audité, les hallucinations sont difficiles à repérer. Et pas de miracle, l’agent ne connaît pas votre contexte métier. La suite logique serait de le connecter à **Confluence**, **Notion** ou un outil similaire via un serveur MCP.

À court terme, je vois ces rapports devenir des outils de pilotage de la migration. On connaît tous le PowerPoint de soutenance d’une ESN qui finit par prendre la poussière. Ici, les équipes disposent d’une feuille de route interactive à consulter chaque jour.

### Le parcours en image

![Diagramme Mermaid du déroulement de l’audit](/images/posts/2025-09-08-exit-vibe-coding--enter-vibe-reviewing/mermaid-workflow.webp)

### Le parcours en chiffres

- **Au départ**, deux dépôts de code et des consignes initiales.
- **À l’arrivée**, 417 ko de documentation interactive VitePress.
- **Au bilan**, une semaine au lieu de trois et 50 % de couverture technique en plus.

---

## 👨‍🍳 Recette du « vibe pudding » avec une pincée de réalité

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2025-09-08-exit-vibe-coding--enter-vibe-reviewing/ratatouille-vibe.webp"
      alt="Illustration de la recette du vibe pudding"
      class="img-responsive img-rounded"
    />
    <figcaption class="img-caption">
      La recette du vibe pudding
    </figcaption>
  </figure>
</div>

### Les ingrédients indispensables

- ✅ La maîtrise technique de l’écosystème audité, pour bien guider l’agent
- ✅ La connaissance du métier de l’application
- ✅ L’expérience des audits manuels, pour comparer et valider
- ✅ Un fichier de consignes initiales standardisé et indépendant de l’agent
- ✅ Un projet qui compile et tourne en local, pour éviter d’auditer du code mort
- ✅ « Et une pincée de patience »… avec quelques itérations

### Les outils que je recommande

- **Agents.** Prenez celui qui vous convient, dans l’IDE, en extension ou en ligne de commande. J’évite de citer des noms, ça change tous les mois, aussi vite que l’engouement pour le métavers. Pour la validation croisée, changez d’agent ou au moins de LLM.
- **Documentation.** Un générateur de sites statiques pour l’interactivité ou du Markdown pour faire simple. Choisissez un format lisible par les humains et les agents.
- **Validation.** Dans l’idéal, fournissez la liste des outils d’analyse que l’agent devra installer sur le projet. Ajoutez les exports CSV et les schémas d’architecture Mermaid. En prime, l’agent reprend là où il s’était arrêté et évite de gaspiller des tokens en relisant tout le code.
- **Organisation.** Un monorepo avec le code audité et la documentation.

### Quelques conseils pratiques

- Commencez petit, avec un projet, un agent et une validation manuelle systématique.
- Ajustez votre recette en retravaillant les consignes après chaque audit.
- Documentez vos ratés en cuisine. Les hallucinations vous apprendront autant que les réussites.

## 🛠️ Après l’audit, la feuille de route de migration

La vraie valeur du rapport se mesure dans les six à douze mois qui suivent. C’est votre outil de travail pour toute cette période.

Dès que le budget est validé, les équipes peuvent s’en servir au quotidien.

- **📋 Backlog prêt.** Chaque recommandation devient un ticket estimé et priorisé.
- **🎯 Jalons définis.** Chaque étape de migration est documentée avec ses critères de validation.
- **📊 Suivi de l’avancement.** Les équipes cochent les sections terminées et la barre de progression se remplit.
- **🔍 Détails accessibles.** Un doute sur l’implémentation ? Le développeur accède directement à l’analyse technique complète.
- **📈 Rapports automatiques.** Le management suit l’avancement en temps réel.

Le bonus inattendu ? Quand un nouveau développeur arrive dans l’équipe, il lit le rapport d’audit pour comprendre les choix techniques. Votre documentation devient son parcours d’intégration.

Quand les agents ont commencé à écrire davantage de code eux-mêmes, j’ai repris la question sous un autre angle. [Comment leur donner un retour fiable sur leur travail ?](/blog/2026-10-12-deterministic-engineering/fr/)
