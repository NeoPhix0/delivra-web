# Audit des API — Delivra Web

**Date :** 08/06/2026  
**Statut global :** ❌ Aucune API réelle implémentée — 100% mock  
**Prochaine étape :** Implémenter le backend et reconnecter tous les appels

---

## 1. Résumé des constats

- **Tous les services API sont mockés** (`src/services/api.js` retourne des données vides ou statiques).
- **Le service d'authentification** (`src/services/unifiedAuthService.js`) est un mock statique avec 3 utilisateurs prédéfinis (admin, driver, client).
- **Le service Socket.io** (`src/services/socketService.js`) est un mock vide — aucune connexion réelle.
- **Le hook `useSocket`** (`src/hooks/useSocket.js`) appelle le service mocké, aucun événement réel n'est écouté.
- **De nombreuses pages utilisent `localStorage`** comme fallback pour le stockage des données (commandes, profil, notifications).
- **3 TODO** majeurs signalent explicitement que tout est à reconnecter.
- **Aucune gestion d'erreur HTTP** standardisée n'est implémentée (pas d'intercepteur Axios, pas de refresh token, etc.).

### Incohérences détectées

| Problème | Détail |
|----------|--------|
| Appels API vs localStorage | Certaines pages utilisent les services mockés, d'autres écrivent/lisent directement dans `localStorage` |
| Format de données incohérent | `deliveryService.createDelivery()` attend un objet et retourne `{ delivery: { id } }` mais `DeliveryTracking.js` utilise `delivery.id` directement |
| Pagination non standardisée | `useApiPagination` s'attend à `result.data` comme tableau, mais les mocks retournent `[]` directement |
| Champs manquants | Le mock `createDelivery` retourne `{ id: 'mock-id' }` mais le frontend attend `delivery.id` — accès à `undefined` |
| Prix en devise mixte | Certaines pages affichent en `DA` (dinars algériens), d'autres en `$` (dollars) — ex: `DeliveryTracking.js` ligne 333 |
| Statuts de livraison | 4 status différents utilisés selon les pages : `['pending','accepted','picked_up','on_the_way','delivered','cancelled']` (DeliveryTracking) vs `['pending','accepted','onTheWay','delivered','cancelled']` (MyOrders) |
| Catégories dupliquées | Les catégories sont codées en dur dans `CreateDelivery.js`, `Dashboard.js` — pas de synchronisation avec une API |
| Route `/client/drivers` | Aucun appel API pour la liste des chauffeurs — données mockées en dur dans le fichier |
| Route `/client/driver-profile/:id` | Aucun appel API — données mockées en dur dans `DRIVERS` |
| WebSocket non implémenté | `socketService.js` et `useSocket.js` sont des coquilles vides |
| Image upload | `uploadDeliveryImage` et `uploadProfilePicture` sont mockés — retournent `{ url: 'mock-url' }` |
| Aucune gestion des tokens expirés | Pas de refresh token, pas de redirection 401 |
| Aucun header d'autorisation | Les services mockés n'incluent pas de header `Authorization: Bearer <token>` |
| `api.js` export `api` inutilisé | L'objet `api` avec méthodes `get/post/put/patch/delete` n'est jamais importé ni utilisé |
| `getMyDeliveries` vs `getDeliveryHistory` | Les deux existent dans `deliveryService`, mais `Dashboard.js` utilise `getDeliveryHistory` et `MyOrders.js` aussi |

---

## 2. Spécification complète des API attendues

### 2.1 Authentification

---

#### `POST /api/auth/login`

**Description :** Authentifier un utilisateur (client, driver ou admin)

**Headers requis :**
```json
{
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "email": "user@example.com",
  "password": "secret"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "token": "jwt_token_string",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "User Name",
    "role": "client|driver|admin",
    "phone": "+213555000000",
    "profile_picture": "https://example.com/avatar.jpg",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 400 | Validation error |
| 401 | Invalid email or password |
| 429 | Too many attempts |

**Utilisé par :**
- `src/context/AuthContext.js` — `login(email, password)` ligne 23
- `src/pages/public/Login.js`

---

#### `POST /api/auth/register`

**Description :** Créer un nouveau compte utilisateur

**Headers requis :**
```json
{
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "email": "user@example.com",
  "password": "secret",
  "full_name": "User Name",
  "phone": "+213555000000",
  "role": "client"
}
```

**Réponse (201 Created) :**
```json
{
  "success": true,
  "token": "jwt_token_string",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "User Name",
    "role": "client",
    "phone": "+213555000000",
    "profile_picture": null,
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 400 | Validation error / Email already exists |
| 422 | Invalid role specified |

**Utilisé par :**
- `src/services/unifiedAuthService.js` — `register(userData)` (mock)
- `src/pages/public/Register.js`

---

#### `POST /api/auth/logout`

**Description :** Déconnecter l'utilisateur et invalider le token

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 401 | Invalid or expired token |

**Utilisé par :**
- `src/context/AuthContext.js` — `logout()` ligne 38
- `src/pages/clients/Profile.js` — `handleLogout()` ligne 136
- `src/pages/driver/Profile.js`

---

#### `POST /api/auth/forgot-password`

**Description :** Envoyer un email de réinitialisation de mot de passe

**Headers requis :**
```json
{
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "email": "user@example.com"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Password reset email sent"
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 404 | Email not found |

**Utilisé par :**
- `src/services/unifiedAuthService.js` — `forgotPassword(email)` (mock)

---

#### `POST /api/auth/reset-password`

**Description :** Réinitialiser le mot de passe avec un token

**Headers requis :**
```json
{
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "token": "reset_token",
  "password": "new_password"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Password reset successful"
}
```

**Utilisé par :**
- `src/services/unifiedAuthService.js` — `resetPassword(token, password)` (mock)

---

#### `POST /api/auth/verify-email`

**Description :** Vérifier l'adresse email

**Headers requis :**
```json
{
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "token": "verification_token"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

**Utilisé par :**
- `src/services/unifiedAuthService.js` — `verifyEmail(token)` (mock)

---

#### `POST /api/auth/refresh-token`

**Description :** Rafraîchir le token JWT avant expiration

**Headers requis :**
```json
{
  "Authorization": "Bearer <refresh_token>",
  "Content-Type": "application/json"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "token": "new_jwt_token_string"
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 401 | Invalid refresh token / Session expired |

**Utilisé par :**
- `src/services/unifiedAuthService.js` — `refreshToken()` (mock)

---

### 2.2 Utilisateur / Profil

---

#### `GET /api/users/profile`

**Description :** Récupérer le profil de l'utilisateur connecté

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "User Name",
    "role": "client|driver|admin",
    "phone": "+213555000000",
    "profile_picture": "https://example.com/avatar.jpg",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 401 | Unauthorized |

**Utilisé par :**
- `src/pages/clients/Profile.js` — `userService.getProfile()` ligne 41
- `src/pages/driver/Profile.js`

---

#### `PUT /api/users/profile`

**Description :** Mettre à jour le profil utilisateur

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "full_name": "New Name",
  "phone": "+213555111111"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "New Name",
    "role": "client",
    "phone": "+213555111111",
    "profile_picture": "https://example.com/avatar.jpg",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 400 | Validation error |
| 401 | Unauthorized |

**Utilisé par :**
- `src/pages/clients/Profile.js` — `userService.updateProfile({ full_name, phone })` ligne 108

---

#### `POST /api/users/profile-picture`

**Description :** Uploader une photo de profil (multipart/form-data)

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "multipart/form-data"
}
```

**Body requête :** FormData avec champ `profilePicture` (fichier image, max 5MB)

**Réponse (200 OK) :**
```json
{
  "success": true,
  "profile_picture": "https://example.com/uploads/avatar.jpg"
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 400 | Invalid file type / File too large |
| 401 | Unauthorized |

**Utilisé par :**
- `src/pages/clients/Profile.js` — `userService.uploadProfilePicture(formData)` ligne 167

---

#### `PUT /api/users/change-password`

**Description :** Changer le mot de passe

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "current_password": "old_password",
  "new_password": "new_password"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 400 | Current password is incorrect |
| 401 | Unauthorized |

**Utilisé par :**
- Non utilisé actuellement dans les pages (mais présent dans `userService`)

---

#### `DELETE /api/users/account`

**Description :** Supprimer le compte utilisateur

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

**Utilisé par :**
- Non utilisé actuellement (mais présent dans `userService`)

---

### 2.3 Livraisons (Client)

---

#### `GET /api/deliveries`

**Alias :** `GET /api/deliveries/history`

**Description :** Récupérer l'historique des livraisons de l'utilisateur connecté

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Query parameters :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `status` | string | Filtrer par statut (pending, accepted, on_the_way, delivered, cancelled) |
| `page` | number | Numéro de page (défaut: 1) |
| `limit` | number | Éléments par page (défaut: 10) |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "deliveries": [
    {
      "id": "uuid",
      "category": "food",
      "status": "pending|accepted|picked_up|on_the_way|delivered|cancelled",
      "pickup_address": "123 Rue A",
      "pickup_contact_name": "Client",
      "pickup_contact_phone": "+213555000000",
      "delivery_address": "456 Rue B",
      "delivery_contact_name": "Destinataire",
      "delivery_contact_phone": "+213555111111",
      "description": "Pizza and drinks",
      "weight": 1.5,
      "total_price": 150,
      "priority": "standard",
      "package_type": "other",
      "image_url": "https://example.com/image.jpg",
      "driver": {
        "id": "uuid",
        "name": "Driver Name",
        "phone": "+213555222222",
        "rating": 4.8
      },
      "rating": 0,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T01:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "has_more": true
  }
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 401 | Unauthorized |

**Utilisé par :**
- `src/pages/clients/MyOrders.js` — `deliveryService.getDeliveryHistory()` ligne 38
- `src/pages/clients/Dashboard.js` — `deliveryService.getDeliveryHistory(userId)` ligne 29

---

#### `GET /api/deliveries/:id`

**Description :** Récupérer les détails d'une livraison spécifique

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la livraison |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "delivery": {
    "id": "uuid",
    "category": "food",
    "status": "pending",
    "pickup_address": "123 Rue A",
    "pickup_contact_name": "Client",
    "pickup_contact_phone": "+213555000000",
    "delivery_address": "456 Rue B",
    "delivery_contact_name": "Destinataire",
    "delivery_contact_phone": "+213555111111",
    "description": "Pizza and drinks",
    "weight": 1.5,
    "total_price": 150,
    "priority": "standard",
    "package_type": "other",
    "image_url": "https://example.com/image.jpg",
    "driver": {
      "id": "uuid",
      "name": "Driver Name",
      "phone": "+213555222222",
      "rating": 4.8,
      "profile_picture": "https://example.com/driver.jpg"
    },
    "driver_info": {
      "name": "Driver Name",
      "phone": "+213555222222"
    },
    "rating": 0,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T01:00:00Z"
  }
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 401 | Unauthorized |
| 404 | Delivery not found |

**Utilisé par :**
- `src/pages/clients/DeliveryTracking.js` — `deliveryService.getDeliveryById(deliveryId)` ligne 63

---

#### `POST /api/deliveries`

**Description :** Créer une nouvelle demande de livraison

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "category_id": "uuid",
  "pickup_address": "123 Rue A",
  "pickup_contact_name": "Customer",
  "pickup_contact_phone": "+213555000000",
  "delivery_address": "456 Rue B",
  "delivery_contact_name": "Recipient",
  "delivery_contact_phone": "+213555111111",
  "description": "Pizza and drinks",
  "weight": 1.5,
  "total_price": 150,
  "priority": "standard",
  "package_type": "other",
  "image_url": "https://example.com/image.jpg"
}
```

**Réponse (201 Created) :**
```json
{
  "success": true,
  "delivery": {
    "id": "uuid",
    "status": "pending",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 400 | Validation error |
| 401 | Unauthorized |
| 422 | Invalid category |

**Utilisé par :**
- `src/pages/clients/CreateDelivery.js` — `deliveryService.createDelivery(deliveryData)` ligne 218

---

#### `POST /api/deliveries/:id/image`

**Description :** Uploader une image pour une livraison

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "multipart/form-data"
}
```

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la livraison |

**Body requête :** FormData avec champ `image`

**Réponse (200 OK) :**
```json
{
  "success": true,
  "image_url": "https://example.com/uploads/delivery.jpg"
}
```

**Utilisé par :**
- `src/pages/clients/CreateDelivery.js` — `deliveryService.uploadDeliveryImage(formData.image)` ligne 179

> ⚠️ Note : Dans le code, `uploadDeliveryImage` est appelé AVANT la création de la livraison, donc l'ID de livraison n'existe pas encore. L'API devrait plutôt accepter l'upload sans ID ou utiliser un upload temporaire.

---

#### `PUT /api/deliveries/:id`

**Description :** Mettre à jour une livraison (ex: ajouter une note)

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la livraison |

**Body requête :**
```json
{
  "rating": 5,
  "review": "Excellent service!"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Delivery updated successfully"
}
```

**Utilisé par :**
- `src/pages/clients/DeliveryTracking.js` — `deliveryService.updateDelivery(deliveryId, { rating, review })` ligne 100

---

#### `PUT /api/deliveries/:id/cancel`

**Description :** Annuler une livraison (statut pending ou accepted uniquement)

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la livraison |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Delivery cancelled successfully"
}
```

**Erreurs possibles :**
| Code | Message |
|------|---------|
| 400 | Cannot cancel delivery in current status |
| 401 | Unauthorized |
| 404 | Delivery not found |

**Utilisé par :**
- `src/pages/clients/DeliveryTracking.js` — `deliveryService.cancelDelivery(deliveryId)` ligne 40
- `src/pages/clients/MyOrders.js` — `deliveryService.cancelDelivery(orderId)` ligne 87

---

#### `GET /api/deliveries/available-drivers`

**Description :** Récupérer les chauffeurs disponibles pour une livraison

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Query parameters :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `pickup_lat` | number | Latitude du point de départ |
| `pickup_lng` | number | Longitude du point de départ |
| `delivery_lat` | number | Latitude de destination |
| `delivery_lng` | number | Longitude de destination |
| `category` | string | Catégorie de la livraison |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "drivers": [
    {
      "id": "uuid",
      "full_name": "Driver Name",
      "rating": 4.8,
      "total_deliveries": 245,
      "price_per_km": 25,
      "distance_km": 3.5,
      "total_price": 88,
      "offer_price": 65,
      "vehicle_type": "scooter|car|bike",
      "experience_years": 2,
      "languages": ["Arabic", "French", "English"],
      "phone": "+213555123456",
      "profile_picture": "https://example.com/driver.jpg",
      "is_online": true
    }
  ]
}
```

**Utilisé par :**
- `src/pages/clients/DriversList.js` — **NON IMPLÉMENTÉ** (données mockées en dur)
- `src/pages/clients/DriverProfilePage.js` — **NON IMPLÉMENTÉ** (données mockées en dur)

---

### 2.4 Catégories

---

#### `GET /api/categories`

**Description :** Récupérer toutes les catégories de livraison

**Réponse (200 OK) :**
```json
{
  "success": true,
  "categories": [
    {
      "id": "uuid",
      "name": "food|grocery|documents|clothing|electronics|other",
      "display_name": "Food",
      "description": "Food delivery",
      "image": "https://example.com/categories/food.jpg",
      "color": "#FF6B35",
      "order_count": 342,
      "is_active": true
    }
  ]
}
```

**Utilisé par :**
- `src/pages/clients/CreateDelivery.js` — `categoryService.getAllCategories()` ligne 189

---

#### `GET /api/categories/popular`

**Description :** Récupérer les catégories les plus populaires

**Réponse (200 OK) :**
```json
{
  "success": true,
  "categories": [
    {
      "id": "uuid",
      "name": "food",
      "display_name": "Food",
      "image": "https://example.com/categories/food.jpg",
      "color": "#FF6B35",
      "order_count": 342
    }
  ]
}
```

**Utilisé par :**
- `src/pages/clients/Dashboard.js` — `categoryService.getPopularCategories()` ligne 30

---

#### `GET /api/categories/:id`

**Description :** Récupérer une catégorie spécifique

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la catégorie |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "category": {
    "id": "uuid",
    "name": "food",
    "display_name": "Food",
    "image": "https://example.com/categories/food.jpg",
    "color": "#FF6B35",
    "order_count": 342,
    "is_active": true
  }
}
```

---

#### `POST /api/categories`

**Description :** Créer une nouvelle catégorie (admin)

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "name": "new_category",
  "display_name": "New Category",
  "description": "Description",
  "image": "https://example.com/image.jpg",
  "color": "#FF6B35",
  "is_active": true
}
```

**Réponse (201 Created) :**
```json
{
  "success": true,
  "category": { "id": "uuid" }
}
```

**Utilisé par :**
- `src/pages/admin/ManageCategories.js`

---

#### `PUT /api/categories/:id`

**Description :** Mettre à jour une catégorie (admin)

**Utilisé par :**
- `src/pages/admin/ManageCategories.js`

---

#### `DELETE /api/categories/:id`

**Description :** Supprimer une catégorie (admin)

**Utilisé par :**
- `src/pages/admin/ManageCategories.js`

---

### 2.5 Notifications

---

#### `GET /api/notifications`

**Description :** Récupérer les notifications de l'utilisateur connecté

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Query parameters :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `is_read` | boolean | Filtrer par statut de lecture |
| `page` | number | Numéro de page |
| `limit` | number | Éléments par page |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "notifications": [
    {
      "id": "uuid",
      "type": "order|driver|promo|rating|info",
      "title": "Order Status Update",
      "message": "Your order has been delivered",
      "is_read": false,
      "data": {
        "delivery_id": "uuid"
      },
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "unread_count": 3
}
```

**Utilisé par :**
- `src/pages/clients/Notifications.js` — `notificationService.getUserNotifications()` ligne 26

---

#### `GET /api/notifications/unread-count`

**Description :** Récupérer le nombre de notifications non lues

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "count": 3
}
```

**Utilisé par :**
- `src/pages/clients/Dashboard.js` — `notificationService.getUnreadCount(userId)` ligne 32
- `src/pages/driver/Dashboard.js` — `notificationService.getUnreadCount(userId)` ligne 37

---

#### `PUT /api/notifications/:id/read`

**Description :** Marquer une notification comme lue

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la notification |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

**Utilisé par :**
- `src/pages/clients/Notifications.js` — `notificationService.markNotificationAsRead(id)` ligne 105

---

#### `PUT /api/notifications/read-all`

**Description :** Marquer toutes les notifications comme lues

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "All notifications marked as read"
}
```

**Utilisé par :**
- `src/pages/clients/Notifications.js` — `notificationService.markAllNotificationsAsRead()` ligne 117

---

#### `DELETE /api/notifications/:id`

**Description :** Supprimer une notification

**Utilisé par :**
- `src/pages/clients/Notifications.js` — `notificationService.deleteNotification(id)` ligne 127

---

### 2.6 Statistiques

---

#### `GET /api/stats/user`

**Description :** Statistiques du tableau de bord client

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "activeOrders": 2,
  "pendingOrders": 1,
  "completedOrders": 15,
  "totalOrders": 20
}
```

**Utilisé par :**
- `src/pages/clients/Dashboard.js` — `statsService.getUserStats(userId)` ligne 31

---

#### `GET /api/stats/driver`

**Description :** Statistiques du tableau de bord chauffeur

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "isOnline": true,
  "earnings": {
    "today_earnings": 850,
    "week_earnings": 4200,
    "month_earnings": 18500
  },
  "completedDeliveries": 523,
  "activeDeliveries": 1,
  "averageRating": 4.8
}
```

**Utilisé par :**
- `src/pages/driver/Dashboard.js` — `statsService.getDriverStats()` ligne 29

---

#### `GET /api/stats/admin`

**Description :** Statistiques du tableau de bord admin

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "totalUsers": 1250,
  "totalDrivers": 85,
  "totalDeliveries": 4520,
  "totalRevenue": 185000,
  "pendingDeliveries": 12,
  "activeDeliveries": 45,
  "completedToday": 89
}
```

