# Image PHP avec extensions PostgreSQL
FROM php:8.3-cli-bookworm

# Dépendances système + PostgreSQL
RUN apt-get update && apt-get install -y \
    git unzip libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Composer
RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

WORKDIR /var/www/html

# Copier le projet
COPY . .

# Installer les dépendances PHP (les assets sont déjà buildés dans public/)
RUN composer install --no-dev --optimize-autoloader --no-interaction

# Migrations au démarrage + serveur (PORT fourni par Render)
CMD ["sh", "-c", "php artisan config:cache && php artisan route:cache && php artisan migrate --force && php artisan db:seed --force 2>/dev/null || true && exec php artisan serve --host=0.0.0.0 --port=${PORT:-8000}"]
