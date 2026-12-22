#!/usr/bin/env bash
# Valida el nombre de la rama y dice a dónde va su pull request.
# Uso: validar-rama.sh [rama]   (sin argumento usa la rama actual)
set -u
rama="${1:-$(git branch --show-current)}"

case "$rama" in
  main|develop)
    echo "ERROR: '$rama' es una rama protegida; no se sube directo. Crea feature/*, docs/*, release/* o hotfix/*." >&2
    exit 2 ;;
  feature/demo-deploy-bloqueado)
    echo "ERROR: es la evidencia del deploy bloqueado (CI en rojo a propósito). No se fusiona nunca." >&2
    exit 3 ;;
  feature/[a-z0-9]*|docs/[a-z0-9]*)
    echo "TIPO=${rama%%/*}"; echo "BASE=develop"; echo "ETIQUETA=no"; echo "SYNC=no" ;;
  release/[0-9]*.[0-9]*.[0-9]*)
    echo "TIPO=release"; echo "BASE=main"; echo "ETIQUETA=v${rama#release/}"; echo "SYNC=develop (sync/main-${rama#release/})" ;;
  hotfix/[a-z0-9]*)
    echo "TIPO=hotfix"; echo "BASE=main"; echo "ETIQUETA=patch nuevo (ej. v1.1.5)"; echo "SYNC=develop (mismo hotfix o sync/main-x.y.z)" ;;
  sync/main-*)
    echo "TIPO=sync"; echo "BASE=develop"; echo "ETIQUETA=no"; echo "SYNC=no" ;;
  *)
    echo "ERROR: '$rama' no sigue GitFlow. Usa feature/<tema>, docs/<tema>, release/<x.y.z>, hotfix/<tema> o sync/main-<x.y.z>." >&2
    exit 1 ;;
esac
