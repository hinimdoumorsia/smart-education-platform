# README — Intégration Backend : Page `ActivitiesPage`

> **Destinataires :** Équipe Backend  
> **Page concernée :** `frontend/src/pages/activities/ActivitiesPage.tsx`  
> **Statut actuel :** Frontend mocké (données hardcodées) — en attente d'intégration backend

---

## 1. Contexte

La page `ActivitiesPage` est la page publique de la plateforme CEEAM dédiée à la gestion et l'affichage des activités étudiantes. Elle est **entièrement publique** (aucune authentification requise pour la consulter). Elle gère :

- L'affichage d'une grille d'activités filtrables par catégorie (Sport, Culture, Social, Académique, Bénévolat)
- La liste des événements à venir avec pagination ("Voir plus / Voir moins")
- Le système de "stars" (favoris) sur les activités — interaction utilisateur
- Un formulaire de proposition d'activité (lien vers une autre page)
- L'affichage de badges "À venir" sur les activités concernées

---

## 2. ⚠️ Modifications Frontend Requises

> **ATTENTION** — Le frontend contient des données hardcodées. Les tableaux `activities[]` et `upcomingEvents[]` sont actuellement définis en dur dans le composant. Le backend devra fournir ces données via API, et le frontend devra être modifié pour les consommer.

### 2.1 — Données à remplacer par des appels API

| Donnée actuelle | Action requise |
|---|---|
| Tableau `activities[]` hardcodé | Remplacer par `GET /api/activities` |
| Tableau `upcomingEvents[]` hardcodé | Remplacer par `GET /api/activities/events/upcoming` |
| Tableau `filters[]` hardcodé | Peut rester statique OU venir de `GET /api/activities/categories` |

### 2.2 — Gestion des stars (favoris)

Le système de stars est aujourd'hui **purement local** (state React, non persisté). Pour persister les votes :

- Ajouter un appel `POST /api/activities/:id/star` au clic sur le bouton étoile
- Si l'utilisateur est connecté → appel authentifié. Si non connecté → rediriger vers login OU stocker en `localStorage` temporairement
- Le champ `stars` dans la réponse de `GET /api/activities` doit renvoyer le compte actuel depuis la base de données

### 2.3 — Champ image non fonctionnel

> ⚠️ Les cards d'activités affichent actuellement un simple **dégradé orange** à la place d'une vraie image. Le frontend utilise `/api/placeholder/400/300` comme valeur. Le backend doit fournir une URL d'image valide.  
> **Modification frontend recommandée :** remplacer le `div` gradient par un `<img src={activity.image} />` avec fallback sur le gradient si l'image est absente.

### 2.4 — Bouton "Plus d'infos" non fonctionnel

> ⚠️ Le bouton "Plus d'infos" sur chaque card est un `<button>` simple sans navigation. La page de détail `/activities/:id` n'est **pas encore créée** côté frontend. À coordonner avec l'équipe frontend avant d'implémenter l'endpoint de détail.

### 2.5 — Lien "S'inscrire" générique

Le bouton S'inscrire dans les événements est un `<Link to="/inscription-activity">` générique. Si l'inscription doit être liée à un événement spécifique, modifier le frontend pour passer l'id : `/inscription-activity?eventId=:id`.

---

## 3. Interfaces TypeScript de Référence

Le frontend attend les structures suivantes. **Tout échange API doit respecter strictement ces contrats.**

### 3.1 — Interface `Activity`

```typescript
export interface Activity {
  id: number;              // Identifiant unique de l'activité
  title: string;           // Titre de l'activité
  category: string;        // 'Sport' | 'Culture' | 'Social' | 'Académique' | 'Bénévolat'
  description: string;     // Description courte (affichée sur la card)
  longDescription: string; // Description longue (visible au survol de la card)
  date: string;            // Date formatée lisible (ex: '15 Mars 2026')
  location: string;        // Lieu de l'activité
  participants: number;    // Nombre de participants
  duration: string;        // Durée lisible (ex: '2h30', '48h', 'Journée complète')
  image: string;           // URL absolue de l'image de couverture
  stars: number;           // Nombre total de stars (votes favoris)
  isUpcoming?: boolean;    // Affiche le badge 'À venir' si true (calculé par le backend)
}
```

### 3.2 — Interface `UpcomingEvent`

```typescript
export interface UpcomingEvent {
  id: number;        // Identifiant unique de l'événement
  title: string;     // Titre de l'événement
  date: string;      // Date formatée (ex: '15 Mars 2026')
  time: string;      // Heure formatée (ex: '14h00')
  location: string;  // Lieu de l'événement
}
```

---

## 4. Endpoints Requis

> 🔓 **Tous les endpoints de cette page sont PUBLICS** (sauf le endpoint de star — voir section 4.4).  
> Aucun JWT Bearer token n'est nécessaire pour récupérer les activités et événements.

### Résumé

