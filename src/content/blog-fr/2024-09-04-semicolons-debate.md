---
title: "Faut-il mettre des points-virgules en JavaScript ?"
metaTitle: "JavaScript et points-virgules, comprendre l’ASI"
description: "Quand JavaScript insère-t-il un point-virgule ? Le piège de return, les règles de l’ASI et les conventions d’Angular, Vue, React, Nuxt, Next.js et Remix."
conclusion: "💡 Le but reste d’écrire du JavaScript de qualité, facile à maintenir. Une convention choisie en connaissance de cause et appliquée partout permet de garder un code lisible, avec ou sans points-virgules."
updatedDate: "2026-12-28"
---

## Introduction

Peu de signes de ponctuation ont autant divisé les développeurs JavaScript. Les uns ne termineraient jamais une instruction sans point-virgule. Les autres s’en passent dès qu’ils le peuvent.

Derrière cette affaire de goût se cachent des questions de style, de lisibilité et même de fonctionnement du langage. Les conventions ont d’ailleurs évolué en même temps que JavaScript et son écosystème.

Je vous propose de faire le tour des arguments des deux camps, puis de regarder ce que font les frameworks les plus courants avant de choisir une convention pour vos projets.

Que vous débutiez en JavaScript ou que vous en écriviez depuis des années, comprendre les nuances du débat vous aidera à écrire du code plus facile à relire et à maintenir à plusieurs.

## Qui a raison ?

Les deux choix se défendent. Tout dépend du contexte.

### Les arguments pour

1. **Clarté.** La fin de chaque instruction se repère à l’œil.
2. **Sécurité.** On évite certains pièges de l’insertion automatique de points-virgules (ASI).
3. **Cohérence.** Les développeurs habitués aux langages de la famille du C retrouvent leurs repères.

### Les arguments contre

1. **Sobriété.** Le code paraît moins chargé.
2. **Habitude.** Plusieurs frameworks récents et une partie de la communauté JavaScript suivent déjà cette convention.
3. **Rapidité.** C’est toujours une touche de moins à taper.

L’essentiel est de s’en tenir à la même convention dans tout le projet.

## Les conventions des frameworks les plus populaires

Les bibliothèques et frameworks JavaScript ont chacun leurs habitudes. Voici quelques exemples.

### Angular

Le code d’Angular comme son guide de style utilisent systématiquement le point-virgule.

```typescript
@Component({
  selector: "app-root",
  template: `
    <h1>{{ title }}</h1>
    <app-hero-list></app-hero-list>
  `,
})
export class AppComponent {
  title = "Tour of Heroes";
}
```

### Vue.js

Du côté de Vue.js, en particulier depuis Vue 3, on tend à s’en passer.

```vue
<script setup>
import { ref } from "vue"

const message = ref("Hello World!")
</script>

<template>
  <h1>{{ message }}</h1>
</template>
```

### React

Le cœur de React utilise les points-virgules. Les exemples de la documentation récente ont tendance à les omettre.

```jsx
function Welcome(props) {
  return <h1>Hello, {props.name}</h1>;
}

const root = ReactDOM.createRoot(document.getElementById("root"));
const element = <Welcome name="Sara" />;
root.render(element);
```

### Nuxt 3

Nuxt 3 suit la tendance de Vue.js.

```vue
<script setup>
const { data: count } = await useFetch("/api/count")
</script>

<template>Page visits: {{ count }}</template>
```

### Next.js

On retrouve la même convention dans les exemples et la documentation de Next.js.

```jsx
import { useState } from "react"

function Header({ title }) {
  return <h1>{title ? title : "Default title"}</h1>
}

export default function HomePage() {
  const names = ["Ada Lovelace", "Grace Hopper", "Margaret Hamilton"]

  const [likes, setLikes] = useState(0)

  function handleClick() {
    setLikes(likes + 1)
  }

  return (
    <div>
      <Header title="Develop. Preview. Ship." />
      <ul>
        {names.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>

      <button onClick={handleClick}>Like ({likes})</button>
    </div>
  )
}
```

### Remix

Remix affiche aussi une préférence pour le code sans points-virgules.

```jsx
import { json } from "@remix-run/node"
import { useLoaderData } from "@remix-run/react"

export const loader = async () => {
  return json({
    posts: [
      { id: 1, title: "My First Post" },
      { id: 2, title: "A Wonderful World" },
    ],
  })
}

export default function Posts() {
  const { posts } = useLoaderData()
  return (
    <main>
      <h1>Posts</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.id}>{post.title}</li>
        ))}
      </ul>
    </main>
  )
}
```

## Comprendre l’insertion automatique de points-virgules (ASI)

Dans certaines situations, JavaScript insère lui-même un point-virgule. Avant de décider de s’en remettre à ce mécanisme, mieux vaut savoir quand il intervient.

### Les principales règles de l’ASI

1. Si le symbole suivant ne peut pas prolonger l’instruction et qu’un saut de ligne les sépare, JavaScript peut insérer un point-virgule.
2. L’insertion peut aussi intervenir devant une accolade fermante `}` ou à la fin du fichier pour terminer une instruction.
3. Un saut de ligne juste après `return`, `break` ou `continue` peut mettre fin à l’instruction. Attention à `throw`, qui exige une expression sur la même ligne sous peine d’erreur de syntaxe.

### Quelques exemples

#### Fin d’instruction simple

```javascript
let a = 1
let b = 2
```

Avec l’ASI, le moteur lit le code suivant.

```javascript
let a = 1;
let b = 2;
```

#### Le piège de `return`

```javascript
function foo() {
  return
    { bar: 1 }
}
console.log(foo());
```

Voici ce que l’ASI en fait.

```javascript
function foo() {
  return;
  {
    bar: 1;
  }
}
console.log(foo());
```

Cette fonction renvoie `undefined` au lieu de l’objet `{ bar: 1 }`.

## Comment choisir pour son projet ?

1. **Contexte.** Regardez le code existant et les préférences de l’équipe.
2. **Framework.** Consultez ses conventions.
3. **Accord de l’équipe.** Discutez-en pour fixer une règle commune.
4. **Outillage.** Automatisez son application avec un linter comme ESLint et un formateur comme Prettier.
5. **Écosystème.** Regardez aussi les pratiques des projets qui gravitent autour du framework.
6. **Lisibilité.** Privilégiez le style que votre équipe lit le plus facilement.
7. **Maintenance.** Pensez aux personnes qui reprendront le code à plus long terme.

## Conclusion

Le débat continue, mais un point fait consensus. Une fois la décision prise, appliquez-la dans tout le projet.

- Consignez votre choix dans le guide de style du projet.
- Faites vérifier la convention par vos outils.
- Restez prêts à la revoir au fil des évolutions de JavaScript.
- Comprenez les conséquences de ce choix, en particulier les règles de l’ASI.
- Gardez pour priorité un code clair, efficace et facile à maintenir.
