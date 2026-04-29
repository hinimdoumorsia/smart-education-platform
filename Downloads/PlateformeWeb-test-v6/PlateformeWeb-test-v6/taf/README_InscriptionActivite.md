# README — Intégration Backend : Page `InscriptionActivite`

> **Destinataires :** Équipe Backend  
> **Page concernée :** `frontend/src/pages/activity/Inscractivite.tsx`  
> **Composant principal :** `frontend/src/components/activity/inscriptionActivite.tsx`  
> **Statut actuel :** Frontend mocké (données hardcodées) — en attente d'intégration backend

---

## 1. Contexte

La page `Inscractivite` est la page d'inscription à une activité (conférence, formation, événement). Elle est accessible depuis la liste des activités et affiche :

- Un **header** branding de l'événement (`TECH CONF 2026`)
- Une **liste de conférences** liées à l'activité (cliquables, avec images)
- Un **badge de disponibilité** (places restantes)
- Une **description** de l'activité
- Un **formulaire d'inscription** (nom, email, téléphone, niveau d'étude)

La page est composée de plusieurs composants réutilisables (`ActivityCard`, `ActivityTabs`, `Calendar`, `LikeButton`) qui seront connectés à des endpoints backend distincts.

---

## 2. Architecture de la Page

```
Inscractivite.tsx (page)
└── Inscriptionactivite.tsx (composant principal)
    ├── <header> TECH CONF 2026
    ├── Liste de conférences (items cliquables)
    ├── Badge "Dernières places disponibles"
    ├── Description de l'activité
    └── Formulaire d'inscription
        ├── Nom complet
        ├── Email
        ├── Téléphone
        ├── Niveau d'étude (select)
        └── Boutons [Page précédente] [Confirmer]

Composants réutilisables (utilisés sur d'autres pages du module Activités)
├── ActivityCard.tsx      → carte d'une activité avec bouton +
├── ActivityTabs.tsx      → filtres Tous / Formations / Évènements
├── Calendar.tsx          → calendrier mensuel avec points d'activités
└── LikeButton.tsx        → bouton like avec animation
```

---

## 3. Interfaces TypeScript de Référence

### 3.1 — Interface `Activity` (complète)

```typescript
export type ActivityCategory = 'tous' | 'formations' | 'evenements';
export type ActivityUrgency   = 'urgent' | 'normal';

export interface Activity {
  id: string;                    // Identifiant unique (utilisé dans les routes)
  title: string;                 // Titre de l'activité
  description?: string;          // Description longue (affichée dans la page)
  date: string;                  // Date affichée (ex: "15 Mai 2026")
  location: string;              // Lieu (ex: "Amphi A, ENSAM")
  category: ActivityCategory;    // Catégorie pour le filtrage par onglet
  urgency: ActivityUrgency;      // Contrôle le badge "Dernières places"
  image?: string;                // URL de l'image (miniature dans la liste)
  maxParticipants?: number;      // Capacité totale
  currentParticipants?: number;  // Inscrits actuels
  registrationDeadline?: string; // Date limite ISO 8601
  organizer?: {
    name: string;
    avatar?: string;
  };
  tags?: string[];
}
```

### 3.2 — Interface `Conference` (sous-élément d'une activité)

```typescript
export interface Conference {
  id: number;
  title: string;        // Ex: "Conférence Tech"
  subtitle: string;     // Ex: "Événement majeur de la tech"
  images: string[];     // URLs des images (1 image = grande, 2 images = côte à côte)
  href: string;         // Route vers la page détail (ex: "/conference/1")
}
```

> ℹ️ Le frontend distingue automatiquement l'affichage selon le nombre d'images :
> - `images.length === 1` → une image `w-36 h-24`
> - `images.length === 2` → deux images `w-20 h-20` côte à côte
>
> Ne jamais envoyer un tableau vide — omettre le champ si aucune image n'est disponible.

### 3.3 — Interface `RegistrationPayload`

```typescript
export interface RegistrationPayload {
  nomComplet: string;    // Nom complet de l'inscrit
  email: string;         // Email (validé regex côté frontend)
  telephone: string;     // Numéro de téléphone
  niveauEtude: string;   // Valeur parmi : "Bac" | "Bac+2" | "Bac+3 (Licence)" | "Bac+5 (Master)" | "Doctorat" | "Autre"
}
```

### 3.4 — Interface retour du hook `useActivityLikes`

```typescript
// Contrat attendu du hook useActivityLikes(activityId: number)
interface UseActivityLikesReturn {
  likes: number;          // Nombre total de likes
  userLiked: boolean;     // Si l'utilisateur courant a liké
  loading: boolean;       // État de chargement
  toggleLike: () => void; // Appelle POST ou DELETE /api/activities/:id/like
}
```

