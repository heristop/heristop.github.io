---
title: "Comment nous avons intégré Carrefour à ChatGPT"
metaTitle: "Intégrer Carrefour à ChatGPT avec Vite et le HMR"
description: "Comment notre environnement de test Vite avec rechargement à chaud a facilité le lancement de Carrefour dans ChatGPT malgré les évolutions de l’Apps SDK."
conclusion: "Quand les spécifications bougent, un bac à sable bien conçu fait de chaque changement de cap une occasion d’itérer. C’est dans cet environnement de travail principal que nos composants vivent au quotidien."
updatedDate: "2026-12-28"
---

## Le contexte

Sur un projet d’innovation, on ne sait jamais vraiment ce qu’on construit avant d’avoir commencé à le construire. L’application dont je parle ici, « Carrefour In-App for ChatGPT », ne fait pas exception.

On voulait rendre le moteur de recherche de produits Carrefour accessible via un serveur MCP (Model Context Protocol), depuis ChatGPT d’abord, puis depuis d’autres clients IA. Le tout reposait sur l’Apps SDK d’OpenAI, une spécification encore jeune et instable dont les contrats ont évolué très vite après le lancement. L’enjeu, lui, n’a pas bougé. Avec la sortie de l’application en mars 2026, Carrefour est devenu le premier distributeur européen à permettre de faire ses courses directement dans ChatGPT.

Côté équipe, on faisait au mieux, avec peu de créneaux de développement dédiés et des itérations à glisser entre des agendas bien remplis. Chaque heure passée à se battre avec sa propre chaîne de compilation est une heure de moins pour explorer le produit ou en améliorer la qualité. D’où un choix délibéré, très tôt dans le projet. On construirait le bac à sable en parallèle du serveur MCP pour consacrer le peu de temps disponible à faire évoluer le produit sans attendre la fin d’une énième compilation.

## Modifier, compiler, attendre, recommencer

<div class="img-container">
  <figure class="img-figure">
    <img
      src="/images/posts/2026-04-28-carrefour-chatgpt-playground-hmr/product-list-ui-2.png"
      alt="Widget de recherche de produits dans ChatGPT"
      class="img-three-quarter img-rounded"
    />
    <figcaption class="img-caption">
      La recherche de produits telle qu’elle apparaît dans ChatGPT, avec les articles, les prix, le Nutri-Score, les quantités et le bouton « Ajouter au panier ».
    </figcaption>
  </figure>
</div>

Avant la mise en place du bac à sable, pour développer un composant comme la recherche de produits, il fallait suivre ce petit rituel.

1. Modifier le code, lancer une compilation, recharger le serveur MCP.
2. Retourner dans ChatGPT, relancer la conversation, retaper la requête qui déclenche l’outil.
3. Négocier avec le modèle pour qu’il appelle le bon outil (résultat variable), attendre que l’iframe se recharge.
4. Regarder le badge promo empiéter sur l’image du produit et revenir à l’étape 1.

Multipliez ça par quelques dizaines d’itérations par jour et vous voilà de retour à l’âge d’or de la carte perforée.

On ne testait jamais le composant isolément. Impossible de le faire vivre avec différents jeux de données simulées, de peaufiner l’affichage d’une erreur ou d’une liste vide, ou de laisser un designer ou un PO le manipuler sans passer par ChatGPT.

On aurait pu incriminer la technologie, le protocole ou le design. **Ce qui nous freinait, c’était la lenteur de la boucle.**

Et ce n’était que la partie visible. On n’avait pas anticipé la série de surprises que nous réservait l’Apps SDK d’OpenAI. Les versions entreprise et grand public se comportaient différemment. Des pans entiers du contrat changeaient entre deux versions. Le genre de détails qu’on découvre au moment de publier l’application.

Le premier obstacle est arrivé très tôt. On avait commencé avec un serveur MCP sous Spring AI. Le choix se tenait chez Carrefour. On connaissait cette pile technique et elle s’intégrait naturellement à l’existant. Au moment d’y faire transiter l’interface, on s’est aperçu que Spring AI ne prenait pas encore en charge le champ `_meta` des réponses MCP, celui-là même qu’on détournait pour y embarquer des fragments d’interface. Et on avait peu de visibilité sur une éventuelle correction.

Il a fallu tout réécrire sous Node. Quelques semaines plus tard, la prise en charge côté Spring AI est arrivée par un autre biais. On n’avait pas le temps d’attendre. Il fallait livrer quelque chose.

L’expérience a pesé sur la suite. Au moment de choisir le framework d’interface, on a eu un réflexe défensif. Restons au plus près des exemples officiels d’OpenAI, écrits en React. D’autres frameworks auraient tout aussi bien fait l’affaire, mais on venait de payer le prix d’un écart avec la pile de référence. On n’avait aucune envie de recommencer. Ce serait donc du TypeScript de bout en bout dans un monorepo. J’ai laissé ma préférence pour Vue au vestiaire.

