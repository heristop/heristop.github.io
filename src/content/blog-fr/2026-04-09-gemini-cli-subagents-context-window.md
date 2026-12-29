---
title: "Comment les sous-agents préservent votre fenêtre de contexte"
metaTitle: "Gemini CLI et ses sous-agents ménagent votre contexte"
description: "Les sous-agents de Gemini CLI ont chacun leur fenêtre de contexte. Voici comment ils allègent la session principale sur les gros projets."
conclusion: "Chaque sous-agent travaille dans son propre contexte. Le gros du travail se fait ailleurs et seul le résumé revient. On peut choisir un modèle et une température par agent selon qu’il s’agit de création ou d’analyse systématique. Si vous atteignez régulièrement la limite de contexte sur de gros projets, c’est par là que je commencerais."
updatedDate: "2026-12-28"
---

**Salut les magiciens de l’IA** 👋

Vous connaissez ce moment, vers le quinzième échange avec un agent, où votre assistant en ligne de commande se met à donner des réponses étrangement vagues ? Il « oublie » un fichier lu dix minutes plus tôt, relance un grep déjà fait, vous pose une question dont il devrait connaître la réponse. La fenêtre de contexte s’encombre de sorties d’outils, de raisonnements intermédiaires et de bouts de fichiers à moitié utiles. Chaque nouvelle décision se prend dans un fouillis un peu plus grand.

