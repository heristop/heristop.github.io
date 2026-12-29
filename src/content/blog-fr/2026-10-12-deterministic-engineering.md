---
title: "Ingénierie déterministe, ou comment contraindre le code pour libérer les agents"
metaTitle: "Ingénierie déterministe et autonomie des agents IA"
description: "Quand les agents IA génèrent le code, comment rendre les résultats prévisibles ? Retour sur les contraintes et les tests mis en place chez Carrefour."
conclusion: "Plus on veut laisser de liberté aux agents, plus il faut maîtriser le système dans lequel ils évoluent, en veillant à distinguer un cadre commun d’une méthode unique imposée à tous."
updatedDate: "2026-12-28"
---

L’an dernier, avec le [**Vibe Reviewing**](/blog/2025-09-08-exit-vibe-coding--enter-vibe-reviewing/fr/), je m’intéressais surtout à une autre facette de l’IA dans le développement logiciel. Elle permettait d’auditer le code existant, de débusquer la dette technique et de faire ressortir les incohérences et les risques.

Un an plus tard, notre façon d’utiliser les agents a évolué.

On commence à leur déléguer des tâches entières. Ils savent explorer une base de code, modifier plusieurs fichiers, lancer des tests, se rendre compte qu’ils se sont trompés et recommencer.

Après l’audit de notre code, on a voulu les mettre à contribution pour le moderniser. Ces expériences m’ont amené à un constat.

> **Plus la production de code devient probabiliste, plus l’environnement qui l’entoure doit être déterministe.**

C’est ce que j’appelle le **Deterministic Engineering**, ou ingénierie déterministe.

L’autonomie d’un agent dépend autant de la qualité du modèle que de celle du système d’ingénierie qui l’entoure. Ce système doit lui laisser le moins de choses possible à deviner.

L’idée rejoint le **Harness Engineering**, mais ce que j’observe dépasse l’outillage mis à la disposition de l’agent.

Chez Carrefour, nos expériences portent sur le code, les boucles de rétroaction et l’organisation des équipes. Que faut-il changer pour déléguer davantage aux agents ?

## Façonner l’environnement des agents

Un grand modèle de langage peut donner des réponses différentes à une même demande. On peut limiter cette variabilité par les règles du projet, son architecture et les contrôles qui déterminent si le résultat est acceptable.

Un agent peut proposer dix implémentations plausibles d’une même fonctionnalité.

Si neuf d’entre elles sont immédiatement rejetées, ce n’est plus un gros problème.

Le système absorbe alors une partie du non-déterminisme du modèle.

> **Réduire suffisamment l’éventail des solutions acceptables pour qu’à partir d’une même intention, les uns et les autres, humains ou agents, aboutissent à des solutions globalement similaires.**

Les implémentations peuvent varier. Elles doivent respecter les mêmes conventions et satisfaire aux mêmes critères d’acceptation.

<div class="img-container">
  <figure class="img-figure">
    <img src="/images/posts/2026-10-12-deterministic-engineering/1-deterministic.webp" alt="Quatre robots suivent des chemins balisés par les conventions, les tests, les règles et l’architecture vers un but commun, la création de valeur." class="img-large img-rounded" loading="lazy" />
    <figcaption class="img-caption">Une direction commune. Un chemin déterministe.</figcaption>
  </figure>
</div>

### Un exemple simple

Demandez à deux agents différents d’ajouter le même appel à une API.

Dans un projet permissif, l’un créera peut-être son propre client HTTP tandis que l’autre réutilisera une abstraction existante.

Le premier renverra `null` en cas d’erreur et ajoutera un mécanisme de nouvelle tentative. Le second lèvera une exception sans réessayer.

Les deux solutions peuvent fonctionner tout en introduisant chacune une nouvelle variante dans le système.

Dans un environnement plus déterministe, le client HTTP existe déjà, la gestion des erreurs est définie, les dépendances autorisées sont encadrées et les tests décrivent le comportement attendu.

Les implémentations peuvent encore différer, mais elles s’appuient sur la même architecture. **C’est cette convergence qui m’intéresse.**

## Du Harness Engineering au Deterministic Engineering

Le **Harness Engineering** donne à l’agent les moyens de travailler. Contexte, outils, tests, vérifications de bout en bout, observabilité et boucles de rétroaction lui permettent d’explorer le code, de le modifier et d’évaluer le résultat.

