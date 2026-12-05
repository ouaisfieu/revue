# La Belgique vue d'ailleurs

Revue de presse internationale : ce que la presse étrangère dit de la crise politique belge (gouvernement De Wever, budget 2027, automne-hiver 2026).

Site en ligne : https://ouaisfieu.github.io/revue/

## Comment c'est fait

Un site statique, sans outil à installer :

- `index.html` : la page, avec la synthèse et l'analyse pays par pays (texte à modifier directement dans ce fichier)
- `style.css` : la mise en forme
- `app.js` : les filtres et l'affichage
- `data/articles.json` : **la revue de presse** (une fiche par article)
- `data/angles.json` : les grands angles de lecture
- `data/chronologie.json` : la chronologie de la crise

## Ajouter un article depuis GitHub (sans rien installer)

1. Ouvrir `data/articles.json` sur GitHub et cliquer sur le crayon (« Edit this file »).
2. Copier une fiche existante, de `{` à `},`, et la coller juste après le `[` du début.
3. Remplacer les valeurs. Modèle :

```json
  {
    "date": "2026-12-07",
    "media": "Le Monde",
    "pays": "France",
    "langue": "français",
    "type": "Analyse",
    "auteur": "Prénom Nom",
    "titre": "Titre original de l'article",
    "url": "https://...",
    "resume": "Ce que dit l'article, en quelques phrases.",
    "cadrage": "Comment l'article présente la Belgique, à qui il attribue la faute, à quoi il la compare.",
    "ton": "Factuel, critique, alarmiste, ironique…",
    "citations": [
      { "texte": "Citation courte dans la langue d'origine", "traduction": "Sa traduction en français", "qui": "Qui parle" }
    ],
    "angles": ["monarchie", "dette-marches"]
  },
```

- `date` au format AAAA-MM-JJ.
- `type` : Dépêche, Article, Analyse, Opinion ou Éditorial.
- `auteur`, `ton`, `citations` et `note` sont facultatifs (`note` sert à signaler un « Média d'État »).
- `angles` : un ou plusieurs identifiants de `data/angles.json` (monarchie, dette-marches, justice-fiscale, contestation-sociale, lecture-politique-etrangere, budget, migration).

- Pour une dépêche d'agence reprise sans ajout, mettre dans `cadrage` : « Dépêche d'agence reprise sans ajout : pas de cadrage propre, sinon le choix du titre. »
- Si le pays est nouveau, l'ajouter aussi dans la liste `REGIONS` en haut de `app.js`, sinon l'article sera classé dans « Autres ».

4. Cliquer sur « Commit changes ». Le site se met à jour tout seul en une à deux minutes.

Attention aux guillemets et aux virgules : chaque fiche se termine par `},` sauf la dernière de la liste, qui se termine par `}`. Si le site n'affiche plus rien, c'est presque toujours une virgule en trop ou en moins.

## Règles éditoriales

- Seulement des médias **non belges** ou internationaux (agences, médias paneuropéens).
- Pas de copie d'article : titre original, lien, résumé rédigé par nous, citation courte.
- Les médias d'État sont signalés comme tels.
