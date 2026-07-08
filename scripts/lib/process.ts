import { spawn, type SpawnOptions } from "node:child_process";
import { ROOT } from "./config.js";

export type RunOptions = {
  env?: NodeJS.ProcessEnv;
  cwd?: string;
  /** Se true, não falha em exit code != 0 (só resolve com o code). */
  allowFail?: boolean;
};

/** Executa comando com stdio herdado (UX de CLI). */
export function run(
  cmd: string,
  args: string[],
  opts: RunOptions = {},
): Promise<number> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(cmd, args, {
      cwd: opts.cwd ?? ROOT,
      stdio: "inherit",
      env: opts.env ?? process.env,
      shell: false,
    } satisfies SpawnOptions);

    child.on("error", reject);
    child.on("close", (code) => {
      const exit = code ?? 1;
      if (exit === 0 || opts.allowFail) {
        resolvePromise(exit);
        return;
      }
      reject(new Error(`${cmd} ${args.join(" ")} exited with ${exit}`));
    });
  });
}

/** Spawn detached (ex.: abrir browser). */
export function runDetached(cmd: string, args: string[]): void {
  const child = spawn(cmd, args, {
    stdio: "ignore",
    detached: true,
    shell: false,
  });
  child.unref();
}
