#!/usr/bin/env bash
set -euo pipefail

for dockerfile in Dockerfile.change-*; do
  if [[ -f "$dockerfile" ]]; then
    tag="us-central1-docker.pkg.dev/enphase-484705/enphase/${dockerfile#Dockerfile.}:latest"
    echo "Building $dockerfile -> $tag"
    docker build -f "$dockerfile" -t "$tag" .
    docker push "$tag"
  fi
done