Dans ce contexte, le bac à sable a pris tout son sens. En plus de nous faire gagner du temps, il devenait **une assurance contre le prochain changement de cap**.

## Un playground Vite avec rechargement à chaud au cœur du monorepo

J’ai donc introduit un *playground*, une application Vite et React qui sert de bac à sable commun à tous les composants d’interface du monorepo.

On y développe les composants avec le rechargement à chaud (Hot Module Replacement, ou HMR) et des données simulées, en toute indépendance du serveur MCP et de ChatGPT. Une fois stabilisés, on les compile en livrables autonomes. Le serveur MCP se contente de les référencer.

<div class="img-container">
  <figure class="img-figure" style="width: 100%; max-width: 48rem;">
    <video controls loop playsinline aria-label="Visite du playground de l’application ChatGPT" style="width: 100%; border-radius: 0.5rem; border: 2px solid var(--border-image);">
      <source src="/videos/2026-04-28-carrefour-chatgpt-playground-hmr/playground-hmr-demo.mp4" type="video/mp4" />
      Votre navigateur ne prend pas en charge la vidéo.
    </video>
    <figcaption class="img-caption">
      Petit tour du playground. On modifie un composant, on change la taille de l’écran, on active le mode sombre et on remplace les données de test sans jamais ouvrir ChatGPT.
    </figcaption>
  </figure>
</div>

### Le rechargement à chaud sur toute la chaîne

En soi, le HMR n’a rien de révolutionnaire. C’est le comportement par défaut de tout projet Vite. Là où ça devient intéressant, c’est quand on arrive à le conserver à l’échelle du monorepo. Chaque composant d’interface vit dans son propre paquet, produit son propre bundle et se rafraîchit indépendamment dans le playground. Un air de micro-frontends, sans la couche de Module Federation. Tous consomment les mêmes paquets partagés pour les design tokens, l’internationalisation et les icônes. Vite surveille tout l’espace de travail et propage les modifications de proche en proche. Touchez à un token partagé et tous les composants ouverts dans le navigateur se mettent à jour en quelques dizaines de millisecondes, sans rechargement complet ni recompilation des paquets qui en dépendent. La boucle « je modifie, je vois » traverse les frontières des paquets comme s’il s’agissait d’un seul projet.

### Une simulation fidèle de la passerelle `window.openai`

Le playground injecte un *shim* de l’environnement d’exécution de ChatGPT. Cette fine couche de code imite une API externe en remplaçant ses fonctions par des équivalents locaux. Un faux `window.openai` expose les mêmes méthodes que l’hôte réel et redirige les appels vers des gestionnaires locaux qu’on peut observer dans la console.

```ts
// playground/src/shim/window-openai.ts (simplified)
window.openai = {
  toolInput: mocks.search.query,
  toolOutput: mocks.search.response,
  displayMode: "inline",
  theme: "light",
  locale: "fr-FR",

  callTool: async (name, args) => {
    console.debug("[shim] callTool", name, args);
    return mocks[name]?.response ?? { error: "no mock" };
  },

  sendFollowUpMessage: async (text) => {
    console.debug("[shim] sendFollowUpMessage", text);
  },
};
```

On peut développer un composant comme s’il tournait dans ChatGPT sans jamais ouvrir ChatGPT. On inspecte les événements émis et on simule des réponses asynchrones, des erreurs ou des dépassements de délai en modifiant un seul fichier de configuration.

### Des données de test partagées et versionnées

Un script copie un jeu de données unique dans les répertoires publics du playground et de chaque application qui en a besoin. Plusieurs environnements puisent ainsi dans la même référence. Ajouter un cas limite, comme un rayon vide, un prix promotionnel ou une rupture de stock, prend une ligne de JSON. Le cas devient disponible partout immédiatement.

### Parcourir les états d’un composant en un clic

Un widget destiné à ChatGPT doit s’accommoder de conditions très variées. Mobile, tablette ou ordinateur, plein écran ou affichage intégré, thème clair ou sombre, différentes langues et régions… Quand les délais sont serrés, impossible de tout tester dans l’hôte réel.

Pour chaque composant, le playground propose les commandes utiles. Un sélecteur de dimensions reprend les seuils de l’iframe de ChatGPT. On peut basculer en plein écran ou activer le mode sombre, qui utilise les mêmes design tokens que la version livrée. À côté, un panneau de propriétés modifiables à la volée permet de soumettre n’importe quel jeu de données au composant. En quelques clics, on couvre l’essentiel des combinaisons, on repère les cas qui cassent et on ajuste avant même de recharger ChatGPT.

