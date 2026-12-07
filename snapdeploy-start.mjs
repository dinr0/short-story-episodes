import { spawn, spawnSync } from "node:child_process";

const steps = [
  ["npm", ["install", "--include=dev"]],
  ["npm", ["run", "build"]],
  ["node", ["dist/server/migrate.js"]],
  ["node", ["dist/server/seed.js"]],
];

for (const [command, args] of steps) {
  console.log(`[snapdeploy-start] ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { stdio: "inherit" });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log("[snapdeploy-start] node dist/server/index.js");
const server = spawn("node", ["dist/server/index.js"], { stdio: "inherit" });

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.kill(signal));
}

server.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
  } else {
    process.exit(code ?? 1);
  }
});
