# PharmaCare : système de gestion de pharmacie

Projet intégratif **full-stack** de gestion de pharmacie. L'application permet de suivre les médicaments, les stocks, les ventes, les clients et les fournisseurs depuis une interface web.

## Aperçu

![Tableau de bord de PharmaCare](docs/captures/pharmacare-tableau-de-bord.png)

| Catalogue des médicaments | Connexion |
|---|---|
| ![Page Médicaments](docs/captures/pharmacare-medicaments.png) | ![Page de connexion](docs/captures/pharmacare-connexion.png) |

Captures réalisées avec des données de démonstration.

## Fonctionnalités

### Disponibles

- **Authentification** : inscription et connexion avec JWT, mots de passe chiffrés (bcrypt), rôles (admin, caissier)
- **Tableau de bord** : chiffre d'affaires, nombre de ventes, alertes de stock, évolution des ventes sur 30 jours, répartition par catégorie et médicaments les plus vendus
- **Médicaments** : catalogue avec recherche, ajout, suppression, page de détail, alerte visuelle en cas de stock faible
- **API REST complète** : routes pour les médicaments, les stocks (entrées, sorties, ajustements, alertes), les ventes (avec calcul du total et mise à jour du stock), les clients, les fournisseurs et les utilisateurs

### En cours de développement

L'API de ces modules est prête ; leurs pages dans l'interface sont en cours de réalisation :

- Mouvements de stock et alertes
- Ventes et facturation
- Clients
- Fournisseurs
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

Définissez la variable d'environnement `DATABASE_URL` avec l'adresse de votre base PostgreSQL (et `JWT_SECRET` pour la signature des jetons), puis :

```bash
pnpm --filter @workspace/db run push                                  # crée les tables
PORT=8080 pnpm --filter @workspace/api-server run dev                 # lance l'API
PORT=5173 BASE_PATH=/ pnpm --filter @workspace/pharmacare run dev     # lance l'application web
```

L'application web appelle l'API sur le chemin `/api` : en local, configurez un proxy Vite vers `http://localhost:8080`.

## Commandes utiles

| Commande | Description |
|---|---|
| `pnpm run typecheck` | Vérifie les types sur tous les paquets |
| `pnpm run build` | Vérifie les types et compile tous les paquets |
| `pnpm --filter @workspace/api-spec run codegen` | Régénère le client d'API et les schémas Zod |

## Auteur

**Djimasngar Djerane**, étudiant en 3e année de Développement d'Applications Web et Mobiles, N'Djamena (Tchad).

- GitHub : [DJERANEDJIMASNGAR](https://github.com/DJERANEDJIMASNGAR)