### 3.5 — Interface `ActivityFilter`

```typescript
export interface ActivityFilter {
  category?: ActivityCategory;
  urgency?: ActivityUrgency;
  dateFrom?: Date;
  dateTo?: Date;
  searchQuery?: string;
  tags?: string[];
}
```

### 3.6 — Interface `PaginationParams`

```typescript
export interface PaginationParams {
  currentPage: number;   // Page actuelle (1-indexed)
  itemsPerPage: number;  // Éléments par page
  totalItems: number;    // Total d'éléments (pour calculer le nombre de pages)
}
```

---

## 4. Endpoints Requis

> 🔐 Les endpoints d'inscription et de like nécessitent une **authentification**. Les endpoints de lecture sont publics.

### Résumé

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| `GET` | `/api/activities` | 🔓 Public | Liste des activités (avec filtres) |
| `GET` | `/api/activities/:id` | 🔓 Public | Détail d'une activité + ses conférences |
| `POST` | `/api/activities/:id/register` | 🔐 Auth | Inscription à une activité |
| `GET` | `/api/activities/:id/like` | 🔐 Auth | État du like de l'utilisateur courant |
| `POST` | `/api/activities/:id/like` | 🔐 Auth | Liker une activité |
| `DELETE` | `/api/activities/:id/like` | 🔐 Auth | Retirer son like |

---

### 4.1 — `GET /api/activities`
**Nom :** `GET_ACTIVITIES`

**Accès :** 🔓 Public

**Description :** Retourne la liste des activités, filtrable par catégorie. Utilisé par `ActivityTabs` + `ActivityCard`.

**Paramètres de requête :**

| Paramètre | Type | Requis | Description |
|---|---|---|---|
| `category` | `string` | Non | Filtre : `tous`, `formations`, `evenements` |
| `urgency` | `string` | Non | Filtre : `urgent`, `normal` |
| `page` | `integer` | Non | Page (défaut: `1`) |
| `limit` | `integer` | Non | Éléments par page (défaut: `10`) |
| `month` | `string` | Non | Mois `YYYY-MM` — retourne aussi `daysWithActivities` pour le calendrier |

**Réponse attendue — `200 OK` :**
```json
{
  "data": [
    {
      "id": "1",
      "title": "Conférence Tech",
      "description": "Une rencontre dédiée aux passionnés de la technologie...",
      "date": "15 Mai 2026",
      "location": "Amphi A, ENSAM",
      "category": "evenements",
      "urgency": "urgent",
      "image": "https://cdn.example.com/activities/conf-tech.jpg",
      "maxParticipants": 100,
      "currentParticipants": 87,
      "registrationDeadline": "2026-05-10T23:59:00.000Z",
      "organizer": {
        "name": "Club Tech ENSAM",
        "avatar": "https://cdn.example.com/clubs/tech-logo.png"
      },
      "tags": ["IA", "cybersécurité", "web"]
    }
  ],
  "pagination": {
    "currentPage": 1,
    "itemsPerPage": 10,
    "totalItems": 24
  },
  "daysWithActivities": [1, 4, 8, 10, 15]
}
```

> ℹ️ Le champ `daysWithActivities` contient les **numéros de jours** du mois filtré. Il est utilisé par le composant `Calendar` pour afficher les points orange sous les dates concernées.

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `400 Bad Request` | Paramètre invalide |
| `500 Internal Server Error` | Erreur serveur |

---

### 4.2 — `GET /api/activities/:id`
**Nom :** `GET_ACTIVITY_DETAIL`

**Accès :** 🔓 Public

**Description :** Retourne le détail d'une activité ainsi que ses conférences associées. Utilisé par la page `Inscractivite` au montage.

**Réponse attendue — `200 OK` :**
```json
{
  "id": "1",
  "title": "TECH CONF 2026",
  "description": "Une rencontre dédiée aux passionnés de la technologie, l'innovation et la transformation digitale...",
  "date": "15 Mai 2026",
  "location": "Amphi A, ENSAM",
  "category": "evenements",
  "urgency": "urgent",
  "image": "https://cdn.example.com/activities/conf-tech.jpg",
  "maxParticipants": 100,
  "currentParticipants": 87,
  "registrationDeadline": "2026-05-10T23:59:00.000Z",
  "organizer": {
    "name": "Club Tech ENSAM",
    "avatar": "https://cdn.example.com/clubs/tech-logo.png"
  },
  "tags": ["IA", "cybersécurité", "web"],
  "likesCount": 42,
  "conferences": [
    {
      "id": 1,
      "title": "Conférence Tech",
      "subtitle": "Événement majeur de la tech",
      "images": ["https://cdn.example.com/conf/conf1.jpg"],
      "href": "/conference/1"
    },
    {
      "id": 2,
      "title": "Conférence Tech",
      "subtitle": "Événement majeur de la tech",
      "images": ["https://cdn.example.com/conf/conf2.jpg"],
      "href": "/conference/2"
    },
    {
      "id": 3,
      "title": "Conférence Tech",
      "subtitle": "Événement majeur de la tech",
      "images": [
        "https://cdn.example.com/conf/conf3.jpg",
        "https://cdn.example.com/conf/conf4.jpg"
      ],
      "href": "/conference/3"
    }
  ]
}
```

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `404 Not Found` | Activité introuvable |
| `500 Internal Server Error` | Erreur serveur |

