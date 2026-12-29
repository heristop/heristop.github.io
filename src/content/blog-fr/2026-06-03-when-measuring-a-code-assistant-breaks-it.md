---
title: "Quand la mesure finit par casser l’assistant de programmation"
metaTitle: "Assistants IA, facturation au token et loi de Goodhart"
description: "Que se passe-t-il quand le nombre de tokens sert à la fois à facturer un assistant IA et à mesurer la productivité ? La loi de Goodhart à l’œuvre en 2026."
conclusion: "Qu’il serve à payer la facture ou à décrocher un badge, le token reste un doigt pointé vers la lune. Le véritable objectif n’a pas bougé. Du code qui fonctionne. Le reste, c’est de la comptabilité déguisée en vertu."
updatedDate: "2026-12-28"
---

## Une vieille loi sur un nouveau terrain de jeu

Il existe une petite loi, énoncée par l’économiste Charles Goodhart en 1975 et rendue mémorable par l’anthropologue Marilyn Strathern en 1997, qui tient en une phrase. **Quand une mesure devient un objectif, elle cesse d’être une bonne mesure.** On choisit un indicateur parce qu’il reflète fidèlement quelque chose qui nous tient à cœur. Puis on se met à poursuivre l’indicateur pour lui-même. Et, en douce, **il commence à mentir**.

Un demi-siècle plus tard, l’industrie des assistants de programmation par IA a décidé de rejouer la démonstration grandeur nature. Comme elle ne fait jamais les choses à moitié, elle nous offre deux terrains d’observation d’un coup. **D’abord la facturation de ces outils, puis la notation des gens qui s’en servent.** Deux occasions de se prendre le même râteau. C’est presque pédagogique.

## Au fait, qu’est-ce qu’on vend ?

Quand vous demandez quelque chose à un assistant comme Cursor ou Copilot, il échange en coulisses du texte avec un grand modèle de langage. On compte ce texte en *tokens*, des fragments de mots, à l’entrée comme à la sortie. **C’est la véritable unité de coût**, celle que facture le fournisseur du modèle.

Le problème, c’est qu’un token ne parle à personne. Aucun développeur n’a envie de regarder tourner un compteur pendant qu’il réfléchit. Les éditeurs ont donc longtemps préféré une unité plus douce, plus rassurante, la *requête*. Une demande, une requête. **« 500 requêtes par mois », ça tient dans une grille tarifaire et ça ne fait peur à personne.**

Le décor est planté. **Le token, c’est ce qu’on consomme réellement. La requête, c’est l’approximation qu’on met sous les yeux du client.** Un indicateur de substitution bien pratique. Exactement le genre d’arrangement dont raffole la loi de Goodhart.

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/ibrahim-rifath-OApHds2yEGQ-unsplash.webp"
      alt="Piles de pièces en or sur fond blanc"
      class="img-three-quarter img-rounded"
      style="width: 58%;"
    />
    <figcaption class="img-caption">
      Le token est la pièce qui change de main. La requête est l’étiquette qu’on a collée sur le rayon.<br /><em>Photo d’Ibrahim Rifath / Unsplash.</em>
    </figcaption>
  </figure>
</div>

## Premier front, la requête qui ne voulait plus rien dire

Le cas Cursor est devenu un classique du genre. Au départ, l’abonnement Pro promettait un certain nombre de « requêtes rapides » par mois, à un prix fixe et lisible. Une requête valait une requête. Charmant.

Sauf que **toutes les requêtes ne se valent pas**, loin de là. Compléter une ligne et refactoriser un dépôt entier comptent chacun pour « une requête » sur la facture, alors que **la seconde opération peut consommer des centaines de fois plus de tokens que la première**. Tant que les usages restaient sages, l’approximation tenait. Puis sont arrivés les modèles « agents », qui lisent des projets entiers et modifient des dizaines de fichiers. L’écart a donné le vertige.

En juin 2025, **Cursor est donc passé du décompte des requêtes à la facturation de la consommation réelle**. Économiquement, la décision se défendait. Un prix fixe par requête ne pouvait plus couvrir de telles variations de coût. **C’est la mise en œuvre qui a coincé.** Les utilisateurs à qui on avait vendu un « usage illimité avec limitation de débit » ont découvert dans les petites lignes que **« illimité » désignait une enveloppe de crédits très finie**. Des dépassements imprévus sont arrivés sur les factures. Le 4 juillet 2025, l’entreprise a fini par présenter des excuses publiques et rembourser une partie des frais. Le mot « illimité », lui, a continué à la hanter un bon moment.

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/michael-walter-iJMitgqRaZ8-unsplash.webp"
      alt="Long ticket de caisse sur fond blanc"
      class="img-three-quarter img-rounded"
      style="width: 32%;"
    />
    <figcaption class="img-caption">
      Finalement, il y avait un total en bas de l’« illimité ».<br /><em>Photo de Michael Walter / Unsplash.</em>
    </figcaption>
  </figure>
