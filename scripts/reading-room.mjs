import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const engine = resolve(root, "apps/profile-engine");
const web = resolve(root, "apps/web");
const python = resolve(
  engine,
  process.platform === "win32" ? ".venv/Scripts/python.exe" : ".venv/bin/python",
);
if (!existsSync(python)) throw Error("Prepare the profile engine first. See docs/READING-ROOM.md.");
const env = {
  ...process.env,
  APP_ENV: "development",
  RUNTIME_ADAPTER: "local",
  ALLOW_LOCAL_RUNTIME_ADAPTER: "true",
  STARGUIDANCE_ROOM_PREVIEW: "true",
  AI_PROVIDER: "disabled",
  PAYMENTS_PROVIDER: "local",
  NEXT_TELEMETRY_DISABLED: "1",
  GUEST_TRIAL_SECRET: randomBytes(32).toString("base64"),
  PROFILE_ENGINE_URL: "http://127.0.0.1:8873",
};
const children = new Set();
function stop(code) {
  for (const p of children) p.kill();
  process.exitCode = code;
}
function run(command, args, cwd) {
  const p = spawn(command, args, { env, cwd, stdio: "inherit", windowsHide: true });
  children.add(p);
  p.once("exit", (code) => {
    children.delete(p);
    stop(process.exitCode ?? code ?? 1);
  });
  p.once("error", (err) => {
    console.error(err.message);
    stop(1);
  });
}
process.once("SIGINT", () => stop(0));
process.once("SIGTERM", () => stop(0));
run(
  python,
  ["-m", "uvicorn", "room.api:app", "--host", "127.0.0.1", "--port", "8873", "--no-access-log"],
  engine,
);
run(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    process.argv.includes("--built") ? "start" : "dev",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3288",
  ],
  web,
);
