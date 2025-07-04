# Web Applications – Projet d’examen (Restaurant) (2024/2025)

# Projet Restaurant – README

# Présentation
Cette application web permet aux utilisateurs de consulter le menu d’un restaurant, de personnaliser et passer des commandes, de gérer leurs commandes et d’annuler celles-ci avec un code secret.
Elle est composée d’un backend Node.js/Express et d’un frontend React/Bootstrap.

# Fonctionnalités principales
1. Menu public
Accessible à tous (connecté ou non).
Affiche la liste des plats de base, tailles, ingrédients (avec prix et quantités restantes), contraintes (incompatibilités et dépendances).
Les ingrédients épuisés sont clairement indiqués.
2. Authentification
Connexion par nom d’utilisateur et mot de passe.
Saisie d’un code secret (champ "secret") pour activer certaines fonctionnalités (ex : annulation de commande).
3. Création de commande
Un utilisateur connecté peut créer une commande :
Choix du plat, de la taille, des ingrédients (dans la limite de la taille et des stocks).
Les ingrédients incompatibles sont désactivés automatiquement.
Les dépendances sont gérées automatiquement.
Le prix total est calculé dynamiquement.
Les ingrédients épuisés ne sont pas sélectionnables.
4. Gestion des stocks
À chaque commande, la quantité des ingrédients utilisés est décrémentée.
Lors de l’annulation d’une commande, les quantités sont restaurées (sans dépasser la quantité initiale).
5. Liste et détail des commandes
Un utilisateur connecté peut consulter la liste de ses commandes passées.
Chaque commande peut être consultée en détail (plat, taille, ingrédients, prix, statut).
6. Annulation de commande
Un utilisateur peut annuler une commande confirmée.
L’annulation nécessite la saisie du code secret associé à l’utilisateur.
Les ingrédients utilisés sont remis en stock.
7. Déconnexion
L’utilisateur peut se déconnecter à tout moment, ce qui le ramène au menu public.
8. Interface moderne
Utilisation de Bootstrap pour une interface claire, responsive et agréable.
Les messages d’erreur et de succès sont affichés de façon visible.
Navigation fluide entre les différentes pages.
Structure technique
Backend : Node.js, Express, Passport (auth), SQLite (base de données).
Frontend : React, React Router, Bootstrap.
Sécurité : Vérification des droits côté serveur pour toutes les opérations sensibles.
Lancement
Installer les dépendances côté serveur et client (npm install).
Lancer le backend (node server/index.js).
Lancer le frontend (npm run dev dans le dossier client).
Accéder à l’application sur http://localhost:5173.
Pour plus de détails, consulte le code source ou contacte le développeur.



# Cloner le dépôt (Installation & Lancement)

1. git clone https://github.com/ton-utilisateur/projet-restaurant.git
cd projet-restaurant

2. Installation backend
cd server
npm install

3. Installation frontend
cd ../client
npm install

4. Lancer le projet
 # backend
cd server
node index.js

 # Frontend (dans un autre terminal)
cd client
npm run dev


# Accès à l’interface
Rendez-vous sur http://localhost:5173

# Utilisateurs de test

Pour te connecter, utilise un utilisateur présent dans la base de données restaurant.db.sql.
Chaque utilisateur possède un code secret pour l’annulation de commande.

# Technologies utilisées
Frontend : React.js, Bootstrap
Backend : Node.js, Express, Passport.js, SQLite3
Sécurité : Sessions, authentification locale, code secret pour annulation


# Base de données : SQLite# restaurant.db.sql
 exécution de la bdd (si n'aviez pas restaurant.db ) : sqlite3 restaurant.db < restaurant.db.sql# tessa