</div>

Au-delà du procès en mauvaise conduite de Cursor, la leçon à retenir est que **l’indicateur a lâché**. La requête avait cessé de représenter le coût réel. Tout l’édifice construit dessus s’est fissuré le jour où quelqu’un a appuyé un peu trop fort.

## Pourquoi les dés étaient pipés dès le départ

Si l’indicateur a cédé, c’est à cause de la non-linéarité, cette même propriété qui rend les systèmes complexes si imprévisibles.

Dans un monde linéaire, deux requêtes coûteraient exactement deux fois plus cher qu’une. On pourrait facturer à la requête et dormir tranquille. Ici, **un même geste peut consommer dix ou cent fois plus de tokens qu’un autre** selon la taille du contexte transmis, le nombre d’allers-retours entre l’IA et ses outils et le modèle choisi. Un seul prompt peut embarquer des centaines de milliers de tokens de contexte et en faire ressortir des dizaines de milliers.

Conséquence directe, **on ne peut pas savoir combien coûtera « une requête » avant de l’avoir faite.** La relation entre ce que l’utilisateur perçoit comme un geste et ce que ce geste coûte réellement dessine une courbe capricieuse. **Tout modèle tarifaire qui suppose une droite finira par exploser à la figure de quelqu’un. Reste à savoir qui.**

Pour un exemple concret de session principale allégée, voyez [comment les sous-agents de Gemini CLI isolent leurs fenêtres de contexte](/blog/2026-04-09-gemini-cli-subagents-context-window/fr/). La nuance compte ici. Réduire le contexte principal n’empêche pas le travail délégué de consommer des tokens.

## Deuxième front, le token comme médaille

On pourrait croire que l’histoire s’arrête là. Elle commence à peine. Entre-temps, quelqu’un a eu une idée lumineuse. **Et si on mesurait la productivité des ingénieurs au nombre de tokens qu’ils consomment ?**

<div style="display: flex; gap: 1.5rem; align-items: flex-start;">
  <figure class="img-figure" style="flex: 1; min-width: 0;">
    <img
      src="/images/posts/diana-polekhina-Xg-ut7qtJiM-unsplash.webp"
      alt="Un mètre ruban enroulé comme un serpent sur fond jaune"
      class="img-rounded"
      style="width: 100%;"
    />
    <figcaption class="img-caption">
      La mesure, déjà enroulée comme la bête qu’elle s’apprête à devenir.<br /><em>Photo de Diana Polekhina / Unsplash.</em>
    </figcaption>
  </figure>
  <figure class="img-figure" style="flex: 1; min-width: 0;">
    <img
      src="/images/posts/praveen-kumar-GrV6d0Vibg-unsplash.webp"
      alt="Un cobra indien dressé dans l’herbe, capuchon déployé"
      class="img-rounded"
      style="width: 100%;"
    />
    <figcaption class="img-caption">
      Récompensez l’indicateur et il vous mord en retour.<br /><em>Photo de Praveen Kumar / Unsplash.</em>
    </figcaption>
  </figure>
</div>

Une vieille parabole illustre le phénomène. Dans l’Inde coloniale, pour réduire le nombre de cobras à Delhi, l’administration britannique aurait offert une prime pour chaque serpent mort rapporté. Des habitants astucieux se seraient mis à *élever* des cobras pour toucher la prime. Quand l’administration aurait compris et supprimé la récompense, les éleveurs auraient relâché leurs bêtes devenues sans valeur. **La ville se serait retrouvée avec plus de cobras qu’au départ.** L’anecdote est probablement enjolivée, mais elle a donné son nom à l’effet cobra, **ce moment où la récompense censée résoudre un problème se met à l’alimenter**. Récompensez les cobras morts, vous obtenez des élevages de cobras. **Récompensez les tokens consommés et vous connaissez déjà la fin de l’histoire.**