Même bien équipé, un agent peut se perdre dans le système qu’il doit modifier.

Plusieurs générations d’architecture cohabitent, les erreurs sont gérées de différentes façons et les conventions changent d’un dossier à l’autre. Une même application web utilise plusieurs design systems. Certaines règles métier se transmettent encore oralement.

L’outillage lui permet d’explorer tous ces chemins. Il lui reste à deviner lesquels emprunter.

<div class="img-container">
  <figure class="img-figure">
    <img src="/images/posts/2026-10-12-deterministic-engineering/2-deterministic.webp" alt="Dans une forêt, un robot étudie une carte devant des panneaux contradictoires indiquant les nouvelles pratiques, le code historique, le code obsolète et les exceptions héritées du passé." class="img-large img-rounded" loading="lazy" />
    <figcaption class="img-caption">Un agent perdu dans le code historique.</figcaption>
  </figure>
</div>

C’est là que je situe le **Deterministic Engineering**. Pour réduire l’ambiguïté au sein même du système, on définit les abstractions à réutiliser, les dépendances autorisées et les conventions à suivre. Puis on rend ces règles vérifiables automatiquement.

**Le Harness Engineering donne à l’agent les moyens d’agir. Le Deterministic Engineering réduit le nombre de fausses pistes qu’il peut emprunter.**

Un développeur expérimenté connaît les vieux dossiers, les pratiques abandonnées et les exceptions mal documentées.

L’agent, lui, doit faire de l’archéologie.

Et chaque option superflue augmente ses chances de se tromper.

**La qualité du code influe directement sur les performances de vos agents.**

## Un agent autonome doit savoir quand il se trompe

Au-delà des prompts et des skills, il faut donner à l’agent les moyens de vérifier son travail. Comment peut-il savoir qu’il a terminé et que le résultat est correct ?

Il doit pouvoir répéter cette boucle.

<div class="mermaid-wide">

```mermaid
flowchart LR
    accTitle: La boucle de rétroaction de l’agent
    accDescr: L’intention mène à la génération puis à la vérification. Si les contrôles échouent, l’agent corrige et vérifie à nouveau. S’ils réussissent, le résultat est accepté.

    I("Intention") --> G("Génération")
    G --> V{"Contrôles réussis ?"}
    V -->|"Non"| C("Correction")
    C -->|"Revérifier"| V
    V -->|"Oui"| A("Résultat accepté")

    classDef intent fill:#faf3e8,stroke:#c4a294,color:#4a1f2c;
    classDef check fill:#f7dde3,stroke:#9c4f63,color:#4a1f2c,font-weight:600;
    classDef correction fill:#f7e6c8,stroke:#a8722a,color:#4a2c12;
    classDef accepted fill:#edf1e5,stroke:#738463,color:#34442c,font-weight:600;
    class I intent;
    class V check;
    class C correction;
    class A accepted;
```

</div>

Les tests, le typage, la CI et les contrôles d’architecture doivent signaler les erreurs rapidement, sous une forme que l’agent peut comprendre pour les corriger.

Plus l’agent peut vérifier son propre travail sans attendre une intervention humaine, plus cette boucle peut tourner toute seule.

<div class="img-container">
  <figure class="img-figure">
    <img src="/images/posts/2026-10-12-deterministic-engineering/3-deterministic.webp" alt="Trois robots illustrent les étapes d’une boucle reliées par des flèches. L’un génère du code sur ordinateur, le deuxième coche une liste de vérifications et le troisième corrige avec une clé." class="img-large img-rounded" loading="lazy" />
    <figcaption class="img-caption">La boucle de rétroaction.</figcaption>
  </figure>
</div>

## Les agents changent le coût de la qualité

Refactoriser, harmoniser, découper le code en modules plus petits, ajouter des tests et maintenir une structure cohérente demandent du temps. À l’approche d’une échéance, on repousse souvent ces tâches.

> « On verra ça plus tard. »

En pratique, elles s’empilent dans le backlog.

Les agents réduisent l’effort nécessaire à certaines de ces modifications. On peut donc relever le niveau d’exigence qu’on peinait à tenir faute de temps.

Encore faut-il que ces exigences servent un objectif de qualité. Ajouter des contraintes pour obliger les équipes à utiliser l’IA rendrait surtout leur travail plus pénible.