| Méthode | Endpoint | Accès | Description |
|---|---|---|---|
| `GET` | `/api/activities` | 🔓 Public | Liste toutes les activités (filtrables) |
| `GET` | `/api/activities/events/upcoming` | 🔓 Public | Liste des événements à venir |
| `GET` | `/api/activities/categories` | 🔓 Public | Liste des catégories disponibles |
| `POST` | `/api/activities/:id/star` | 🔒 Privé* | Ajouter / retirer une star sur une activité |

*\* Voir section 4.4 pour le choix de stratégie.*

---

### 4.1 — `GET /api/activities`
**Nom :** `GET_ACTIVITIES`

**Accès :** 🔓 Public — Aucune authentification requise.

**Description :** Récupère la liste des activités, avec filtrage optionnel par catégorie.

**Paramètres de requête (query string) :**

| Paramètre | Type | Requis | Description |
|---|---|---|---|
| `category` | `string` | Non | Filtre par catégorie : `Sport` \| `Culture` \| `Social` \| `Académique` \| `Bénévolat` |
| `page` | `integer` | Non | Numéro de page (défaut: `1`) |
| `limit` | `integer` | Non | Nombre d'activités par page (défaut: `20`) |

**Réponse attendue — `200 OK` :**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Tournoi de Football",
      "category": "Sport",
      "description": "Participez à notre tournoi annuel de football inter-promotions",
      "longDescription": "Un événement sportif majeur réunissant toutes les promotions dans une compétition amicale mais intense. Prix pour les vainqueurs !",
      "date": "15 Mars 2026",
      "location": "Stade universitaire",
      "participants": 128,
      "duration": "2h30",
      "image": "https://cdn.example.com/activities/football.jpg",
      "stars": 42,
      "isUpcoming": true
    }
  ],
  "total": 6,
  "page": 1,
  "limit": 20
}
```

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `400 Bad Request` | Paramètre de filtre invalide |
| `500 Internal Server Error` | Erreur serveur |

---

### 4.2 — `GET /api/activities/events/upcoming`
**Nom :** `GET_UPCOMING_EVENTS`

**Accès :** 🔓 Public — Aucune authentification requise.

**Description :** Récupère la liste des événements à venir, triés par date croissante.

**Paramètres de requête (query string) :**

| Paramètre | Type | Requis | Description |
|---|---|---|---|
| `limit` | `integer` | Non | Nombre max d'événements à retourner (défaut: `8`) |

> Le frontend affiche 4 événements par défaut, puis révèle les suivants via "Voir plus". Envoyer 8 événements dans la réponse initiale suffit.

**Réponse attendue — `200 OK` :**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Tournoi de Football",
      "date": "15 Mars 2026",
      "time": "14h00",
      "location": "Stade universitaire"
    }
  ],
  "total": 8
}
```

> ⚠️ **Format des dates :** Le frontend affiche directement les champs `date` et `time` sans transformation. Respecter les formats : `date` → `"15 Mars 2026"` (string localisé FR), `time` → `"14h00"`.

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `500 Internal Server Error` | Erreur serveur |

---

### 4.3 — `GET /api/activities/categories`
**Nom :** `GET_ACTIVITY_CATEGORIES`

**Accès :** 🔓 Public

**Description :** Récupère la liste des catégories disponibles pour le filtre.

> ℹ️ **Optionnel pour la v1** — Les catégories peuvent rester hardcodées côté frontend si elles ne changent pas.

**Réponse attendue — `200 OK` :**
```json
{
  "categories": ["Tous", "Sport", "Culture", "Social", "Académique", "Bénévolat"]
}
```

---

### 4.4 — `POST /api/activities/:id/star`
**Nom :** `TOGGLE_ACTIVITY_STAR`

**Accès :** 🔒 Privé (recommandé) **ou** 🔓 Public avec rate-limiting par IP

**Description :** Ajoute ou retire une star (favori) sur une activité. Comportement toggle.

> **Stratégie recommandée :**
> - **Option A (simple) :** endpoint public avec rate-limiting par IP. Pas d'auth requise.
> - **Option B (robuste) :** endpoint privé, 1 star par utilisateur par activité. Retourner `409` si déjà starré. Si l'utilisateur n'est pas connecté et que l'option B est choisie, le frontend redirigera vers `/login`.

**Paramètres :**

| Paramètre | Type | Emplacement | Description |
|---|---|---|---|
| `id` | `integer` | URL path | Identifiant de l'activité |

**Réponse attendue — `200 OK` :**
```json
{
  "stars": 43,
  "isStarred": true
}
```

**Réponses d'erreur :**

| Code | Description |
|---|---|
| `401 Unauthorized` | Token manquant ou invalide (si option B) |
| `404 Not Found` | Activité introuvable |
| `409 Conflict` | Activité déjà starrée par cet utilisateur (si option B) |
| `429 Too Many Requests` | Rate limit dépassé (si option A) |

---

## 5. Règles de Validation Backend