La pratique a même un nom, le *tokenmaxxing*, et s’est répandue en quelques mois. D’après The Information, un salarié de Meta a créé sur l’intranet un classement baptisé **« Claudeonomics »**. Il classait le personnel par nombre de tokens brûlés, avec des badges et des titres honorifiques à gagner. « Model Connoisseur », « Cache Wizard », ce genre de distinctions. Le résultat ne s’est pas fait attendre. Pour grimper au classement, des ingénieurs ont rallongé leurs prompts, lancé plusieurs agents en parallèle et, détail savoureux, **laissé tourner des bots en boucle toute la nuit pour gonfler le compteur sans produire une seule ligne utile**.

Si ça vous rappelle quelque chose, c’est normal. On rejoue à l’identique la vieille **métrique des lignes de code**, celle qui récompensait le développeur le plus bavard aux dépens du plus efficace et que la profession était censée avoir remisée il y a trente ans. La technologie a changé. **Le râteau est toujours là.**

Même pas besoin d’un classement public pour que la pression opère. Un ingénieur interrogé par The Pragmatic Engineer racontait qu’il gonflait sa consommation **simplement pour éviter de se retrouver parmi ceux qui « utilisent trop peu l’IA »**. Tant pis s’il devait poser au modèle des questions dont les réponses figuraient déjà dans la doc. On ne triche pas vraiment. **On s’adapte à ce qui est récompensé.** Exactement ce qu’avait prédit Goodhart.

## Ce que vaut la défense de l’indicateur

Pour être juste, tout le monde ne crie pas au piège. **Jensen Huang a déclaré qu’il s’inquiéterait si un ingénieur payé 500 000 dollars ne consommait pas au moins 250 000 dollars de tokens par an.** L’inquiétude semble ici porter davantage sur l’ingénieur que sur le budget. Reid Hoffman défend une position plus mesurée. **Le suivi des tokens donne une indication utile sur l’adoption réelle de l’IA par les équipes.** Sur ce point précis, ils ont raison. **Un indicateur imparfait qu’on *sait* imparfait peut encore donner une tendance acceptable.** May Habib, directrice générale de Writer, reconnaît ouvertement que son indicateur est manipulable et que tous les tokens ne créent pas de valeur. Elle s’en sert quand même.

**Le dérapage commence quand le signal devient une note.** Tant que la consommation sert à déterminer *si* les gens utilisent l’outil, elle renseigne. **Le jour où elle décide d’une prime ou d’une promotion, elle devient un objectif** et se réduit à du bruit, badge « Cache Wizard » compris.

## En 2026, la note de bas de page fait la une

Pendant qu’on en débattait, la réalité s’est chargée de fournir la chute. Au printemps 2026, deux nouvelles tombées à quelques jours d’intervalle bouclent la boucle avec une indécence presque parfaite.

D’abord Microsoft. Fin 2025, l’entreprise avait invité des milliers d’ingénieurs à utiliser Claude Code. L’outil a pris au point d’éclipser la CLI maison, Copilot CLI, que les développeurs ignoraient avec une remarquable assiduité. Petit hic, **la facturation au token a englouti en quelques mois le budget IA annuel de la division**. Verdict, licences annulées et migration forcée vers Copilot CLI avant le 30 juin 2026, dernier jour de l’exercice fiscal par le plus grand des hasards. La raison officielle invoque « l’unification de la chaîne d’outils ». On appréciera la délicatesse. **Claude a été jugé trop cher à force d’être trop utilisé.** Une façon très 2026 de punir le succès. Le plus beau, c’est qu’on pousse ces ingénieurs vers Copilot pour échapper à la facturation au token au moment où Copilot lui-même y passe, le 1er juin. **On change de file en gardant le même caissier.**

Ensuite Anthropic, le fabricant du modèle lui-même, le dernier qu’on imaginait pris à son propre piège. Sur le papier, les prix baissent. Le tarif d’Opus a chuté des deux tiers en février. Pourtant, **la facture grimpe parce que la consommation explose plus vite que les prix ne baissent**. Encore la non-linéarité. Et l’abonnement se resserre cran par cran. En avril, Claude Code disparaît brièvement de la formule Pro avant de revenir dès le lendemain, juste le temps de tâter le terrain. Puis, le 14 mai, Anthropic annonce que **les usages automatisés sortiront du forfait pour passer sur un compteur séparé, au prix réel**. Le motif avancé est presque touchant de franchise. La demande de tokens augmente plus vite que l’offre ne peut suivre.