**Utilisé par :**
- `src/pages/admin/Dashboard.js` — `statsService.getAdminStats()`

---

### 2.7 Chauffeur (Driver)

---

#### `GET /api/driver/profile`

**Description :** Récupérer le profil du chauffeur connecté

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "driver": {
    "id": "uuid",
    "full_name": "Driver Name",
    "email": "driver@example.com",
    "phone": "+213555000000",
    "profile_picture": "https://example.com/driver.jpg",
    "vehicle_type": "scooter|car|bike",
    "experience_years": 3,
    "languages": ["Arabic", "French"],
    "rating": 4.8,
    "total_deliveries": 523,
    "is_online": true,
    "current_location": {
      "lat": 36.7538,
      "lng": 3.0588
    }
  }
}
```

**Utilisé par :**
- `src/pages/driver/Profile.js` — `driverService.getProfile()`

---

#### `PUT /api/driver/profile`

**Description :** Mettre à jour le profil chauffeur

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "full_name": "New Name",
  "phone": "+213555111111",
  "vehicle_type": "car",
  "languages": ["Arabic", "French", "English"]
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Profile updated successfully"
}
```

---

#### `PUT /api/driver/online-status`

**Description :** Changer le statut en ligne/hors ligne

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "is_online": true
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "is_online": true,
  "message": "Status updated"
}
```

**Utilisé par :**
- `src/pages/driver/Dashboard.js` — `driverService.updateOnlineStatus(!isOnline)` ligne 63

---

#### `PUT /api/driver/location`

**Description :** Mettre à jour la position GPS du chauffeur

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>",
  "Content-Type": "application/json"
}
```

