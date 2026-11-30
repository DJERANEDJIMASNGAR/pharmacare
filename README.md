# PharmaCare : système de gestion de pharmacie

Projet intégratif **full-stack** de gestion de pharmacie. L'application permet de suivre les médicaments, les stocks, les ventes, les clients et les fournisseurs depuis une interface web.

## Fonctionnalités

- Authentification : connexion et inscription des utilisateurs
- Tableau de bord de suivi de l'activité
- Gestion des médicaments, avec une page de détail pour chacun
- Gestion des stocks
- Enregistrement et suivi des ventes
- Gestion des clients
- Gestion des fournisseurs
- Gestion des utilisateurs

## Technologies

| Couche | Outils |
|---|---|
| Front-end | React, Vite, TypeScript, Tailwind CSS, Radix UI, TanStack Query, Recharts, wouter |
| Back-end | Node.js, Express 5, TypeScript |
| Base de données | PostgreSQL avec Drizzle ORM |
| Validation | Zod, drizzle-zod |
| API | Spécification OpenAPI, génération de client avec Orval |
| Outils | Monorepo pnpm workspaces, esbuild |

## Structure du dépôt

```
artifacts/
  pharmacare/      Application web (React + Vite)
  api-server/      API REST (Express)
lib/               Bibliothèques partagées (base de données, spécification d'API, client)
scripts/           Scripts utilitaires
```

## Installation

Prérequis : Node.js 24, pnpm et une base PostgreSQL.

```bash
git clone https://github.com/DJERANEDJIMASNGAR/pharmacare.git
cd pharmacare
pnpm install
```

Définissez la variable d'environnement `DATABASE_URL` avec l'adresse de votre base PostgreSQL, puis :

```bash
pnpm --filter @workspace/db run push          # crée les tables (développement)
pnpm --filter @workspace/api-server run dev   # lance l'API (port 5000)
pnpm --filter @workspace/pharmacare run dev   # lance l'application web
```

## Commandes utiles

| Commande | Description |
|---|---|
| `pnpm run typecheck` | Vérifie les types sur tous les paquets |
| `pnpm run build` | Vérifie les types et compile tous les paquets |
| `pnpm --filter @workspace/api-spec run codegen` | Régénère le client d'API et les schémas Zod |

## Auteur

**Djimasngar Djerane**, étudiant en 3e année de Développement d'Applications Web et Mobiles, N'Djamena (Tchad).

- GitHub : [DJERANEDJIMASNGAR](https://github.com/DJERANEDJIMASNGAR)