Morale provisoire, **le forfait rassurant masquait le coût réel et la facturation à l’usage l’a révélé d’un coup**, du client final jusqu’au fabricant du modèle. La phrase de tout à l’heure, celle qui promettait une explosion à quiconque supposait une droite, a trouvé sa réponse. Sur Microsoft, pour commencer. Et accessoirement sur Anthropic, qui découvre **qu’on peut se couper avec son propre couteau**.

## La leçon, sans le vernis

Les données rejoignent à peu près le bon sens. Une étude portant sur 22 000 développeurs constate que l’IA accélère la production, avec davantage de tâches terminées, mais que **le nombre de bugs par développeur augmente de plus de moitié dans le même temps**. Optimiser la consommation ne garantit rien sur la qualité. On s’en doutait. C’est agréable d’avoir le chiffre.

Quant au remède, il suscite un consensus d’une sagesse suspecte. Le directeur général de HubSpot l’a résumé d’une formule, ***« outcome maxxing >> token maxxing »***. Salesforce pousse aussi un cadre centré sur les résultats livrés au client. En pratique, il s’agit de **croiser plusieurs indicateurs et de laisser une place au jugement humain à côté des chiffres**. Il faut aussi accepter qu’une part d’imprévisibilité soit structurelle. Même un meilleur tableau de bord ne la fera pas disparaître.

Au fond, qu’on facture l’outil ou qu’on note ses utilisateurs, la bascule est la même. **On a transformé « aider un développeur » en chiffre et le chiffre s’est aussitôt mis à vivre sa propre vie.** Qu’il serve à payer la facture ou à décrocher un badge, le token reste un doigt pointé vers la lune. **Le véritable objectif n’a pas bougé. Du code qui fonctionne.** Le reste, c’est de la comptabilité déguisée en vertu.

## Sources 📚

- **Loi de Goodhart** — Charles Goodhart (1975) et Marilyn Strathern (1997), via [Wikipédia](https://en.wikipedia.org/wiki/Goodhart%27s_law?ref=heristop.github.io) et les analyses associées.
- **Cursor** — le passage à la facturation à l’usage en juin 2025 et les [excuses du 4 juillet 2025](https://cursor.com/blog/june-2025-pricing?ref=heristop.github.io), avec les chronologies de [CloudZero](https://www.cloudzero.com/blog/cursor-ai-pricing/?ref=heristop.github.io), [Vantage](https://www.vantage.sh/blog/cursor-pricing-explained?ref=heristop.github.io) et [Flexprice](https://flexprice.io/blog/cursor-pricing-guide?ref=heristop.github.io).
- **GitHub Copilot** — [The GitHub Blog](https://github.blog/news-insights/company-news/github-copilot-is-moving-to-usage-based-billing/?ref=heristop.github.io) sur le passage aux crédits calculés en tokens.
- **Tokenmaxxing** — The Information, repris par [Inc.](https://www.inc.com/ben-sherry/what-is-tokenmaxxing-ai-productivity-hack/91328999?ref=heristop.github.io), ainsi que [The Pragmatic Engineer](https://blog.pragmaticengineer.com/the-pulse-tokenmaxxing-as-a-weird-new-trend/?ref=heristop.github.io), [Built In](https://builtin.com/articles/ai-tokenmaxxing?ref=heristop.github.io) et [LeadDev](https://leaddev.com/ai/tokenmaxxing-and-the-search-for-ai-metrics-that-matter?ref=heristop.github.io). Les chiffres sur les 22 000 développeurs viennent de [Faros AI](https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways?ref=heristop.github.io).
- **Microsoft et Claude Code** — The Verge (Tom Warren), [TechRadar](https://www.techradar.com/pro/microsoft-may-discontinue-claude-code-internally-as-it-looks-to-push-users-towards-github-copilot?ref=heristop.github.io) et [Cybernews](https://cybernews.com/ai-news/microsoft-claude-code-burn-yearly-ai-budget/?ref=heristop.github.io) sur l’annulation des licences et l’échéance du 30 juin 2026.
- **Anthropic** — la baisse du prix d’Opus, le [retrait temporaire de Claude Code de la formule Pro](https://www.xda-developers.com/anthropic-keeps-taking-features-away-from-claude-pro-running-out-of-reasons-to-defend/?ref=heristop.github.io) ([rétabli le lendemain](https://www.xda-developers.com/anthropic-charging-claude-code-pro-users-extra-opus/?ref=heristop.github.io)), puis le [passage des usages programmatiques à un crédit dédié](https://www.digitalapplied.com/blog/anthropic-claude-credit-overhaul-june-15-2026?ref=heristop.github.io) à compter du 15 juin 2026.
