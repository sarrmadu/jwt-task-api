# API de gestion de tâches avec authentification JWT

## Objectifs
Cette API permet de gérer des tâches personnelles (CRUD) tout en intégrant un système d’authentification sécurisé avec JWT.

L'utilisateur peut :  
- S'inscrire et se connecter  
- Obtenir un token JWT  
- Gérer ses propres tâches  

## Technologies utilisées
- Node.js  
- Express.js  
- Bcrypt : pour le hachage des mots de passe  
- Jsonwebtoken : pour la génération et la vérification des tokens  
- UUID : pour générer des identifiants uniques  

## Endpoints

### Tâches
- `GET /api/tasks` : récupérer toutes les tâches  
- `GET /api/tasks/:id` : récupérer une tâche par ID  
- `POST /api/tasks` : créer une tâche  
- `PUT /api/tasks/:id` : mettre à jour une tâche  
- `DELETE /api/tasks/:id` : supprimer une tâche  

### Authentification
- `POST /api/auth/register` : créer un nouvel utilisateur  
  - **Body** : `{ "username": "modou", "password": "1234" }`  
- `POST /api/auth/login` : connecter un utilisateur  
  - **Body** : `{ "username": "modou", "password": "1234" }`  
  - ca va retourner un token JWT  
- `GET /api/auth/me` : récupérer les informations de l’utilisateur connecté  
  - **Header** : `Authorization: Bearer <token>`  

## Authentification
- L’API utilise **JWT** pour sécuriser les routes.  
- Les routes `/api/tasks` sont protégées avec un middleware qui vérifie le token .  

## Exemple d’utilisation
1. S’inscrire : `POST /api/auth/register`  
2. Se connecter : `POST /api/auth/login` → récupérer le token  
3. Vérifier l’utilisateur : `GET /api/auth/me` → utiliser le token dans le header  
4. Gérer les tâches : utiliser le token pour accéder aux endpoints `/api/tasks`
