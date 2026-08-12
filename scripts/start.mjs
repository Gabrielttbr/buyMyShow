import { spawn } from "node:child_process";
import { loadAwsEnv } from "./load-aws-env.mjs";

async function startApplication() {
  await loadAwsEnv();

  const childProcess = spawn("node", ["server.js"], {
    stdio: "inherit",
    env: process.env,
  });

  childProcess.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }

    process.exit(code ?? 0);
  });
}

startApplication().catch((error) => {
  console.error("[env] Failed to load environment variables:", error);
  process.exit(1);
});
