#!/bin/bash
set -euo pipefail

export SPARK_HOME="${SPARK_HOME:-/opt/spark}"
export SPARK_NO_DAEMONIZE="${SPARK_NO_DAEMONIZE:-true}"

mkdir -p /opt/spark/spark-events /opt/spark/data /opt/spark/apps

case "${1:-}" in
  master)
    exec "${SPARK_HOME}/sbin/start-master.sh"
    ;;
  worker)
    MASTER_URL="${SPARK_MASTER_URL:-spark://spark-master:7077}"
    exec "${SPARK_HOME}/sbin/start-worker.sh" "${MASTER_URL}"
    ;;
  history)
    exec "${SPARK_HOME}/sbin/start-history-server.sh"
    ;;
  *)
    echo "Uso: master | worker | history"
    echo "Recebido: ${1:-<vazio>}"
    exit 1
    ;;
esac