---

### 4.3 — `POST /api/activities/:id/register`
**Nom :** `POST_ACTIVITY_REGISTER`

**Accès :** 🔐 Authentifié

**Description :** Inscrit un utilisateur à une activité. Déclenché par le bouton "Confirmez l'inscription".

**Corps de la requête (`application/json`) :**
```json
{
  "nomComplet": "Ahmed Benali",
  "email": "ahmed.benali@example.com",
  "telephone": "0612345678",
  "niveauEtude": "Bac+5 (Master)"
}
```

**Réponse attendue — `201 Created` :**
```json
{
  "success": true,
  "message": "Inscription confirmée",
  "data": {
    "registrationId": "reg_abc123",
    "activityId": "1",
    "nomComplet": "Ahmed Benali",
    "email": "ahmed.benali@example.com",
    "registeredAt": "2026-03-31T10:00:00.000Z"
  }
}
```

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `400 Bad Request` | Données invalides (email malformé, champ manquant) |
| `409 Conflict` | Cet email est déjà inscrit à cette activité |
| `410 Gone` | Plus de places disponibles |
| `422 Unprocessable Entity` | Date limite d'inscription dépassée |
| `500 Internal Server Error` | Erreur serveur |

---

### 4.4 — `GET /api/activities/:id/like`
**Nom :** `GET_ACTIVITY_LIKE_STATUS`

**Accès :** 🔐 Authentifié

**Description :** Retourne l'état du like de l'utilisateur courant. Utilisé par `useActivityLikes` au montage du composant `LikeButton`.

**Réponse attendue — `200 OK` :**
```json
{
  "activityId": "1",
  "likesCount": 42,
  "userLiked": true
}
```

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `401 Unauthorized` | Non authentifié |
| `404 Not Found` | Activité introuvable |
| `500 Internal Server Error` | Erreur serveur |

---

### 4.5 — `POST /api/activities/:id/like`
**Nom :** `POST_ACTIVITY_LIKE`

**Accès :** 🔐 Authentifié

**Description :** Ajoute un like. Déclenché par `toggleLike()` dans `useActivityLikes` quand `userLiked === false`.

**Réponse attendue — `200 OK` :**
```json
{
  "activityId": "1",
  "likesCount": 43,
  "userLiked": true
}
```

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `401 Unauthorized` | Non authentifié |
| `409 Conflict` | Déjà liké |
| `500 Internal Server Error` | Erreur serveur |

---

### 4.6 — `DELETE /api/activities/:id/like`
**Nom :** `DELETE_ACTIVITY_LIKE`

**Accès :** 🔐 Authentifié

**Description :** Retire un like. Déclenché par `toggleLike()` dans `useActivityLikes` quand `userLiked === true`.

**Réponse attendue — `200 OK` :**
```json
{
  "activityId": "1",
  "likesCount": 41,
  "userLiked": false
}
```

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `401 Unauthorized` | Non authentifié |
| `404 Not Found` | Like introuvable |
| `500 Internal Server Error` | Erreur serveur |

---

## 5. Règles de Validation Backend

### Inscription (`POST /api/activities/:id/register`)

| Champ | Règle |
|---|---|
| `nomComplet` | Requis, non vide, max 100 caractères |
| `email` | Requis, format email valide, unique par activité |
| `telephone` | Requis, non vide, max 20 caractères |
| `niveauEtude` | Requis, valeur parmi : `Bac`, `Bac+2`, `Bac+3 (Licence)`, `Bac+5 (Master)`, `Doctorat`, `Autre` |

### Activité

