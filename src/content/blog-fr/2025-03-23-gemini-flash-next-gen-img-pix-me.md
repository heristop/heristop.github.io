---
title: "🤖🤳 Pix Me! adopte Gemini 2.0 Flash pour créer des avatars"
metaTitle: "Créer et retoucher des avatars avec Gemini 2.0 Flash"
description: "Comment Pix Me! utilise la génération d’images native de Gemini 2.0 Flash pour transformer un selfie en avatar et le retoucher au fil de la conversation."
conclusion: "Dans Pix Me!, votre visage est une toile sur laquelle vous pouvez peindre mille versions fantastiques de vous-même. Laquelle allez-vous découvrir ?"
updatedDate: "2026-12-28"
---

Pix Me! vient d’intégrer à sa chaîne de création d’avatars le modèle expérimental de génération d’images native de Gemini 2.0 Flash. Ce modèle multimodal de Google change la façon dont nous créons et retouchons les avatars. Les développeurs web et IA qui utilisent Pix Me! peuvent désormais produire des images plus rapidement et rester plus fidèles à la photo de départ.

![Transformation d’un selfie en zombie dans Pix Me!](/images/posts/2025-03-23-gemini-flash-next-gen-img-pix-me/pix-me-gemini-flash-exp-720.webp)

👉 Essayez **[Pix Me! Studio](https://pix-me.studio)**

## Qu’est-ce que Gemini 2.0 Flash Experimental ? 🤔

Gemini 2.0 Flash est le dernier modèle multimodal de Google à la date de cet article. Pour un temps de réponse comparable à celui de 1.5 Flash, il obtient de meilleurs résultats sur plusieurs bancs d’essai, tout en étant environ deux fois plus rapide que Gemini 1.5 Pro. La grande nouveauté, c’est qu’un même modèle peut désormais produire du texte et des images.

- **Rapidité et efficacité** ⚡ Gemini 2.0 Flash est conçu pour les interactions en temps réel. Sa faible latence permet de répondre rapidement, même à grande échelle. On gagne du temps sur la génération d’images tout en préservant la qualité du résultat.

- **Entrées et sorties multimodales** 🔄 Le modèle accepte du texte, des images, de la vidéo ou de l’audio et peut renvoyer du texte et des images. Il sait interpréter le contenu visuel et créer une nouvelle image dans la même conversation. Un seul appel suffit pour lui transmettre une photo accompagnée d’une consigne et récupérer la version retouchée.

- **Grande fenêtre de contexte** 🧠 Le modèle accepte jusqu’à un million de tokens en entrée et environ 8 000 en sortie. On peut lui fournir les préférences de l’utilisateur, une charte graphique et l’historique de la conversation. Gemini peut en tenir compte à chaque nouvelle retouche de l’avatar.

- **Des images qui tiennent compte du sujet** 🎨 Gemini 2.0 Flash associe les connaissances et le raisonnement d’un grand modèle de langage à la génération d’images. Pour un avatar lié à une époque ou à une culture précise, une description détaillée lui permet de restituer des éléments crédibles. Les tests internes montrent aussi des progrès par rapport à d’autres générateurs sur le texte intégré à l’image, par exemple pour rendre lisible un nom ou une étiquette. Google ajoute aux images son filigrane invisible SynthID.

![Retouches successives d’un cheval avec Gemini 2.0 Flash](/images/posts/2025-03-23-gemini-flash-next-gen-img-pix-me/f2a1652356bc2558e8788c0a3d4968776d771cfd8c20f2bd7973d047188518f6.webp)

> *Gemini 2.0 Flash permet de retoucher une image en plusieurs échanges, en langage naturel. Dans cet exemple, on lui a d’abord demandé de « créer l’image d’un cheval », puis de « donner au cheval une robe noire et blanche et de le placer debout dans un champ de fleurs jaunes ». Le modèle a mis l’image à jour. Pour un avatar, on peut de la même façon ajuster la tenue, les couleurs ou le décor en discutant avec le modèle. Il préserve le sujet principal au fil des retouches, ce qui permet de garder un personnage cohérent.*

## Qu’est-ce que ça change pour les avatars ? 💡

Avec Gemini 2.0 Flash, les développeurs qui s’appuient sur Pix Me! disposent de nouveaux moyens pour créer des avatars personnalisés et les faire évoluer.

- **Retouches successives à la volée** ✏️ Une fois le premier avatar généré, on peut demander « ajoute des lunettes », « réchauffe la lumière » ou « change la coiffure ». Le modèle reprend l’image en tenant compte des échanges précédents. Les traits du visage et l’identité du personnage se maintiennent pendant qu’on affine les détails, un peu comme si l’on donnait ses retours en direct à un assistant artistique.

- **Fidélité et souci du détail** 🔍 On peut préciser le style jusque dans ses moindres détails, par exemple « un chevalier médiéval avec une armure fidèle à celles du XVe siècle ». Là où plusieurs essais étaient parfois nécessaires, Gemini peut s’appuyer sur ses connaissances pour suivre ces indications. L’éclairage et les textures gagnent en réalisme. On peut même demander d’inscrire lisiblement un nom ou une devise. Moins d’artefacts, c’est aussi moins de retouches à la main.

## Utiliser Gemini 2.0 Flash dans Pix Me! 🚀

À compter d’aujourd’hui, l’API de Pix Me! propose Gemini 2.0 Flash Experimental pour créer ou modifier un avatar. L’intégration est rétrocompatible. Tous les styles d’avatars existants peuvent utiliser Gemini en coulisses et bénéficier des améliorations de qualité et d’interaction.

Pour générer une image à partir d’une consigne, indiquez le modèle expérimental Gemini 2.0 Flash dans l’appel à l’API et demandez les deux modalités de réponse « Text » et « Image ». Vous pouvez aussi fournir une image de départ et enchaîner les consignes pour la modifier.

Cette intégration reste expérimentale. Essayez-la et dites-moi ce que vous en pensez, autant sur la vitesse de traitement que sur les nouvelles possibilités créatives.

Dans l’application Pix Me!, plusieurs modèles sont au choix. 🎭 Avec certains styles (Comics, Manga, Zombie), Gemini Flash Experimental est particulièrement fidèle à l’original. Pour les autres, il s’appuie sur les différents éléments de contexte pour se rapprocher au mieux de la photo. Vous pouvez aussi modifier le prompt, par exemple pour ajouter un chapeau. 🎩 J’aimerais explorer les retouches successives dans une prochaine version. 🔮

## Sources 📚

- [Blog Google — Les nouveautés de Gemini en décembre 2024](https://blog.google/technology/google-deepmind/google-gemini-ai-update-december-2024/?ref=heristop.github.io)
- [Vercel Templates — Génération d’images avec Next.js et Gemini 2.0 Flash](https://vercel.com/templates/next.js/gemini-2-0-flash-image-generation-and-editing?ref=heristop.github.io)
- [TechRadar — Cinq conseils pour créer des images avec Flash 2.0](https://www.techradar.com/computing/artificial-intelligence/i-tried-geminis-new-ai-image-generation-tool-here-are-5-ways-to-get-the-best-art-from-googles-flash-2-0?ref=heristop.github.io)
- [Google Developers Blog — Expérimenter la génération d’images native de Gemini 2.0 Flash](https://developers.googleblog.com/en/experiment-with-gemini-20-flash-native-image-generation/?ref=heristop.github.io)
- [Google AI — Génération d’images avec l’API Gemini](https://ai.google.dev/gemini-api/docs/image-generation?ref=heristop.github.io)
- [Medium — Gemini 2.0 Flash face à DeepSeek et OpenAI](https://medium.com/@mail_18109/googles-gemini-2-0-flash-the-ai-model-that-s-disrupting-deepseek-and-openai-2ddec286df91?ref=heristop.github.io)

L’expérience suivante dans l’univers de Pix Me a donné [Pix Who ?, un jeu quotidien de devinettes en images](/blog/2026-03-30-pix-who-the-pix-me-universe-is-expanding/fr/).
