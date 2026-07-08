import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

/** Raiz do repositório (um nível acima de scripts/). */
export const ROOT = resolve(__dirname, "../..");

export type ClusterConfig = {
  workerReplicas: number;
  workerMemory: string;
  workerCores: number;
  masterUrl: string;
  masterContainer: string;
  appsContainerDir: string;
  masterUi: string;
  historyUi: string;
  env: NodeJS.ProcessEnv;
};

function parseEnvFile(path: string): Record<string, string> {
  if (!existsSync(path)) return {};

  const out: Record<string, string> = {};
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    out[key] = val;
  }
  return out;
}

/** Carrega .env sem sobrescrever variáveis já presentes no process.env. */
export function loadConfig(): ClusterConfig {
  const fileEnv = parseEnvFile(resolve(ROOT, ".env"));
  const env: NodeJS.ProcessEnv = { ...fileEnv, ...process.env };

  return {
    workerReplicas: Number(env.WORKER_REPLICAS ?? 2),
    workerMemory: env.SPARK_WORKER_MEMORY ?? "2g",
    workerCores: Number(env.SPARK_WORKER_CORES ?? 2),
    masterUrl: env.SPARK_MASTER_URL ?? "spark://spark-master:7077",
    masterContainer: env.SPARK_MASTER_CONTAINER ?? "spark-master",
    appsContainerDir: env.SPARK_APPS_DIR ?? "/opt/spark/apps",
    masterUi: env.SPARK_MASTER_UI ?? "http://localhost:8080",
    historyUi: env.SPARK_HISTORY_UI ?? "http://localhost:18080",
    env,
  };
}