Les **sous-agents** de Gemini CLI sont la solution la plus élégante que j’aie vue à ce problème. Depuis la [v0.37.0](https://geminicli.com/docs/changelogs/latest/) du 8 avril 2026, ils ont quitté le stade expérimental. La fonctionnalité est pleinement prise en charge et prête pour la production. Ça méritait bien un billet.

## Le principe

Du point de vue de l’agent principal, un sous-agent est un outil comme un autre. On lui confie une tâche, il part travailler et revient avec un rapport. Sa particularité, c’est que *tout* ce qui se passe chez lui reste dans une conversation entièrement séparée. Chaque lecture de fichier, chaque grep, chaque réflexion intermédiaire, chaque appel d’outil. L’agent principal n’en voit rien.

Un sous-agent peut donc engloutir 50 000 tokens à explorer votre code. L’agent principal ne verra que les 2 000 tokens du résumé. Les 48 000 autres n’entreront jamais dans son contexte.

La documentation officielle parle de « fenêtre de contexte indépendante ». C’est exactement ça. Le système fonctionne particulièrement bien quand l’agent principal joue le chef d’orchestre. Il traite son contexte comme sa ressource la plus précieuse et délègue aux spécialistes tout ce qui en consomme beaucoup.

<div class="img-container">
  <img src="/images/posts/2026-04-09-gemini-cli-subagents/gemini_cli_subagents_context_saving.svg" alt="Schéma montrant comment les sous-agents isolent leur contexte de celui de l’agent principal" class="img-responsive" />
</div>

## Pourquoi agrandir la fenêtre ne suffit pas

Les modèles Gemini disposent déjà d’une fenêtre d’un million de tokens. On pourrait légitimement se demander à quoi bon s’embêter. Autant tout y mettre.

Encore faut-il que le modèle retrouve l’information utile. Même avec un million de tokens, les agents ont de plus en plus de mal à se rappeler les éléments éloignés à mesure que le contexte grandit. On sait notamment qu’ils prêtent moins fidèlement attention à ce qui se trouve enfoui au milieu d’un long historique. Même si tout *rentre*, rien ne garantit que l’agent saura *s’en servir* au quarantième échange.

Les sous-agents contournent le problème en gardant l’historique principal court et ciblé. L’enquête a bien eu lieu, mais seule la conclusion reste en mémoire.

## À quoi ressemble un sous-agent ?

On le définit dans un fichier Markdown, sous `.gemini/agents/` pour le partager avec l’équipe sur un projet ou sous `~/.gemini/agents/` pour son usage personnel. C’est dans l’en-tête que ça devient intéressant.

```markdown
---
name: security-auditor
description: Finds security vulnerabilities in code.
kind: local
tools:
  - read_file
  - grep_search
model: gemini-2.5-pro
temperature: 0.2
max_turns: 10
---

You are a ruthless security auditor. Your job is to analyze code
for potential vulnerabilities. Focus on SQL injection, XSS, auth
bypasses, and insecure deserialization. When you find an issue,
explain it clearly and suggest a fix. Do not fix the code yourself.
```

Le corps du fichier devient le prompt système du sous-agent. La liste `tools` impose une limite stricte. Cet auditeur peut uniquement lire et faire des recherches avec grep. Il lui est impossible de modifier le moindre fichier. Si on omet la liste, le sous-agent hérite de tous les outils de la session parente. Outre l’intérêt pour la sécurité, limiter les options aide le modèle à rester concentré.

### Une astuce sous-estimée, choisir le modèle de chaque agent

Regardez les champs `model` et `temperature`. Chaque sous-agent peut utiliser un modèle et une température différents de ceux de la session principale. D’après la doc, `model` vaut par défaut `inherit` (le modèle de l’agent principal). La valeur par défaut de `temperature` est `1` et les valeurs acceptées vont de `0.0` à `2.0`.

On exploite vraiment trop peu cette possibilité. Voici quelques réglages qui marchent bien.

- **Les agents d’analyse et d’investigation** (comme `codebase-investigator` ou l’auditeur ci-dessus) gagnent à fonctionner à basse température, autour de `0.2`. Pour les recherches, on privilégie la régularité et la reproductibilité.
- **Les agents de rédaction et de conception** (docs-writer, API-designer, refactor-planner) peuvent travailler entre `0.8` et `1.0`. Un peu de variation leur est utile.
- **Un modèle économique pour les tâches répétitives, un modèle puissant pour la réflexion.** Affectez un modèle rapide et moins cher à l’investigation et réservez `gemini-2.5-pro` à l’agent qui écrit le code. L’agent principal coordonne les deux. Vous économisez des tokens *et* de l’argent tout en gardant la qualité là où elle compte.

On dispose aussi de `max_turns` (30 par défaut) et de `timeout_mins` (10 par défaut) pour limiter les échanges et la durée. Deux réglages à surveiller si un agent a tendance à tourner en rond.

## Un exemple concret

Imaginons que vous demandiez à l’agent principal *« Comment fonctionne notre authentification ? Y a-t-il des problèmes de sécurité ? »*

Sans sous-agent, il s’occupe de tout. Il lance grep sur vingt fichiers, lit les résultats, suit les imports d’un module à l’autre, examine les risques et rédige le rapport. Quand il commence à réfléchir au problème, son contexte est déjà à moitié rempli de contenu brut qu’il a traité une première fois. Quand il passe à la rédaction, il commence à oublier des choses.

Avec des sous-agents, il délègue. `codebase-investigator` reconstitue le parcours d’authentification dans son propre contexte. Il lit les fichiers, suit les dépendances et renvoie un résumé du genre *« Authentification par JWT, validation dans middleware/auth.ts, trois fichiers pertinents, aucune cryptographie maison. »* L’agent principal transmet ces trois fichiers à `security-auditor`, qui les examine à une température de 0,2 et renvoie ses observations. L’agent principal dispose alors de deux rapports clairs sur lesquels réfléchir et d’un contexte encore presque vide. Il peut continuer longtemps avant de manquer de place.

## Quelques précautions

Les sous-agents peuvent fonctionner en mode YOLO et exécuter des outils sans demander confirmation. Mal configuré, un agent disposant de `write_file` et `run_shell_command` peut faire de vrais dégâts avant qu’on s’en aperçoive. Choisissez donc soigneusement la liste `tools`. Pour les agents d’investigation, la lecture seule est un bon réglage par défaut.

Attention aussi aux sous-agents qui écrivent en parallèle dans les mêmes fichiers. La lecture se parallélise très bien. Les modifications concurrentes peuvent entraîner des conflits d’accès.

Enfin, inutile de lancer un sous-agent pour la moindre broutille. L’aller-retour a un coût réel. Pour une question réglée en deux échanges, restez dans le contexte principal. Les sous-agents sont rentables quand la tâche est lourde *et* indépendante, autrement dit quand l’agent principal dépenserait beaucoup de tokens à conserver des états intermédiaires dont il n’aura plus besoin.

## Sources

- [Gemini CLI — Sous-agents (documentation officielle)](https://github.com/google-gemini/gemini-cli/blob/main/docs/core/subagents.md)
- [DeepWiki — Skills et sous-agents](https://deepwiki.com/google-gemini/gemini-cli/3.11-agent-skills-and-sub-agents)
- [Morph LLM — Les sous-agents de Gemini CLI (2026)](https://www.morphllm.com/gemini-cli-subagents)
- [Prashanth Subrahmanyam — Gemini CLI avancé, partie 3, les agents dynamiques isolés](https://medium.com/google-cloud/advanced-gemini-cli-part-3-isolated-agents-b9dbab70eeff)
