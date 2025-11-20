# Documentation d'Intégration du Backend Medusa

## Introduction

Cette documentation explique comment déployer et connecter le backend Medusa aux différentes applications frontend de l'architecture e-commerce.

## Structure des fichiers

Le backend Medusa se trouve dans:
```
/apps/medusa/
```

## Configuration du Backend Medusa

### Configuration des boutiques

1. Créez des fichiers de configuration pour chaque boutique dans le dossier `stores-configuration`:

Exemple avec Tcheko:
```json
{
  "store_name": "tcheko",
  "store_id": "store_tcheko",
  "database_name": "tcheko_db",
  "medusa_admin_port": "7002",
  "medusa_api_port": "9002",
  "medusa_admin_container_port": "7002",
  "medusa_api_container_port": "9002",
  "cors_admin": "https://admin-tcheko.votredomaine.com",
  "cors_store": "https://tcheko.votredomaine.com",
  "admin_subdomain": "admin-tcheko",
  "api_subdomain": "api-tcheko"
  .....
  .....
  .....
}
```

### Génération des fichiers d'environnement et Docker Compose

Pour chaque boutique, générez les fichiers d'environnement et Docker Compose:

```bash
cd /apps/medusa
./src/scripts/generate-env-store.sh app_name
```

Ces commandes généreront:
- `.env`
- `docker-compose-app_name.yaml` 

### Configuration des bases de données

Pour chaque boutique, créez une base de données dédiée:

```bash
docker exec -it postgres psql -U postgres -c "CREATE DATABASE app_name;"
```

### Modification des fichiers d'environnement

Éditez les fichiers d'environnement générés pour inclure les informations de connexion aux bases de données


### Demarer l'application


```bash
docker compose -f docker-compose-app_name.yaml up -d --build"
```


### Sauvegarde et Restauration

Pour sauvegarder les données de Medusa:

```bash
# Sauvegarde de la base de données 
docker exec -t postgres pg_dump -U postgres app_name > spirit_backup_$(date +%Y-%m-%d).sql
```

Pour restaurer:

```bash
# Restauration de la base de données Spirit
cat app_name_backup.sql | docker exec -i postgres psql -U postgres -d app_name
```

## Dépannage

1. **Le backend ne démarre pas**:
   - Vérifiez les logs pour les erreurs
   - Assurez-vous que la base de données est accessible
   - Vérifiez que les variables d'environnement sont correctement configurées

2. **Problèmes CORS**:
   - Vérifiez que les configurations CORS dans les fichiers `.env` correspondent exactement aux domaines de vos frontends
   - Utilisez les outils de développement du navigateur pour identifier les erreurs CORS spécifiques

3. **Problèmes de connexion à la base de données**:
   - Vérifiez que le service PostgreSQL est en cours d'exécution
   - Vérifiez que les informations de connexion dans `.env` sont correctes
