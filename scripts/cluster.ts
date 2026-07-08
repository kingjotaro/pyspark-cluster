#!/usr/bin/env node
/**
 * CLI TypeScript de orquestração do cluster PySpark (Docker Compose).
 *
 * Uso:
 *   npx tsx scripts/cluster.ts <comando> [args]
 *   npm run up | down | submit -- <app.py> | ...
 */

import { loadConfig, type ClusterConfig } from "./lib/config.js";
import {
  composeBuild,
  composeDown,
  composeLogs,
  composePs,
  composeScale,
  composeUp,
} from "./lib/compose.js";
import { runDetached } from "./lib/process.js";
import { openPysparkShell, sparkSubmit } from "./lib/spark.js";

type Command =
  | "build"
  | "up"
  | "down"
  | "restart"
  | "scale"
  | "logs"
  | "ps"
  | "submit"
  | "shell"
  | "ui"
  | "status"
  | "help";

const COMMANDS = new Set<string>([
  "build",
  "up",
  "down",
  "restart",
  "scale",
  "logs",
  "ps",
  "submit",
  "shell",
  "ui",
  "status",
  "help",
]);

function usage(): void {
  console.log(`
pyspark-cluster — CLI (TypeScript)

  npm run build              Build da imagem Docker
  npm run up                 Sobe master + N workers + history
  npm run down               Derruba o cluster
  npm run down -- -v         Derruba e remove volumes
  npm run restart            down + up
  npm run scale -- <n>       Escala workers (default: 3)
  npm run logs -- [svc]      Logs (spark-master|spark-worker|spark-history)
  npm run ps                 Status dos containers
  npm run status             Status + UIs + config efetiva
  npm run submit -- <app.py> [spark-submit args...]
  npm run hello              Submete apps/hello.py
  npm run wordcount          Submete apps/wordcount.py
  npm run shell              Abre pyspark interativo
  npm run ui                 Abre Master + History no browser

UIs:
  Master:  http://localhost:8080
  History: http://localhost:18080
`);
}

function parseArgs(argv: string[]): {
  command: Command;
  rest: string[];
} {
  const [raw, ...rest] = argv;
  if (!raw || raw === "help" || raw === "-h" || raw === "--help") {
    return { command: "help", rest: [] };
  }
  if (!COMMANDS.has(raw)) {
    console.error(`Comando desconhecido: ${raw}`);
    usage();
    process.exit(1);
  }
  return { command: raw as Command, rest };
}

function flag(rest: string[], name: string): boolean {
  return rest.includes(name);
}

async function cmdUp(config: ClusterConfig): Promise<void> {
  const replicas = config.workerReplicas;
  console.log(
    `→ Subindo cluster com ${replicas} worker(s) ` +
      `(${config.workerCores} cores / ${config.workerMemory} cada)...`,
  );
  await composeUp(config, replicas);
  console.log(`
✓ Cluster no ar
  Master UI:  ${config.masterUi}
  History:    ${config.historyUi}
`);
}

async function cmdDown(config: ClusterConfig, rest: string[]): Promise<void> {
  const dropVolumes = flag(rest, "-v") || flag(rest, "--volumes");
  await composeDown(config, dropVolumes);
  console.log(dropVolumes ? "✓ Cluster parado (volumes removidos)" : "✓ Cluster parado");
}

async function cmdScale(config: ClusterConfig, rest: string[]): Promise<void> {
  const n = Number(rest[0] ?? 3);
  if (!Number.isFinite(n) || n < 1) {
    console.error("Informe um número válido: npm run scale -- 3");
    process.exit(1);
  }
  console.log(`→ Escalando spark-worker para ${n}...`);
  await composeScale(config, n);
  console.log(`✓ Workers: ${n}`);
}

async function cmdSubmit(config: ClusterConfig, rest: string[]): Promise<void> {
  const app = rest[0];
  if (!app) {
    console.error("Informe o script: npm run submit -- hello.py");
    process.exit(1);
  }
  await sparkSubmit(config, {
    app,
    sparkArgs: rest.slice(1),
  });
}

async function cmdStatus(config: ClusterConfig): Promise<void> {
  console.log("Config efetiva:");
  console.log(`  workers:     ${config.workerReplicas}`);
  console.log(`  cores/worker:${config.workerCores}`);
  console.log(`  memory/worker: ${config.workerMemory}`);
  console.log(`  master:      ${config.masterUrl}`);
  console.log(`  master UI:   ${config.masterUi}`);
  console.log(`  history UI:  ${config.historyUi}`);
  console.log("");
  await composePs(config);
}

async function cmdUi(config: ClusterConfig): Promise<void> {
  const urls = [config.masterUi, config.historyUi];
  for (const url of urls) {
    console.log(url);
    if (process.platform === "darwin") {
      runDetached("open", [url]);
    } else if (process.platform === "win32") {
      runDetached("cmd", ["/c", "start", url]);
    } else {
      runDetached("xdg-open", [url]);
    }
  }
}

async function main(): Promise<void> {
  const config = loadConfig();
  const { command, rest } = parseArgs(process.argv.slice(2));

  switch (command) {
    case "help":
      usage();
      break;
    case "build":
      await composeBuild(config);
      break;
    case "up":
      await cmdUp(config);
      break;
    case "down":
      await cmdDown(config, rest);
      break;
    case "restart":
      await cmdDown(config, rest);
      await cmdUp(config);
      break;
    case "scale":
      await cmdScale(config, rest);
      break;
    case "logs":
      await composeLogs(config, rest[0]);
      break;
    case "ps":
      await composePs(config);
      break;
    case "status":
      await cmdStatus(config);
      break;
    case "submit":
      await cmdSubmit(config, rest);
      break;
    case "shell":
      await openPysparkShell(config);
      break;
    case "ui":
      await cmdUi(config);
      break;
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(message);
  process.exit(1);
});