| Champ | Règle |
|---|---|
| `title` | Requis, non vide, max 200 caractères |
| `category` | Requis, valeur parmi : `Sport`, `Culture`, `Social`, `Académique`, `Bénévolat` |
| `description` | Requis, max 300 caractères |
| `longDescription` | Requis, max 1000 caractères |
| `date` | Requis, string localisé FR (ex: `"15 Mars 2026"`) OU ISO 8601 — à aligner avec le frontend |
| `location` | Requis, non vide, max 200 caractères |
| `participants` | Requis, entier positif |
| `duration` | Requis, string libre (ex: `"2h30"`, `"48h"`, `"Journée complète"`) |
| `image` | Optionnel, URL absolue valide. Si absent → le frontend affiche le dégradé de fallback |
| `stars` | Entier >= 0, géré exclusivement par le backend |
| `isUpcoming` | **Booléen calculé automatiquement** selon la date de l'activité (voir note ci-dessous) |

> ⚡ **Calcul automatique de `isUpcoming` :** Ce champ doit être dérivé de la date de l'activité par le backend. Règle suggérée : `isUpcoming = true` si la date est dans les **30 prochains jours**. Ne pas laisser ce champ à la main de l'admin ou du frontend.

---

## 6. Format des Erreurs

Le frontend attend des erreurs dans le format suivant pour afficher des messages à l'utilisateur :

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Description lisible de l'erreur",
  "details": {
    "field": "category",
    "reason": "Valeur 'Musique' non supportée. Valeurs acceptées : Sport, Culture, Social, Académique, Bénévolat"
  }
}
```

---

## 7. Flux d'Intégration Complet

```
1. Page chargée (montage du composant)
   ├─> GET /api/activities                      → Charger activities[] depuis l'API
   └─> GET /api/activities/events/upcoming      → Charger upcomingEvents[] depuis l'API

2. Utilisateur clique sur un filtre de catégorie
   └─> GET /api/activities?category=Sport       → Refiltrer les résultats
       (OU filtrer côté client si toutes les activités sont déjà chargées — à aligner)

3. Utilisateur clique sur "Voir plus" dans les événements
   └─> Afficher les événements déjà chargés (pagination locale dans le state React)

4. Utilisateur clique sur une étoile
   └─> POST /api/activities/:id/star
       ├─> 200 OK  → Mettre à jour le compteur stars dans le state React
       └─> 401     → Rediriger vers /login (si option B — auth requise)

5. Utilisateur clique sur "Plus d'infos"
   └─> Naviguer vers /activities/:id  (⚠️ page non encore créée — à coordonner)

6. Utilisateur clique sur "S'inscrire"
   └─> Naviguer vers /inscription-activity (route déjà définie dans le frontend)

7. Utilisateur clique sur "Proposer une activité"
   └─> Naviguer vers /proposer-activite (route déjà définie dans le frontend)
```

---

## 8. Notes Complémentaires

### 8.1 — Filtrage : côté serveur ou côté client ?

Le frontend applique actuellement le filtre de catégorie **côté client** (simple `.filter()` JavaScript). Deux stratégies possibles :

- **Option A (v1 simple) :** Charger toutes les activités une fois via `GET /api/activities`, puis filtrer en JavaScript. Simple mais ne scale pas.
- **Option B (recommandé si > 50 activités) :** Appeler `GET /api/activities?category=Sport` à chaque changement de filtre. Modifier le frontend en conséquence.

### 8.2 — Pagination des événements à venir

Le frontend affiche 4 événements par défaut puis un bouton "Voir plus" pour afficher les 4 suivants (logique locale dans le state React). **Recommandé pour la v1 :** envoyer tous les événements (max 8-10) dans la réponse initiale et laisser le frontend gérer l'affichage progressif.

### 8.3 — Lien "Plus d'infos" non implémenté

> ⚠️ Le bouton "Plus d'infos" sur chaque card est un `<button>` simple sans navigation vers une page de détail. Pour l'intégration complète, il faudra soit : **(a)** ajouter un lien `<Link to="/activities/:id">`, soit **(b)** ouvrir une modale avec les détails complets. À coordonner avec l'équipe frontend avant d'implémenter un endpoint `GET /api/activities/:id`.

---

## 9. Résumé des Endpoints

| Méthode | Endpoint | Nom | Accès | Description |
|---|---|---|---|---|
| `GET` | `/api/activities` | `GET_ACTIVITIES` | 🔓 Public | Liste toutes les activités |
| `GET` | `/api/activities/events/upcoming` | `GET_UPCOMING_EVENTS` | 🔓 Public | Événements à venir |
| `GET` | `/api/activities/categories` | `GET_ACTIVITY_CATEGORIES` | 🔓 Public | Catégories disponibles |
| `POST` | `/api/activities/:id/star` | `TOGGLE_ACTIVITY_STAR` | 🔒 Privé* | Toggle star sur une activité |

*\* Voir section 4.4 pour le choix de stratégie d'authentification des stars.*

> ⚠️ Aucune des données de cette page ne nécessite d'authentification pour la lecture. Seule l'action de "starrer" une activité peut nécessiter une authentification selon la stratégie choisie.
