---
title: "JavaScript, quand préférer un Set à un tableau ?"
metaTitle: "Set.has() ou Array.includes() en JavaScript ?"
description: "Comment choisir entre Set.has() et Array.includes() en JavaScript ? Comparons le coût des recherches répétées sur une liste de 1 000 utilisateurs."
conclusion: "Pour tester souvent l’appartenance à une longue liste, je privilégie un Set construit une seule fois. Pour une recherche ponctuelle dans un petit tableau, le coût de la conversion peut annuler le gain."
updatedDate: "2026-12-28"
---

Choisir la bonne structure de données peut changer les performances d’un programme. Prenons un exemple concret en JavaScript. Dans une liste d’utilisateurs, combien ont les droits d’administration ? On va comparer deux façons de le savoir.

## Le problème

On dispose d’une liste d’identifiants `userIds` et d’un sous-ensemble d’identifiants d’administrateurs `adminIdsArray`. On veut compter les utilisateurs qui figurent dans les deux listes.

### a) Préparer les données

```javascript
// setup:
const userIds = Array.from({ length: 1000 }).map((_, i) => i);
const adminIdsArray = userIds.slice(0, 10);
const adminIdsSet = new Set(adminIdsArray);
```

### b) Première méthode avec un tableau

```javascript
let _ = 0;
for (let i = 0; i < userIds.length; i++) {
  if (adminIdsArray.includes(userIds[i])) {
    _ += 1;
  }
}
```

### c) Deuxième méthode avec un `Set`

```javascript
let _ = 0;
for (let i = 0; i < userIds.length; i++) {
  if (adminIdsSet.has(userIds[i])) {
    _ += 1;
  }
}
```

## Analyse de la complexité

### a) Avec `Array.includes()`

La méthode `includes()` cherche une valeur dans un tableau. Dans le pire des cas, elle doit le parcourir en entier. Pour un tableau de $m$ administrateurs, la recherche coûte donc $O(m)$. Comme on répète l’opération pour chacun des $n$ utilisateurs de `userIds`, la complexité totale atteint $O(n \times m)$ dans le pire des cas.

### b) Avec `Set.has()`

Sur les implémentations usuelles à base de table de hachage, une recherche avec `has()` coûte en moyenne $O(1)$. Une fois le `Set` construit, vérifier les $n$ utilisateurs coûte donc en moyenne $O(n)$. Si on inclut la construction initiale à partir des $m$ identifiants, le coût moyen passe à $O(m+n)$.

## Comparer les performances

Plus les listes grandissent, plus l’écart entre les deux méthodes peut se creuser.

> - **Avec le tableau**, on parcourt la liste des administrateurs jusqu’à trouver l’identifiant ou atteindre la fin. Pour 1 000 utilisateurs et 10 administrateurs, cela représente jusqu’à $1\,000 \times 10 = 10\,000$ comparaisons.
> - **Avec le Set**, on effectue 1 000 appels à `has()`, un par utilisateur, après avoir constitué l’ensemble des administrateurs.

### Une image pour comprendre

Imaginez une foule de 1 000 personnes et une liste de 10 invités VIP. Il faut vérifier le statut de chaque personne.

> - Avec la **première méthode**, vous demandez son nom à chacun et reparcourez la liste des 10 VIP à chaque fois.
> - Avec la **deuxième méthode**, les personnes portent déjà un badge qui indique leur statut. Un coup d’œil suffit pour le vérifier.
