#!/bin/bash
GREEN="\033[0;32m"
YELLOW="\033[1;33m"
RED="\033[0;31m"
BLUE="\033[0;34m"
NC="\033[0m"


echo -e "${BLUE}🚀 Déploiement de l'application 93SPIRITS...${NC}"


echo -e "${YELLOW}⏹ Arrêt des conteneurs existants...${NC}"
docker compose down -v


echo -e "${GREEN}⬆️  Démarrage des conteneurs en arrière-plan...${NC}"
docker compose up -d --build

# Wait max 5 minutes for the containers to start
echo -e "${BLUE}🔍 Vérification de l'état des conteneurs...${NC}"
timeout 300 bash -c 'while ! docker ps -q; do sleep 1; done'
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Les conteneurs n'ont pas démarré après 5 minutes.${NC}"
    exit 1
fi

echo -e "\n${GREEN}✅ Déploiement terminé ! ${NC}"
