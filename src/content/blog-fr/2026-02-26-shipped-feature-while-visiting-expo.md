---
title: "J’ai mis une fonctionnalité en production en visitant une expo photo"
metaTitle: "Une mise en production depuis mon téléphone en pleine expo"
description: "Depuis mon téléphone, en pleine expo photo, j’ai livré une fonctionnalité en production. Impressionnant, mais étonnamment peu satisfaisant. L’effort avait disparu."
conclusion: "La difficulté naturelle du développement jouait un rôle de régulateur. Elle nous forçait à choisir nos priorités, à simplifier, à renoncer. Aujourd’hui, ce frein a disparu. À la question « que peut-on construire ? » en succède peut-être une autre. « Quel cadre se donne-t-on pour ne pas tout casser ? »"
updatedDate: "2026-12-28"
---

> *Mon prochain article pourrait s’intituler « J’ai fait monter en charge une base Postgres en sautant en parachute ».*

Dimanche dernier, j’avais prévu d’aller voir une expo photo. Mais juste avant de partir, impossible de décrocher de mon projet perso. Beaucoup de développeurs connaissent ça par cœur.

Au lieu de lutter, j’ai tenté une expérience. **Ouvrir une pull request depuis mon téléphone en déambulant dans l’exposition.**

## Une fonctionnalité que je n’aurais jamais codée moi-même

Sur mon téléphone, je demande à Claude Code, en mode Plan, de développer une fonctionnalité que je n’aurais probablement jamais pris le temps de coder de mes propres mains. La suite paraît presque irréelle.

Claude Code démarre une instance, découpe le travail, conçoit la fonctionnalité, l’implémente et écrit les tests. Le tout sous des règles de qualité de code extrêmement exigeantes. Il lance les tests unitaires, les tests fonctionnels et le lint, ouvre la pull request et génère un environnement de prévisualisation.

Pendant ce temps, je passe d’une série de tirages en noir et blanc à une autre.

Je reçois le lien de prévisualisation. Je teste. Je valide. Je fusionne. **La fonctionnalité est en production.** Tout ça depuis une expo photo.

## C’est impressionnant ?

Oui. Clairement. Il y a quelques années, ça aurait ressemblé à de la science-fiction. Il n’y a presque plus de friction. L’exécution est instantanée. La limite n’est plus technique.

## C’est satisfaisant ?

Étonnamment… non. Il manque quelque chose.

Je ne retrouve pas cette sensation familière du travail bien fait. Ce petit moment où on regarde son code en se disant *« C’est propre. Ça tient. »*

À la place, j’ai envie d’aller plus loin. D’ajouter encore des fonctionnalités. Parce que je n’ai rencontré aucune résistance. Parce que je n’ai buté sur aucune limite. **L’effort a disparu. Et avec lui, une partie de la satisfaction.**

## Le revers de la magie

Si on peut ajouter des fonctionnalités à cette vitesse, sans friction, sans fatigue, sans contrainte apparente, qu’est-ce qu’on construit à long terme ?

Probablement une dette technique phénoménale et un risque accru de bugs. Et la facilité avec laquelle on avance rend tout ça invisible.
