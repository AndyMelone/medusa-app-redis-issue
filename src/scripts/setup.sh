#!/bin/sh

# Charger le .env
if [ -f .env ]; then
  set -a
  . ./.env
  set +a
else
  echo "Erreur : Fichier .env introuvable."
  exit 1
fi

# Variables par défaut
ADMIN_EMAIL=${ADMIN_EMAIL:-admin@medusajs.com}
ADMIN_PASSWORD=${ADMIN_PASSWORD:-supersecret}

# Prédeploy
yarn run predeploy
if [ $? -ne 0 ]; then
  echo "Les migrations ont déjà été appliquées ou une erreur s'est produite. Poursuite..."
fi

# Création de l'utilisateur Medusa
npx medusa user -e "$ADMIN_EMAIL" -p "$ADMIN_PASSWORD"
if [ $? -ne 0 ]; then
  echo "L'utilisateur avec l'email $ADMIN_EMAIL existe déjà ou une erreur s'est produite. Poursuite..."
fi

# Démarrage du serveur
echo "Démarrage du serveur (par défaut) sur le port $APP_PORT"
pm2 start --name medusa-"$STORE_NAME" "yarn run dev --port $APP_PORT"

# Logs
pm2 logs