<div class="img-container" style="gap: 1rem; flex-wrap: wrap;">
  <figure class="img-figure">
    <img
      src="/images/posts/2026-04-28-carrefour-chatgpt-playground-hmr/search-store-ui.png"
      alt="Recherche de magasin avec carte géographique et fiche Drive sélectionnable"
      class="img-half img-rounded"
    />
    <figcaption class="img-caption">
      Recherche de magasin sur une carte interactive où le Carrefour Drive le plus proche est épinglé.
    </figcaption>
  </figure>
  <figure class="img-figure">
    <img
      src="/images/posts/2026-04-28-carrefour-chatgpt-playground-hmr/product-list-ui-1.png"
      alt="Fiche produit avec photo, nom, poids, prix et sélecteur de quantité"
      class="img-half img-rounded"
    />
    <figcaption class="img-caption">
      Fiche produit avec image, nom, prix unitaire et bouton « Ajouter au panier ».
    </figcaption>
  </figure>
</div>

### Une vitrine déployée en continu

Le playground sert aussi de vitrine pour les designers, les PO et les équipes plus éloignées de la technique. Chaque envoi sur la branche principale déclenche un déploiement statique sur GitLab Pages. L’URL reste stable, la version est toujours à jour et tout navigateur peut y accéder sans rien installer.

Avant, les retours sur l’interface arrivaient sous forme de captures d’écran annotées sur un canal de discussion. Maintenant, on reçoit « là, la marge est trop petite sur mon téléphone », avec un lien direct vers la bonne version. Tout le monde voit la même chose au même moment et surtout en amont. On évite ainsi les allers-retours de recette une fois le code déployé.

## Ce que le bac à sable a changé

Le bac à sable a eu deux effets que je n’avais pas anticipés.

**Il a rendu les spécifications négociables.** Comme les essais ne coûtent presque plus rien, on teste les variantes pour trancher les débats. « Et si on mettait les filtres (rayon, marque, prix) en haut plutôt qu’à gauche ? » On a la réponse en quelques minutes au lieu de quelques jours.

Sur ce projet, les maquettes sont même arrivées *après coup*, en s’appuyant sur les premières itérations du playground. C’est l’un des paradoxes du développement frontend accéléré par l’IA. Produire le code devient si rapide qu’il peut précéder la maquette et servir de matière à la réflexion des designers. À condition de voir tout de suite ce qu’il produit, ce que permet justement le playground.

**Il a absorbé l’instabilité de l’Apps SDK.** Cet effet-là, on a pu le mesurer très concrètement. Souvenez-vous du premier obstacle, le passage de Spring AI à Node imposé par l’absence de prise en charge de `_meta`. À l’époque, détourner ce champ pour y faire passer l’interface relevait de la bidouille. Une bidouille nécessaire, certes.

Quelques mois plus tard est sorti `@modelcontextprotocol/ext-apps`, l’une des rares spécifications à émerger proprement de cet écosystème encore en chantier. Sur un projet classique, la migration aurait voulu dire « on ressort les plans, on repasse toute la base de code en revue, on perd un sprint ». Un sprint entier, c’est le genre de luxe qu’on réserve aux projets qui ont des sprints.

Ici, toute l’opération s’est concentrée en un seul endroit, le shim. Les composants ne connaissent que l’interface. Ils n’ont rien vu passer. Ce qui aurait pu devenir une refonte structurelle est resté une modification locale.

## Ce que j’en retiens

Quand on développe sur des spécifications mouvantes, on est tenté de renforcer les procédures. Dans la pratique, ça débloque rarement la situation. Un bac à sable bien conçu **fait de chaque évolution de la spécification une occasion d’itérer à moindre coût**.

Pour Carrefour In-App for ChatGPT, le playground est devenu l’environnement principal où vivent les composants. Une fois les bundles produits, le serveur MCP se contente de pointer dessus. Cette séparation est probablement la décision d’architecture la plus rentable du projet.

## Prochain chantier, comment évaluer ce qu’on ne peut plus reproduire ?

Le bac à sable a réglé la question des retours rapides côté développement. Reste une question ouverte. Comment garantir la qualité d’un parcours de bout en bout dont le résultat est, par construction, non déterministe ? Tout commence par une intention exprimée en langage naturel. Le modèle décide ensuite d’appeler ou non notre outil. À l’arrivée, le rendu dépend du contexte. Aucune de ces étapes n’est reproductible à l’identique.

On devra probablement construire un dispositif d’évaluation continue, avec un indicateur suivi dans la durée et des seuils d’alerte en cas de dérive. Pour la QA, ce serait un changement de même nature que celui apporté par le HMR au développement.

Quant aux autres projets d’innovation en cours côté IA, motus. On garde quelques cartes en main.

---

👉 [Essayer l’application Carrefour dans ChatGPT](https://chatgpt.com/apps/carrefour/asdk_app_698efbb5815481918ecba1b1c9c7496e)