**Body requête :**
```json
{
  "lat": 36.7538,
  "lng": 3.0588
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Location updated"
}
```

---

#### `GET /api/driver/deliveries/available`

**Description :** Récupérer les livraisons disponibles pour les chauffeurs

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "deliveries": [
    {
      "id": "uuid",
      "pickup_address": "123 Rue A",
      "delivery_address": "456 Rue B",
      "distance_km": 3.5,
      "price": 150,
      "category": "food",
      "description": "Pizza",
      "customer_name": "Client Name",
      "customer_phone": "+213555000000",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**Utilisé par :**
- `src/pages/driver/Dashboard.js` — `driverService.getAvailableDeliveries()` ligne 30, 52

---

#### `POST /api/driver/deliveries/:id/accept`

**Description :** Accepter une livraison

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la livraison |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Delivery accepted",
  "delivery": {
    "id": "uuid",
    "status": "accepted"
  }
}
```

**Utilisé par :**
- `src/pages/driver/Dashboard.js` — `driverService.acceptDelivery(deliveryId)` ligne 75

---

#### `POST /api/driver/deliveries/:id/reject`

**Description :** Refuser une livraison

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la livraison |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Delivery rejected"
}
```

**Utilisé par :**
- `src/pages/driver/Dashboard.js` — `driverService.rejectDelivery(deliveryId)` ligne 87

---

#### `GET /api/driver/deliveries`

**Description :** Récupérer l'historique des livraisons du chauffeur

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Query parameters :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `status` | string | Filtrer par statut |
| `page` | number | Numéro de page |
| `limit` | number | Éléments par page |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "deliveries": [
    {
      "id": "uuid",
      "customer_name": "Client",
      "pickup_address": "123 Rue A",
      "delivery_address": "456 Rue B",
      "status": "delivered",
      "driver_earnings": 150,
      "distance_km": 3.5,
      "category": "food",
      "completed_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

#### `PUT /api/driver/deliveries/:id/status`

**Description :** Mettre à jour le statut d'une livraison (picked_up → on_the_way → delivered)

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Paramètres de route :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `id` | string | UUID de la livraison |

**Body requête :**
```json
{
  "status": "picked_up|on_the_way|delivered"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "message": "Status updated"
}
```

**Utilisé par :**
- `src/pages/driver/ActiveDelivery.js` — `driverService.updateDeliveryStatus(...)` (appel non présent dans le code actuel — la mise à jour est locale seulement)

---

#### `GET /api/driver/earnings`

**Description :** Récupérer les gains du chauffeur

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Query parameters :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `period` | string | today, week, month, total |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "earnings": {
    "total": 15000,
    "amount": 850,
    "change": 12.5,
    "percentage_change": "+12.5%",
    "chart_data": [120, 80, 200, 150, 300, 0, 0],
    "transactions": [
      {
        "id": "uuid",
        "customer_name": "Client A",
        "customer": "Client A",
        "amount": 150,
        "driver_earnings": 120,
        "distance": 3.5,
        "completed_at": "2024-01-01T00:00:00Z",
        "date": "2024-01-01T00:00:00Z",
        "created_at": "2024-01-01T00:00:00Z"
      }
    ]
  }
}
```

**Utilisé par :**
- `src/pages/driver/Earnings.js` — `driverService.getEarnings({ period })` ligne 33

---

#### `GET /api/driver/earnings/stats`

**Description :** Résumé des gains (today, week, month)

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "today_earnings": 850,
  "week_earnings": 4200,
  "month_earnings": 18500
}
```

**Utilisé par :**
- `src/pages/driver/Earnings.js` — `driverService.getEarningsStats()` ligne 34

---

### 2.8 Admin

---

#### `GET /api/admin/dashboard`

**Description :** Données du tableau de bord admin

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "totalUsers": 1250,
  "totalDrivers": 85,
  "totalDeliveries": 4520,
  "totalRevenue": 185000,
  "pendingDeliveries": 12,
  "activeDeliveries": 45,
  "completedToday": 89,
  "recentOrders": [],
  "recentUsers": []
}
```

**Utilisé par :**
- `src/pages/admin/Dashboard.js` — `adminService.getDashboard()`

---

#### `GET /api/admin/users`

**Description :** Liste des utilisateurs (admin)

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Query parameters :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `role` | string | Filtrer par rôle |
| `page` | number | Numéro de page |
| `limit` | number | Éléments par page |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "users": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "User Name",
      "role": "client|driver|admin",
      "phone": "+213555000000",
      "is_blocked": false,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**Utilisé par :**
- `src/pages/admin/ManageUsers.js` — `adminService.getUsers()`

---

#### `POST /api/admin/users/:id/block`

**Description :** Bloquer un utilisateur

**Utilisé par :**
- `src/pages/admin/ManageUsers.js` — `adminService.blockUser(userId)`

---

#### `POST /api/admin/users/:id/unblock`

**Description :** Débloquer un utilisateur

**Utilisé par :**
- `src/pages/admin/ManageUsers.js` — `adminService.unblockUser(userId)`

---

#### `DELETE /api/admin/users/:id`

**Description :** Supprimer un utilisateur

**Utilisé par :**
- `src/pages/admin/ManageUsers.js` — `adminService.deleteUser(userId)`

---

#### `GET /api/admin/orders`

**Description :** Liste de toutes les commandes (admin)

**Headers requis :**
```json
{
  "Authorization": "Bearer <token>"
}
```

**Query parameters :**
| Paramètre | Type | Description |
|-----------|------|-------------|
| `status` | string | Filtrer par statut |
| `page` | number | Numéro de page |
| `limit` | number | Éléments par page |

**Réponse (200 OK) :**
```json
{
  "success": true,
  "orders": [
    {
      "id": "uuid",
      "client": { "id": "uuid", "full_name": "Client" },
      "driver": { "id": "uuid", "full_name": "Driver" },
      "status": "pending",
      "total_price": 150,
      "pickup_address": "123 Rue A",
      "delivery_address": "456 Rue B",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**Utilisé par :**
- `src/pages/admin/ManageOrders.js` — `adminService.getOrders()`

---

#### `PUT /api/admin/orders/:id/status`

**Description :** Mettre à jour le statut d'une commande (admin)

**Utilisé par :**
- `src/pages/admin/ManageOrders.js` — `adminService.updateOrderStatus(orderId, status)`

---

#### `GET /api/admin/transactions`

**Description :** Liste des transactions (admin)

**Utilisé par :**
- `src/pages/admin/ManageOrders.js` — `adminService.getTransactions()`

---

#### `GET /api/admin/stats/system`

**Description :** Statistiques système (admin)

**Réponse (200 OK) :**
```json
{
  "success": true,
  "totalUsers": 1250,
  "totalDrivers": 85,
  "totalDeliveries": 4520,
  "totalRevenue": 185000,
  "pendingDeliveries": 12,
  "activeDeliveries": 45,
  "completedToday": 89
}
```

**Utilisé par :**
- `src/pages/admin/Settings.js` — `adminService.getSystemStats()`

---

### 2.9 Blog

---

#### `GET /api/blog/posts`

**Description :** Récupérer tous les articles de blog

**Réponse (200 OK) :**
```json
{
  "success": true,
  "posts": [
    {
      "id": "uuid",
      "title": "Blog Post Title",
      "content": "Full content",
      "author": "Admin",
      "image_url": "https://example.com/blog.jpg",
      "is_published": true,
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

**Utilisé par :**
- `src/pages/public/Blog.js` — `blogService.getAllPosts()`
- `src/pages/admin/ManageBlogs.js` — `blogService.getAllPosts()`

---

#### `POST /api/blog/posts`

**Description :** Créer un article (admin)

**Utilisé par :**
- `src/pages/admin/ManageBlogs.js` — `blogService.createPost(data)`

---

#### `PUT /api/blog/posts/:id`

**Description :** Mettre à jour un article (admin)

**Utilisé par :**
- `src/pages/admin/ManageBlogs.js` — `blogService.updatePost(id, data)`

---

#### `DELETE /api/blog/posts/:id`

**Description :** Supprimer un article (admin)

**Utilisé par :**
- `src/pages/admin/ManageBlogs.js` — `blogService.deletePost(id)`

---

### 2.10 Géolocalisation

---

#### `POST /api/geolocation/geocode`

**Description :** Convertir une adresse en coordonnées GPS

**Body requête :**
```json
{
  "address": "123 Rue A, Algiers"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "lat": 36.7538,
  "lng": 3.0588
}
```

**Utilisé par :**
- `geolocationService.geocodeAddress(address)`

---

#### `POST /api/geolocation/reverse-geocode`

**Description :** Convertir des coordonnées GPS en adresse

**Body requête :**
```json
{
  "lat": 36.7538,
  "lng": 3.0588
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "address": "123 Rue A, Algiers"
}
```

---

#### `POST /api/geolocation/distance`

**Description :** Calculer la distance entre deux points

**Body requête :**
```json
{
  "origin_lat": 36.7538,
  "origin_lng": 3.0588,
  "destination_lat": 36.7138,
  "destination_lng": 3.0788
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "distance": 3.5,
  "unit": "km"
}
```

---

#### `POST /api/geolocation/estimate-time`

**Description :** Estimer le temps de livraison

**Body requête :**
```json
{
  "origin_lat": 36.7538,
  "origin_lng": 3.0588,
  "destination_lat": 36.7138,
  "destination_lng": 3.0788,
  "vehicle_type": "scooter"
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "estimated_time": 15,
  "unit": "min"
}
```

---

### 2.11 Zones de service

---

#### `GET /api/service-zones`

**Description :** Récupérer les zones de service disponibles

**Réponse (200 OK) :**
```json
{
  "success": true,
  "zones": [
    {
      "id": "uuid",
      "name": "Algiers Center",
      "boundaries": {
        "type": "Polygon",
        "coordinates": [[[lat, lng], [lat, lng], ...]]
      },
      "is_active": true
    }
  ]
}
```

---

#### `GET /api/service-zones/:id`

**Description :** Récupérer une zone spécifique

---

#### `POST /api/service-zones/check-point`

**Description :** Vérifier si un point est dans une zone de service

**Body requête :**
```json
{
  "lat": 36.7538,
  "lng": 3.0588
}
```

**Réponse (200 OK) :**
```json
{
  "success": true,
  "in_zone": true
}
```

---

### 2.12 WebSocket (Socket.io)

**Événements attendus :**

| Événement | Direction | Payload | Description |
|-----------|-----------|---------|-------------|
| `connect` | Client → Serveur | `{ token }` | Authentification socket |
| `join_delivery` | Client → Serveur | `{ deliveryId }` | Rejoindre le salon d'une livraison |
| `leave_delivery` | Client → Serveur | `{ deliveryId }` | Quitter le salon |
| `update_location` | Client → Serveur | `{ deliveryId, lat, lng }` | Mise à jour position chauffeur |
| `delivery_status` | Serveur → Client | `{ deliveryId, status, timestamp, driverId, driverInfo }` | Changement de statut |
| `driver_location` | Serveur → Client | `{ deliveryId, lat, lng, timestamp }` | Position du chauffeur |
| `driver_assigned` | Serveur → Client | `{ deliveryId, driverId, driverInfo }` | Chauffeur assigné |
| `new_delivery_request` | Serveur → Client | `{ delivery }` | Nouvelle demande pour les chauffeurs |
| `notification` | Serveur → Client | `{ notification }` | Nouvelle notification |
| `pending_notifications` | Serveur → Client | `{ notifications }` | Notifications en attente |

**Utilisé par :**
- `src/hooks/useSocket.js` — tous les hooks (mockés)
- `src/pages/clients/DeliveryTracking.js` — surveillance temps réel
- `src/pages/driver/Dashboard.js` — réception des nouvelles demandes

---

## 3. Tableau récapitulatif

| Endpoint | Méthode | Utilisé par | Auth requise | Statut |
|----------|---------|-------------|--------------|--------|
| `/api/auth/login` | POST | AuthContext, Login | Non | ⏳ Mock |
| `/api/auth/register` | POST | Register | Non | ⏳ Mock |
| `/api/auth/logout` | POST | AuthContext, Profile | Oui | ⏳ Mock |
| `/api/auth/forgot-password` | POST | unifiedAuthService | Non | ⏳ Mock |
| `/api/auth/reset-password` | POST | unifiedAuthService | Non | ⏳ Mock |
| `/api/auth/verify-email` | POST | unifiedAuthService | Non | ⏳ Mock |
| `/api/auth/refresh-token` | POST | unifiedAuthService | Oui | ⏳ Mock |
| `/api/users/profile` | GET | Profile (client/driver) | Oui | ⏳ Mock |
| `/api/users/profile` | PUT | Profile (client/driver) | Oui | ⏳ Mock |
| `/api/users/profile-picture` | POST | Profile | Oui | ⏳ Mock |
| `/api/users/change-password` | PUT | userService | Oui | 🔴 Non utilisé |
| `/api/users/account` | DELETE | userService | Oui | 🔴 Non utilisé |
| `/api/deliveries` | GET | MyOrders, Dashboard | Oui | ⏳ Mock |
| `/api/deliveries/:id` | GET | DeliveryTracking | Oui | ⏳ Mock |
| `/api/deliveries` | POST | CreateDelivery | Oui | ⏳ Mock |
| `/api/deliveries/:id/image` | POST | CreateDelivery | Oui | ⏳ Mock |
| `/api/deliveries/:id` | PUT | DeliveryTracking (rating) | Oui | ⏳ Mock |
| `/api/deliveries/:id/cancel` | PUT | DeliveryTracking, MyOrders | Oui | ⏳ Mock |
| `/api/deliveries/available-drivers` | GET | DriversList | Oui | 🔴 Non implémenté |
| `/api/categories` | GET | CreateDelivery | Non | ⏳ Mock |
| `/api/categories/popular` | GET | Dashboard | Non | ⏳ Mock |
| `/api/categories/:id` | GET | categoryService | Non | ⏳ Mock |
| `/api/categories` | POST | ManageCategories | Oui (admin) | ⏳ Mock |
| `/api/categories/:id` | PUT | ManageCategories | Oui (admin) | ⏳ Mock |
| `/api/categories/:id` | DELETE | ManageCategories | Oui (admin) | ⏳ Mock |
| `/api/notifications` | GET | Notifications | Oui | ⏳ Mock |
| `/api/notifications/unread-count` | GET | Dashboard (client/driver) | Oui | ⏳ Mock |
| `/api/notifications/:id/read` | PUT | Notifications | Oui | ⏳ Mock |
| `/api/notifications/read-all` | PUT | Notifications | Oui | ⏳ Mock |
| `/api/notifications/:id` | DELETE | Notifications | Oui | ⏳ Mock |
| `/api/stats/user` | GET | Dashboard (client) | Oui | ⏳ Mock |
| `/api/stats/driver` | GET | Dashboard (driver) | Oui | ⏳ Mock |
| `/api/stats/admin` | GET | Dashboard (admin) | Oui | ⏳ Mock |
| `/api/driver/profile` | GET | Driver Profile | Oui | ⏳ Mock |
| `/api/driver/profile` | PUT | Driver Profile | Oui | ⏳ Mock |
| `/api/driver/online-status` | PUT | Driver Dashboard | Oui | ⏳ Mock |
| `/api/driver/location` | PUT | Driver | Oui | ⏳ Mock |
| `/api/driver/deliveries/available` | GET | Driver Dashboard | Oui | ⏳ Mock |
| `/api/driver/deliveries/:id/accept` | POST | Driver Dashboard | Oui | ⏳ Mock |
| `/api/driver/deliveries/:id/reject` | POST | Driver Dashboard | Oui | ⏳ Mock |
| `/api/driver/deliveries` | GET | Driver | Oui | ⏳ Mock |
| `/api/driver/deliveries/:id/status` | PUT | ActiveDelivery | Oui | ⏳ Mock |
| `/api/driver/earnings` | GET | Earnings | Oui | ⏳ Mock |
| `/api/driver/earnings/stats` | GET | Earnings | Oui | ⏳ Mock |
| `/api/admin/dashboard` | GET | Admin Dashboard | Oui (admin) | ⏳ Mock |
| `/api/admin/users` | GET | ManageUsers | Oui (admin) | ⏳ Mock |
| `/api/admin/users/:id/block` | POST | ManageUsers | Oui (admin) | ⏳ Mock |
| `/api/admin/users/:id/unblock` | POST | ManageUsers | Oui (admin) | ⏳ Mock |
| `/api/admin/users/:id` | DELETE | ManageUsers | Oui (admin) | ⏳ Mock |
| `/api/admin/orders` | GET | ManageOrders | Oui (admin) | ⏳ Mock |
| `/api/admin/orders/:id/status` | PUT | ManageOrders | Oui (admin) | ⏳ Mock |
| `/api/admin/transactions` | GET | ManageOrders | Oui (admin) | ⏳ Mock |
| `/api/admin/stats/system` | GET | Settings | Oui (admin) | ⏳ Mock |
| `/api/blog/posts` | GET | Blog | Non | ⏳ Mock |
| `/api/blog/posts` | POST | ManageBlogs | Oui (admin) | ⏳ Mock |
| `/api/blog/posts/:id` | PUT | ManageBlogs | Oui (admin) | ⏳ Mock |
| `/api/blog/posts/:id` | DELETE | ManageBlogs | Oui (admin) | ⏳ Mock |
| `/api/geolocation/geocode` | POST | geolocationService | Non | ⏳ Mock |
| `/api/geolocation/reverse-geocode` | POST | geolocationService | Non | ⏳ Mock |
| `/api/geolocation/distance` | POST | geolocationService | Non | ⏳ Mock |
| `/api/geolocation/estimate-time` | POST | geolocationService | Non | ⏳ Mock |
| `/api/service-zones` | GET | serviceZoneService | Non | ⏳ Mock |
| `/api/service-zones/:id` | GET | serviceZoneService | Non | ⏳ Mock |
| `/api/service-zones/check-point` | POST | serviceZoneService | Non | ⏳ Mock |

**Légende :**  
- ✅ Implémenté (réel)  
- ⏳ Mock (à implémenter)  
- 🔴 Non utilisé / Obsolète  
- ❌ Manquant

---

## 4. WebSocket (Socket.io)

| Événement | Direction | Payload | Utilisé par | Statut |
|-----------|-----------|---------|-------------|--------|
| `connect` | Client → Serveur | `{ token }` | useSocket | ⏳ Mock |
| `join_delivery` | Client → Serveur | `{ deliveryId }` | useSocket, DeliveryTracking | ⏳ Mock |
| `leave_delivery` | Client → Serveur | `{ deliveryId }` | useSocket | ⏳ Mock |
| `update_location` | Client → Serveur | `{ deliveryId, lat, lng }` | useSocket | ⏳ Mock |
| `delivery_status` | Serveur → Client | `{ deliveryId, status, timestamp, driverId, driverInfo }` | DeliveryTracking | ⏳ Mock |
| `driver_location` | Serveur → Client | `{ deliveryId, lat, lng, timestamp }` | DeliveryTracking | ⏳ Mock |
| `driver_assigned` | Serveur → Client | `{ deliveryId, driverId, driverInfo }` | DeliveryTracking | ⏳ Mock |
| `new_delivery_request` | Serveur → Client | `{ delivery }` | DriverDashboard | ⏳ Mock |
| `notification` | Serveur → Client | `{ notification }` | useSocket | ⏳ Mock |
| `pending_notifications` | Serveur → Client | `{ notifications }` | useSocket | ⏳ Mock |

---

## 5. Points bloquants et recommandations

### 5.1 Bloquants critiques

1. **Architecture API manquante** — Aucun backend n'est connecté. Toute l'application tourne sur des mocks.
2. **Incohérence des status** — Les statuts de livraison varient entre les pages. Il faut une liste unique et partagée :
   - `pending` → `accepted` → `picked_up` → `on_the_way` → `delivered` | `cancelled`
3. **Dualité localStorage/API** — MyOrders écrit dans localStorage ET appelle l'API. En production, localStorage ne doit être qu'un cache.
4. **Upload d'image avant création de livraison** — `CreateDelivery.js` upload l'image avant d'avoir un ID de livraison. À repenser (upload temporaire → création → association).
5. **Devise mixte** — Certains composants affichent en DA (dinars algériens), d'autres en `$`. Standardiser en DA.

### 5.2 Recommandations

1. **Créer un intercepteur Axios** avec injection automatique du token JWT et refresh automatique.
2. **Centraliser les status** dans un fichier de constantes partagé.
3. **Normaliser les réponses API** : toujours retourner `{ success, data, message }`.
4. **Implémenter la pagination** : toutes les listes doivent supporter `{ page, limit, total, has_more }`.
5. **Remplacer les données mockées** des chauffeurs (`DriversList.js`) par un appel API.
6. **Standardiser les noms de champs** entre frontend et backend (snake_case côté API, camelCase côté React).
7. **Ajouter une gestion d'erreur centralisée** avec toast et log.
8. **Implémenter un système de cache** avec React Query ou SWR plutôt que localStorage.
9. **Documenter le contrat d'interface** avant de coder le backend.

---

## 6. Fichiers impactés par le refactoring API

| Fichier | API utilisée | Priorité |
|---------|-------------|----------|
| `src/services/api.js` | Tous les services (refonte complète) | 🔴 Haute |
| `src/services/unifiedAuthService.js` | Authentification | 🔴 Haute |
| `src/services/socketService.js` | WebSocket | 🔴 Haute |
| `src/hooks/useSocket.js` | WebSocket | 🔴 Haute |
| `src/context/AuthContext.js` | Login/Logout | 🔴 Haute |
| `src/pages/clients/CreateDelivery.js` | Création livraison + catégories | 🟠 Moyenne |
| `src/pages/clients/Dashboard.js` | Stats + livraisons + notifications | 🟠 Moyenne |
| `src/pages/clients/DeliveryTracking.js` | Livraison + WebSocket | 🟠 Moyenne |
| `src/pages/clients/MyOrders.js` | Historique livraisons | 🟠 Moyenne |
| `src/pages/clients/Notifications.js` | Notifications CRUD | 🟠 Moyenne |
| `src/pages/clients/Profile.js` | Profil utilisateur | 🟠 Moyenne |
| `src/pages/clients/DriversList.js` | Liste chauffeurs (à créer) | 🟠 Moyenne |
| `src/pages/driver/Dashboard.js` | Stats + livraisons disponibles | 🟠 Moyenne |
| `src/pages/driver/Earnings.js` | Gains + transactions | 🟠 Moyenne |
| `src/pages/driver/ActiveDelivery.js` | Mise à jour statut | 🟠 Moyenne |
| `src/pages/driver/Profile.js` | Profil chauffeur | 🟠 Moyenne |
| `src/pages/admin/Dashboard.js` | Stats admin | 🟢 Basse |
| `src/pages/admin/ManageUsers.js` | CRUD utilisateurs | 🟢 Basse |
| `src/pages/admin/ManageOrders.js` | CRUD commandes | 🟢 Basse |
| `src/pages/admin/ManageCategories.js` | CRUD catégories | 🟢 Basse |
| `src/pages/admin/ManageBlogs.js` | CRUD blog | 🟢 Basse |

---

*Document généré le 08/06/2026 par analyse statique du code source.  
Tous les endpoints listés sont déduits des appels frontend et peuvent nécessiter des ajustements lors de l'implémentation réelle du backend.*