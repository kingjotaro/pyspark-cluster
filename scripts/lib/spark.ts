import type { ClusterConfig } from "./config.js";
import { run } from "./process.js";

/** Resolve path do app dentro do container. */
export function resolveAppPath(config: ClusterConfig, app: string): string {
  if (app.startsWith("/")) return app;
  const name = app.replace(/^apps\//, "");
  return `${config.appsContainerDir}/${name}`;
}

export type SubmitOptions = {
  app: string;
  /** Flags extras do spark-submit (ex.: --executor-memory 2g). */
  sparkArgs?: string[];
  deployMode?: "client" | "cluster";
};

export async function sparkSubmit(
  config: ClusterConfig,
  options: SubmitOptions,
): Promise<void> {
  const appPath = resolveAppPath(config, options.app);
  const deployMode = options.deployMode ?? "client";

  console.log(`→ spark-submit ${appPath}`);

  await run(
    "docker",
    [
      "exec",
      config.masterContainer,
      "spark-submit",
      "--master",
      config.masterUrl,
      "--deploy-mode",
      deployMode,
      ...(options.sparkArgs ?? []),
      appPath,
    ],
    { env: config.env },
  );
}

export async function openPysparkShell(config: ClusterConfig): Promise<void> {
  await run(
    "docker",
    [
      "exec",
      "-it",
      config.masterContainer,
      "/opt/spark/bin/pyspark",
      "--master",
      config.masterUrl,
    ],
    { env: config.env },
  );
}