| Champ | Règle |
|---|---|
| `title` | Requis, non vide, max 200 caractères |
| `description` | Optionnel, max 2000 caractères |
| `date` | Requis, string lisible FR (ex: `"15 Mai 2026"`) |
| `location` | Requis, non vide, max 200 caractères |
| `category` | Requis, valeur parmi : `tous`, `formations`, `evenements` |
| `urgency` | Requis, valeur parmi : `urgent`, `normal` |
| `image` | Optionnel, URL absolue valide (JPG/PNG/WebP) |
| `maxParticipants` | Optionnel, entier positif |
| `registrationDeadline` | Optionnel, ISO 8601 |

### Conférence (sous-objet)

| Champ | Règle |
|---|---|
| `title` | Requis, non vide, max 200 caractères |
| `subtitle` | Requis, non vide, max 300 caractères |
| `images` | Requis, tableau de 1 à 2 URLs absolues valides (JPG/PNG/WebP) |
| `href` | Requis, chemin relatif valide (ex: `/conference/1`) |

---

## 6. Format des Erreurs

```json
{
  "status": 409,
  "error": "Conflict",
  "message": "Cet email est déjà inscrit à cette activité",
  "details": {
    "field": "email",
    "reason": "ahmed.benali@example.com est déjà enregistré pour l'activité #1"
  }
}
```

---

## 7. Flux d'Intégration Complet

```
1. Page chargée — montage du composant
   ├─> GET /api/activities/:id
   │     → Titre, description, urgency, likesCount, conférences
   └─> GET /api/activities/:id/like (si utilisateur connecté)
         → Initialiser userLiked et likesCount dans LikeButton

2. Calendrier (composant Calendar)
   └─> GET /api/activities?month=YYYY-MM
         → Récupérer daysWithActivities pour afficher les points orange

3. Changement d'onglet (ActivityTabs)
   └─> GET /api/activities?category={tab}
         → Recharger la liste filtrée

4. Utilisateur clique sur une conférence
   └─> Navigation vers href — aucun appel API

5. Utilisateur clique sur le bouton "+" d'une ActivityCard
   └─> Navigation vers /activities/:id/register — aucun appel API

6. Utilisateur soumet le formulaire d'inscription
   └─> POST /api/activities/:id/register
         → 201 : inscription confirmée
         → 409 : "Vous êtes déjà inscrit"
         → 410 : "Plus de places disponibles"
         → 422 : "Date limite d'inscription dépassée"
         → 400 : erreurs de validation champ par champ

7. Utilisateur clique sur LikeButton
   └─> userLiked === false → POST /api/activities/:id/like
   └─> userLiked === true  → DELETE /api/activities/:id/like
```

---

## 8. Notes Complémentaires

### 8.1 — Priorité d'implémentation recommandée

| Priorité | Endpoint | Raison |
|---|---|---|
| 🔴 Critique | `GET /api/activities/:id` | Données de toute la page (conférences, description, urgency) |
| 🔴 Critique | `POST /api/activities/:id/register` | Fonctionnalité principale de la page |
| 🟡 Important | `GET /api/activities` | Nécessaire pour la liste, les filtres et le calendrier |
| 🟡 Important | `GET/POST/DELETE /api/activities/:id/like` | Fonctionnalité LikeButton |
| 🟢 Optionnel | Pagination côté serveur sur `GET /api/activities` | Pertinent si > 30 activités |

### 8.2 — Niveau d'étude

Les valeurs attendues dans `niveauEtude` sont **fixes** — le backend doit les accepter telles quelles :
```
"Bac" | "Bac+2" | "Bac+3 (Licence)" | "Bac+5 (Master)" | "Doctorat" | "Autre"
```

### 8.3 — Comportement du LikeButton

Le composant `LikeButton` effectue un **optimistic update** (mise à jour locale immédiate avant la réponse serveur). Le backend doit retourner le `likesCount` mis à jour dans chaque réponse POST/DELETE pour resynchroniser l'état si nécessaire.

---

## 9. Résumé des Endpoints

| Méthode | Endpoint | Nom | Accès | Priorité |
|---|---|---|---|---|
| `GET` | `/api/activities` | `GET_ACTIVITIES` | 🔓 Public | 🟡 Important |
| `GET` | `/api/activities/:id` | `GET_ACTIVITY_DETAIL` | 🔓 Public | 🔴 Critique |
| `POST` | `/api/activities/:id/register` | `POST_ACTIVITY_REGISTER` | 🔐 Auth | 🔴 Critique |
| `GET` | `/api/activities/:id/like` | `GET_ACTIVITY_LIKE_STATUS` | 🔐 Auth | 🟡 Important |
| `POST` | `/api/activities/:id/like` | `POST_ACTIVITY_LIKE` | 🔐 Auth | 🟡 Important |
| `DELETE` | `/api/activities/:id/like` | `DELETE_ACTIVITY_LIKE` | 🔐 Auth | 🟡 Important |
