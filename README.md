# Smartcore Gestion

Système de gestion complet pour Smartcore Express : Zelle, Colis, Dettes, Crédits et Commandes.

## Prérequis

- PHP 8.2+
- Composer
- Node.js & npm
- Base de données : PostgreSQL (Docker), MySQL ou SQLite (activer l’extension `pdo_sqlite` dans `php.ini` pour SQLite)

## Installation

### Option Docker (PostgreSQL)

```bash
# Démarrer PostgreSQL
docker compose up -d

# Dans .env, modifier :
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5433
DB_DATABASE=smartcore
DB_USERNAME=smartcore
DB_PASSWORD=smartcore_secret

# Puis migrer
php artisan migrate
```

### Installation standard

1. **Dépendances PHP**
   ```bash
   composer install
   ```

2. **Dépendances JavaScript**
   ```bash
   npm install
   ```

3. **Fichier d’environnement**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Base de données**
   
   Pour **SQLite** (vérifier que l’extension est activée dans `php.ini`) :
   ```bash
   touch database/database.sqlite
   php artisan migrate
   ```
   
   Pour **MySQL**, renseigner dans `.env` :
   ```
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=smartcore
   DB_USERNAME=root
   DB_PASSWORD=
   ```
   puis :
   ```bash
   php artisan migrate
   ```

5. **Stockage (images des commandes)**
   ```bash
   php artisan storage:link
   ```

6. **Compilation des assets**
   ```bash
   npm run build
   ```

## Lancement

```bash
# Terminal 1 - serveur PHP
php artisan serve

# Terminal 2 - Vite (en développement)
npm run dev
```

Ouvrir http://localhost:8000

## Fonctionnalités

- **Dashboard** : indicateurs Zelle du mois, colis, dettes, crédits, commandes impayées  
- **Zelle** : enregistrement des transferts, filtres, export CSV  
- **Colis** : lots par date, calcul de prix (poids, iPhone, laptop), création auto de dettes  
- **Dettes** : gestion et paiements partiels  
- **Crédits** : enregistrement, remboursement, application sur dettes  
- **Commandes** : enregistrement, jusqu’à 5 captures, création automatique de dettes impayées  

## Export

Chaque module propose une **exportation CSV** (ouvrable dans Excel) : rapport mensuel ou par lot pour les colis.
