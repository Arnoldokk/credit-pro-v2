# CRÉDIT PRO (Next.js & Vercel)

Plateforme d'inclusion financière, d'éducation budgétaire et de courtage de crédit adaptée au marché ivoirien (FCFA / XOF) et à la zone UEMOA.

Développée avec **Next.js 14 (App Router)** et optimisée pour un déploiement sans friction sur **Vercel**.

---

## Fonctionnalités Clés

1. **Simulateur de Crédit & Microfinance Interactif (FCFA)** :
   - Calcul en temps réel de mensualités, intérêts, coût global et amortissement.
   - Barèmes calibrés pour la Côte d'Ivoire (Banques 9.5%, Microfinances 18%, Microcrédits express 24%).
   - Export de l'échéancier prévisionnel en CSV.

2. **Carnet de Caisse & Reconstitution des Flux Informels** :
   - Outil de saisie quotidienne des recettes et dépenses.
   - Calcul automatique de la marge nette, du cash-flow et de la capacité de remboursement (règle prudentielle des 33%).
   - Reconstitution d'états financiers sans fiche de paie pour les commerçants et artisans.

3. **Système de Scoring de Crédibilité (0 - 100)** :
   - Évaluation multicritère (capacité, ancienneté, garanties alternatives, flux Mobile Money).
   - Recommandations d'optimisation personnalisées.

4. **Dépôt de Candidature & Coffre-fort Documentaire** :
   - Formulaire complet de demande de crédit avec calcul des frais d'instruction.
   - Simulation de règlement instantané par Mobile Money ivoirien (Wave, Orange Money, MTN MoMo, Moov Money).
   - Fiche Synthétique de Solvabilité prête à l'impression / export PDF pour les comités d'engagement bancaires.
   - Suivi en temps réel de l'état d'avancement du dossier (Dépôt &rarr; Audit courtier &rarr; Accord banque &rarr; Décaissement).

5. **Hub d'Éducation Financière** :
   - Fiches guides pratiques, Quiz d'évaluation avec correction en direct et Glossaire bancaire visuel.

6. **Panneau d'Administration & Courtage (Privé)** :
   - Supervision globale du pipeline, affectation des courtiers, validation des statuts.
   - Suivi des commissions d'apporteur d'affaires (2% sur volume) et des encaissements de frais.
   - Export CSV complet pour transmission aux institutions partenaires (ADVANS, SGCI, BAOBAB, FIN'Elle, etc.).

---

## Déploiement sur Vercel

### Option 1 : Déploiement Direct via Git
1. Poussez ce dossier vers votre compte **GitHub**, **GitLab** ou **Bitbucket**.
2. Connectez-vous à votre compte **[Vercel](https://vercel.com)**.
3. Cliquez sur **Add New Project** et importez votre dépôt `DOSSIER CREDIT PRO`.
4. Vercel détectera automatiquement le framework **Next.js**. Cliquez sur **Deploy**.

### Option 2 : Déploiement via Vercel CLI
```bash
npm install -g vercel
vercel
```

---

## Comptes & Identifiants de Démonstration

| Rôle | Identifiant / Email | Mot de Passe |
|---|---|---|
| **Administrateur** | `admin@creditpro.ci` | `Admin2026!` |
| **Courtier Agréé** | `broker@creditpro.ci` | `demoPass123` |
| **Client Informel** | `client@creditpro.ci` | `demoPass123` |
| **Client Salarié** | `bamba@salarie.ci` | `demoPass123` |

---

## Structure du Code

- `src/app/` : Pages Next.js (App Router) & Routes API Serverless
  - `/` : Accueil public avec simulateur de crédit
  - `/login` & `/register` : Authentification avec choix de profil (Entrepreneur vs Salarié)
  - `/dashboard` : Portail Client (Simulateur, Carnet de caisse, Score, Prêts, Coffre-fort, Éducation)
  - `/dashboard/loans/[id]` : Suivi pas-à-pas du dossier & impression fiche banque
  - `/admin` : Panneau d'administration et de courtage
  - `/api/` : Endpoints Serverless (Auth JWT, Prêts, Carnet de caisse, Documents, Notifications, Statistiques)
- `src/lib/` :
  - `db.ts` : Base de données in-memory / Serverless prête pour Vercel Postgres / Neon
  - `auth.ts` : Sessions JWT sécurisées avec cookies HttpOnly via `jose`
  - `scoring.ts` : Moteur de scoring financier et calculs FCFA
  - `types.ts` : Définitions TypeScript complètes
