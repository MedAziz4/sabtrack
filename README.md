# SubTrack — Gestion d'abonnements numériques

Plateforme web de gestion et de vente d'abonnements numériques (ChatGPT Plus/Pro, Claude Pro, Netflix, LinkedIn Premium, et plus).

## 🚀 Stack

- **Framework** : Next.js 15 (App Router) + React 19 + TypeScript strict
- **Styling** : Tailwind CSS 3 + composants UI inspirés de shadcn/ui
- **Animations** : Framer Motion
- **Base de données** : PostgreSQL + Prisma ORM
- **Auth** : Auth.js (NextAuth v5) — Email/Mot de passe + Google OAuth
- **UI Data** : TanStack Query + TanStack Table + Recharts
- **Validation** : Zod + React Hook Form
- **Tests** : Vitest + Playwright
- **Containerisation** : Docker Compose

## 🎨 Design System

- Thème sombre par défaut + mode clair
- Palette : Noir `#0A0A0A` / Vert `#16A34A` / Jaune `#FACC15`
- Typographie : Inter (corps) + Sora (display)
- Identité visuelle distincte Client (vert) vs Admin (jaune)

## 📦 Installation

### Prérequis
- Node.js >= 20
- PostgreSQL >= 16 (ou Docker)

### 1. Cloner et installer

```bash
git clone <repo-url> && cd subtrack
```

### 2. Configurer l'environnement

```bash
cp .env.example .env
# Éditer .env avec vos valeurs (DATABASE_URL, AUTH_SECRET, etc.)
npm install
```

### 3. Lancer PostgreSQL avec Docker

```bash
npm run docker:up
# pgAdmin: http://localhost:5050
# PostgreSQL: localhost:5432
```

### 4. Initialiser la base de données

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 5. Lancer en développement

```bash
npm run dev
# → http://localhost:3000
```

## 👥 Comptes de démo

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Super Admin | superadmin@subtrack.app | Admin123!Super |
| Admin | admin@subtrack.app | Admin123! |
| Client | client1@demo.com | Client123! |

## 📁 Arborescence

```
subtrack/
├── prisma/
│   ├── schema.prisma          # Modèles de données
│   ├── seed.ts                # Données de démo
│   └── migrations/            # Migrations SQL
├── src/
│   ├── app/
│   │   ├── (public)/          # Pages publiques (landing, auth, catalogue)
│   │   ├── app/               # Espace Client (dashboard, subscriptions, etc.)
│   │   └── admin/             # Dashboard Admin (KPIs, clients, catalogue, etc.)
│   ├── components/
│   │   ├── ui/                # Composants réutilisables (Button, Card, Badge, etc.)
│   │   ├── layout/            # Sidebar, Header (client et admin)
│   │   ├── app/               # Composants spécifiques client
│   │   ├── admin/             # Composants spécifiques admin
│   │   └── shared/            # Animations, CountUp, Stagger
│   ├── lib/
│   │   ├── auth.ts            # Config Auth.js
│   │   ├── db.ts              # Instance Prisma singleton
│   │   ├── utils.ts / cn.ts   # Helpers
│   │   ├── validations/       # Schémas Zod
│   │   ├── actions/           # Server Actions
│   │   └── queries/           # Queries TanStack
│   ├── types/                 # Types TypeScript
│   ├── hooks/                 # Custom hooks
│   └── styles/                # globals.css + design tokens
├── tests/
│   ├── unit/                  # Vitest
│   └── e2e/                   # Playwright
├── docker-compose.yml
├── package.json
└── README.md
```

## 🗄️ Base de données

### Modèles principaux

- **User** : Clients, Admins, Support, Super Admin
- **Service** : Services d'abonnement (ChatGPT, Netflix, etc.)
- **Plan** : Plans tarifaires par service
- **Subscription** : Abonnements utilisateurs
- **Payment** : Paiements et statuts
- **Invoice** : Factures
- **PromoCode** : Codes promotionnels
- **SupportTicket** : Tickets de support
- **AuditLog** : Journal d'audit

Pour le lancement avec Docker, `docker compose up --build` démarre PostgreSQL, l'application (port 3000) et pgAdmin (port 5050). L'application applique les migrations Prisma au démarrage. Les comptes de démonstration ne sont jamais créés automatiquement : pour un environnement local vide, lancez `npm run db:seed` manuellement. Configurez `WHATSAPP_NUMBER` dans `.env` pour recevoir les demandes des clients.

Le client choisit un forfait, puis envoie une demande préremplie à l'administrateur sur WhatsApp. Le paiement et l'activation sont convenus manuellement; aucun paiement en ligne n'est collecté. Les montants du catalogue sont des exemples et ne constituent pas des offres officielles de ces services.

Configurez `CRON_SECRET` et appelez `GET /api/cron/reminders` une fois par jour avec `Authorization: Bearer <CRON_SECRET>` pour créer les rappels à 7, 3 et 1 jour. Configurez `RESEND_API_KEY` et `EMAIL_FROM` pour leur envoi par e-mail ; les notifications dans l’espace client sont enregistrées dans tous les cas.

## 🔒 Sécurité

- Auth.js avec sessions JWT sécurisées
- RBAC (rôles : CLIENT, ADMIN, SUPPORT, SUPER_ADMIN)
- Middleware Next.js pour protéger les routes
- Validation Zod sur les entrées d'inscription et de paramètres administrateur
- Limitation de débit enregistrée en base PostgreSQL
- Journal d'audit des actions admin

## 🧪 Tests

```bash
# Tests unitaires (Vitest)
npm run test:unit

# Tests E2E (Playwright)
npm run test:e2e
npm run test:e2e:ui
```

## 🚢 Déploiement

### Vercel + Neon

1. Créer une base PostgreSQL Neon et connecter son URL poolée à `DATABASE_URL`.
2. Ajouter l'URL directe de Neon à `DATABASE_URL_DIRECT` pour que Prisma applique les migrations.
3. Ajouter dans Vercel les variables `AUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`, `CRON_SECRET` et `WHATSAPP_NUMBER`.
4. Créer un stockage Vercel Blob **public** nommé « Images » et l'associer au projet. Vercel fournit alors `BLOB_READ_WRITE_TOKEN` ; les logos téléversés seront conservés dans ce stockage.
5. Connecter le dépôt GitHub à Vercel et déployer. Le script `vercel-build` applique les migrations uniquement aux déploiements de production avant la compilation.
6. Ne lancez pas `npm run db:seed` sur la base de production : il ajoute des comptes de démonstration et des données d'exemple.

Les logos déjà présents dans le volume Docker local ne sont pas copiés automatiquement vers Vercel Blob ; après avoir connecté le stockage, téléversez-les à nouveau depuis l'administration.

### Docker

```bash
docker compose up -d --build
```

## 📝 Scripts disponibles

```bash
npm run dev               # Développement
npm run build             # Build production
npm run db:seed           # Seed la base de données
npm run db:studio         # Prisma Studio
npm run lint              # ESLint
npm run format            # Prettier
npm run test:unit         # Tests unitaires
npm run test:e2e          # Tests E2E
```

## 📄 Licence

MIT

---

**SubTrack** — Construit avec Next.js, Prisma, et Tailwind CSS.
