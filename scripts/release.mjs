// Versión y builds (AGENTS.md §8): `pnpm release bump fix|feature|major` y `pnpm release build`.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const MOBILE = path.join(ROOT, "apps", "mobile");
const APP_JSON = path.join(MOBILE, "app.json");
const PROFILES = ["preview", "preview-arm64", "preview-armv7"];
const PART = { major: 0, feature: 1, fix: 2 };

export function nextVersion(version, type) {
  if (!Object.hasOwn(PART, type ?? "")) throw new Error("Tipo no válido: usa fix, feature o major.");
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`Versión no válida: ${version}`);
  const index = PART[type];
  return version
    .split(".")
    .map((n, i) => (i < index ? Number(n) : i === index ? Number(n) + 1 : 0))
    .join(".");
}

export function bumpAppJson(text, type) {
  const { version } = JSON.parse(text).expo;
  const next = nextVersion(version, type);
  return text.replace(`"version": "${version}"`, `"version": "${next}"`);
}

function exec(command, args) {
  const eas = command === "npx";
  // En Windows npx es un .cmd y necesita shell; los argumentos son constantes de este archivo.
  const shell = eas && process.platform === "win32";
  const output = execFileSync(shell ? [command, ...args].join(" ") : command, shell ? [] : args, {
    cwd: eas ? MOBILE : ROOT,
    encoding: "utf8",
    stdio: eas ? "inherit" : "pipe",
    shell,
  });
  return (output ?? "").trim();
}

export function build(run = exec) {
  if (run("git", ["status", "--porcelain"])) throw new Error("Hay cambios sin commit.");
  if (run("git", ["rev-parse", "--abbrev-ref", "HEAD"]) !== "master") {
    throw new Error("Los builds salen de master.");
  }
  run("git", ["fetch", "origin", "master"]);
  if (run("git", ["rev-parse", "HEAD"]) !== run("git", ["rev-parse", "origin/master"])) {
    throw new Error("master no coincide con origin/master.");
  }
  for (const profile of PROFILES) {
    run("npx", ["-y", "eas-cli@27.10.0", "build", "-p", "android", "--profile", profile]);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [command, type] = process.argv.slice(2);
  try {
    if (command === "bump") {
      const text = bumpAppJson(readFileSync(APP_JSON, "utf8"), type);
      writeFileSync(APP_JSON, text);
      console.log(`Versión: ${JSON.parse(text).expo.version}`);
    } else if (command === "build") {
      build();
    } else {
      throw new Error("Uso: pnpm release bump fix|feature|major | pnpm release build");
    }
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