Sur une base de code ancienne, le *chabudai gaeshi*, qui consiste à renverser la table pour repartir de zéro, reste un dernier recours. Il arrive pourtant que la dette technique enlise tellement un projet qu’une refonte en profondeur devienne nécessaire. Ça nous est arrivé. Dans ce cas, le code historique reste notre base de connaissances.

Les progrès des modèles de pointe peuvent aujourd’hui réduire le coût d’une telle refonte. Il reste à déterminer ce qui peut encore évoluer par petites touches et ce qui mérite d’être reconstruit.

<div class="img-container">
  <figure class="img-figure">
    <img src="/images/posts/2026-10-12-deterministic-engineering/4-deterministic.webp" alt="Un développeur renverse une table malgré un collègue qui tente de le retenir. Des feuilles marquées « Legacy », « Debt », « Exceptions » et « Old design » s’envolent sous le regard d’un chat." class="img-large img-rounded" loading="lazy" />
    <figcaption class="img-caption">Chabudai gaeshi.</figcaption>
  </figure>
</div>

Par défaut, on avance progressivement. On empêche d’abord les nouvelles régressions, puis on relève peu à peu le niveau attendu.

Chaque amélioration devient le nouveau minimum acceptable. Quand une refonte s’impose, ces règles et ces contrôles doivent s’appliquer dès le départ.

Dans les deux cas, on cherche à réduire la dette tout en évitant de la réintroduire.

## Accompagner l’évolution des rôles et des équipes

Déléguer davantage aux agents amène toute l’équipe à repenser sa façon de définir les besoins, de concevoir les solutions, de vérifier les résultats et de répartir les responsabilités. Développeurs, tech leads, responsables produit, designers et équipe qualité sont tous concernés.

Quand les agents produisent du code rapidement, nous autres ingénieurs consacrons une plus grande part de notre travail à cadrer le problème, à vérifier l’architecture et à repérer les abstractions douteuses.

Avec l’**Agentic Development**, notre travail s’étend au système qui produit le code. Il nous revient aussi d’en concevoir les règles, les contrôles et les mécanismes de validation.

L’humain intervient tout au long du travail, selon la tâche et les risques associés.

Un changement d’architecture ou une règle métier ambiguë justifient souvent de discuter du plan avant de commencer. On clarifie le besoin, on examine les options et on pèse les compromis. Découvrir au moment de la revue qu’on est en désaccord sur l’approche oblige à refaire un travail déjà terminé et gaspille des tokens.

Pour une tâche bien définie, l’agent peut travailler de façon plus autonome avec des contrôles adaptés.

La revue finale permet d’ajuster le résultat, de vérifier qu’il répond au besoin sans introduire de régression et de trancher les derniers arbitrages. Elle peut ouvrir une discussion. Y concentrer toute la réflexion serait dommage.

Si l’humain n’intervient que pour cliquer sur « Approve » après 800 lignes générées, la revue de code commence à ressembler à un CAPTCHA pour développeurs. À force de cliquer pour débloquer la suite, on finit par se demander si un pigeon bien dressé ne ferait pas aussi bien.

<div class="img-container">
  <figure class="img-figure">
    <img src="/images/posts/2026-10-12-deterministic-engineering/5-deterministic.webp" alt="Un développeur devant son écran, à côté d’une pile de pull requests. Un pigeon attend près du bouton Approve, illustrant les limites d’une validation mécanique." class="img-large img-rounded" loading="lazy" />
    <figcaption class="img-caption">Le discernement humain.</figcaption>
  </figure>
</div>

Une équipe déjà à l’aise avec les agents et une équipe sceptique ont des besoins d’accompagnement différents, en temps, en formation et en expérimentation. Sans adhésion, les outils risquent de rester peu utilisés malgré le travail sur l’architecture.

## Il n’existe pas de méthode universelle pour passer aux agents

On voit fleurir des « journées types du développeur à l’ère des agents », des processus cibles et des plateformes censées expliquer comment les équipes doivent désormais travailler.

Le développeur prend un besoin, délègue à un agent, supervise, relit et fusionne.

Quelques flèches, deux boucles et tout le monde est transformé avant le déjeuner.

Ces parcours supposent souvent que les équipes rencontrent les mêmes difficultés.

Une équipe perd du temps parce que les besoins sont mal compris. Une autre parce qu’une revue prend deux jours. Une troisième parce que ses tests sont trop lents.

