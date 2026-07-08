import type { ClusterConfig } from "./config.js";
import { run } from "./process.js";

export function dockerCompose(
  config: ClusterConfig,
  ...args: string[]
): Promise<number> {
  return run("docker", ["compose", ...args], { env: config.env });
}

export async function composeUp(
  config: ClusterConfig,
  replicas: number,
): Promise<void> {
  await dockerCompose(
    config,
    "up",
    "-d",
    "--scale",
    `spark-worker=${replicas}`,
  );
}

export async function composeDown(
  config: ClusterConfig,
  dropVolumes = false,
): Promise<void> {
  await dockerCompose(config, "down", ...(dropVolumes ? (["-v"] as const) : []));
}

export async function composeScale(
  config: ClusterConfig,
  replicas: number,
): Promise<void> {
  await dockerCompose(
    config,
    "up",
    "-d",
    "--scale",
    `spark-worker=${replicas}`,
    "--no-recreate",
  );
}

export async function composeLogs(
  config: ClusterConfig,
  service?: string,
): Promise<void> {
  const args = ["logs", "-f", "--tail", "100"];
  if (service) args.push(service);
  await dockerCompose(config, ...args);
}

export async function composePs(config: ClusterConfig): Promise<void> {
  await dockerCompose(config, "ps");
}

export async function composeBuild(config: ClusterConfig): Promise<void> {
  await dockerCompose(config, "build");
}
