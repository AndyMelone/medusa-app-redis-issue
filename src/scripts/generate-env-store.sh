#!/bin/bash

set -e  # Exit on error

trap 'echo "Error: Script failed due to an unexpected issue. Check JSON syntax or system permissions."; exit 1' ERR

if [ -z "$1" ]; then
  echo "Error: Missing required argument STORE_ID (e.g., store-1)"
  exit 1
fi

STORE_ID=$(basename "$1" .json)
JSON_FILE="stores-configuration/$STORE_ID.json"
ENV_FILE=".env"
TEMPLATE_FILE="docker-compose-template.yaml"
COMPOSE_FILE="docker-compose-$STORE_ID.yaml"

if ! command -v jq &> /dev/null; then
  echo "Error: jq is not installed. Install it using 'sudo apt-get install jq' or equivalent."
  exit 1
fi

if [ ! -f "$JSON_FILE" ]; then
  echo "Error: JSON file not found at $JSON_FILE"
  exit 1
fi

if ! jq -e . "$JSON_FILE" >/dev/null 2>&1; then
  echo "Error: Invalid JSON syntax in $JSON_FILE"
  exit 1
fi

# Générer .env.test
[ -f "$ENV_FILE" ] && rm "$ENV_FILE"
touch "$ENV_FILE" || { echo "Error: Failed to create $ENV_FILE. Check permissions."; exit 1; }

write_section() {
  local section_name=$1
  local json_path=$2
  local depth=$3
  local prefix=$(printf '%*s' "$depth" | tr ' ' '#')
  echo "$prefix $section_name" >> "$ENV_FILE"

  # Utiliser le chemin JSON directement, sans échapper les points
  keys=$(jq -r "$json_path | keys_unsorted[] // empty" "$JSON_FILE")
  if [ $? -ne 0 ]; then
    echo "Error: Failed to extract keys for section '$section_name' at path '$json_path'" >&2
    exit 1
  fi

  if [ -n "$keys" ]; then
    while IFS= read -r key; do
      if [ -n "$key" ]; then
        # Échapper la clé pour jq (gérer les espaces et caractères spéciaux)
        escaped_key=$(printf '%s' "$key" | jq -R .)
        value_type=$(jq -r "$json_path[$escaped_key] | type" "$JSON_FILE")
        if [ $? -ne 0 ]; then
          echo "Error: Failed to get type for key '$key' in section '$section_name'" >&2
          exit 1
        fi
        case "$value_type" in
          "object")
            new_section_name="$section_name - $key"
            write_section "$new_section_name" "$json_path[$escaped_key]" $((depth + 1))
            ;;
          "array")
            value=$(jq -c "$json_path[$escaped_key]" "$JSON_FILE")
            echo "# $key (array) = $value" >> "$ENV_FILE"
            ;;
          "null")
            echo "$key=null" >> "$ENV_FILE"
            ;;
          *)
            value=$(jq -r "$json_path[$escaped_key]" "$JSON_FILE")
            printf '%s=%q\n' "$key" "$value" >> "$ENV_FILE"
            ;;
        esac
      fi
    done <<< "$keys"
  else
    echo "# No keys found in $section_name" >> "$ENV_FILE"
    echo "Debug: No keys found in section '$section_name'" >&2
  fi
  echo "" >> "$ENV_FILE"
}

sections=$(jq -r 'keys_unsorted[] // empty' "$JSON_FILE")
if [ $? -ne 0 ]; then
  echo "Error: Failed to extract top-level sections from $JSON_FILE" >&2
  exit 1
fi

while IFS= read -r section; do
  if [ -n "$section" ]; then
    # Échapper la section pour jq (gérer les espaces)
    escaped_section=$(printf '%s' "$section" | jq -R .)
    write_section "$section" ".$escaped_section" 1
  fi
done <<< "$sections"

echo ".env.test generated at $(realpath "$ENV_FILE")"

# Générer docker-compose-$STORE_ID.yaml
if [ ! -f "$TEMPLATE_FILE" ]; then
  echo "Error: Docker Compose template not found at $TEMPLATE_FILE"
  exit 1
fi

[ -f "$COMPOSE_FILE" ] && rm "$COMPOSE_FILE"
touch "$COMPOSE_FILE" || { echo "Error: Failed to create $COMPOSE_FILE. Check permissions."; exit 1; }

# Remplacer {{STORE_ID}} par $STORE_ID dans le template
sed "s/{{STORE_ID}}/$STORE_ID/g" "$TEMPLATE_FILE" > "$COMPOSE_FILE"

echo "docker-compose-$STORE_ID.yaml generated at $(realpath "$COMPOSE_FILE")"