Ailleurs, le problème vient de la CI, de la dette technique, du processus de mise en production ou simplement du degré de familiarité de l’équipe avec ces outils.

Imposer le même parcours à tous revient à optimiser un problème que certaines équipes n’ont même pas.

Pour choisir une façon de travailler, je partirais du problème réel de l’équipe.

> **« Où est le goulet d’étranglement de cette équipe, sur ce projet, aujourd’hui ? »**

Selon la réponse, il faudra peut-être un agent de développement, de l’aide pour les revues ou l’analyse d’incidents, une meilleure documentation, la génération et l’automatisation des tests ou un travail sur la formulation du besoin.

Une plateforme d’agents devient utile quand chaque équipe peut en combiner les fonctions selon ses besoins. On partage des invariants comme les interfaces, les règles et les critères d’acceptation. Les façons de travailler restent adaptées au contexte de chaque équipe.

## Ce que permet une plateforme et ce qu’il reste à faire

Une plateforme commune facilite l’accès aux skills, agents, prompts, workflows, serveurs MCP et que sais-je encore. Les équipes doivent toujours décider comment faire évoluer l’architecture, traiter la dette technique et répartir les responsabilités.

Certains blocages dépassent le périmètre d’une équipe.

Si la plateforme de CI peine déjà à absorber la charge, ajouter des agents qui soumettent du code risque simplement d’allonger la file d’attente. Si chaque modification dépend de plusieurs équipes ou d’une validation centralisée, il faut aussi revoir cette coordination. Une plateforme commune devrait fournir les moyens qui manquent et permettre aux équipes d’avancer sans reporter la surcharge sur l’étape suivante.

Et parfois, **le legacy, c’est nous**.

Les erreurs des agents mettent au jour des ambiguïtés que les développeurs avaient appris à contourner.

La « transformation clé en main » vendue sous forme de dépôt à cloner laisse toutes les décisions difficiles à l’équipe projet. Vos problèmes sont toujours là. Ils ont désormais cinquante outils pour leur tenir compagnie.

## Mesurer les progrès de l’équipe

Le pourcentage de code généré par IA indique la part que nous déléguons. Il dit peu de chose de la qualité du résultat et peut augmenter en même temps que la dette technique.

Un agent peut générer 100 % d’une mauvaise base de code.

Félicitations, vous avez automatisé le problème.

Même chose pour le nombre de skills, d’agents, d’étapes « agentifiées » ou les scores de préparation à l’IA.

Bientôt, chaque projet décrochera un **A** en « maturité IA » avec vingt skills, trois agents, un workflow, un MCP en dessert… et qui sait quoi d’autre. Savoir si l’équipe comprend ce qui se passe ne fait pas partie du barème.

J’ai exploré ce piège dans [Quand la mesure finit par casser l’assistant de programmation](/blog/2026-06-03-when-measuring-a-code-assistant-breaks-it/fr/). Quand la consommation de tokens devient un objectif de productivité, on incite les équipes à gonfler leur consommation sans forcément améliorer le code. Les scores de transformation par les agents présentent le même risque.

> **Quel blocage avons-nous réduit et avec quel effet mesurable ?**

Durée du cycle, délai de revue, reprises par un humain, autonomie sur un type de tâche précis, incidents en production… Le choix des indicateurs dépend du problème à résoudre.

> **Cette équipe apporte-t-elle plus de valeur au métier, plus vite et de manière plus fiable qu’avant ?**

Si la réponse est non, vos agents peuvent bien discuter entre eux et même faire des commits pendant votre sommeil. Au réveil, la facture de tokens sera le seul résultat mesurable.

## Ce que je retiens de nos expériences

Quatre pistes concrètes se dégagent.

- **Réduire les choix implicites** en précisant les abstractions à réutiliser, les conventions à respecter et les dépendances autorisées.
- **Rendre les règles vérifiables** en donnant aux agents des tests, du typage et des contrôles automatisés pour détecter et corriger leurs erreurs.
- **Relever progressivement le niveau minimum acceptable** en empêchant les nouvelles régressions avant de mettre le code historique à niveau.
- **Lever les blocages communs aux équipes** en adaptant les outils, les plateformes et l’organisation lorsque plusieurs équipes butent sur les mêmes limites.

La mise en pratique de ces principes dépend des difficultés de chaque équipe et des blocages à traiter à l’échelle de l’organisation.
