import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { build, bumpAppJson, nextVersion } from "./release.mjs";

test("nextVersion sube según el tipo", () => {
  assert.equal(nextVersion("1.0.1", "fix"), "1.0.2");
  assert.equal(nextVersion("1.0.1", "feature"), "1.1.0");
  assert.equal(nextVersion("1.0.1", "major"), "2.0.0");
});

test("nextVersion rechaza tipo o versión no válidos", () => {
  assert.throws(() => nextVersion("1.0.1", "x"));
  assert.throws(() => nextVersion("1.0.1", undefined));
  assert.throws(() => nextVersion("1.0.1", "toString"));
  assert.throws(() => nextVersion("1.0", "fix"));
});

test("bumpAppJson solo cambia la versión", () => {
  const text = '{\r\n  "expo": { "name": "R",\r\n    "version": "1.0.1", "x": ["a"] }\r\n}\r\n';
  assert.equal(bumpAppJson(text, "fix"), text.replace("1.0.1", "1.0.2"));
});

test("bumpAppJson falla si no puede cambiar expo.version", () => {
  assert.throws(() => bumpAppJson('{"expo":{"version":"1.0.1"}}', "fix"));
  assert.throws(() =>
    bumpAppJson('{"a": {"version": "1.0.1"}, "expo": {"version": "1.0.1"}}', "fix"),
  );
});

test("funciona al abrirlo por un enlace al repo", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "release-"));
  const link = path.join(dir, "scripts");
  try {
    symlinkSync(path.dirname(fileURLToPath(import.meta.url)), link, "junction");
    const result = spawnSync(process.execPath, [path.join(link, "release.mjs")], {
      encoding: "utf8",
    });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Uso:/);
  } finally {
    rmSync(link, { force: true, recursive: false });
    rmSync(dir, { recursive: true, force: true });
  }
});

function fakeRun({ dirty = "", branch = "master", head = "a", remote = "a", failAt = 0 } = {}) {
  const builds = [];
  const run = (command, args) => {
    const line = [command, ...args].join(" ");
    if (line === "git status --porcelain") return dirty;
    if (line === "git rev-parse --abbrev-ref HEAD") return branch;
    if (line === "git rev-parse HEAD") return head;
    if (line === "git rev-parse origin/master") return remote;
    if (line.includes("eas-cli")) {
      builds.push(line);
      if (builds.length === failAt) throw new Error("build fallido");
    }
    return "";
  };
  return { run, builds };
}

test("build no lanza nada si el repo no está listo", () => {
  for (const state of [{ dirty: " M a" }, { branch: "feature/x" }, { remote: "b" }]) {
    const { run, builds } = fakeRun(state);
    assert.throws(() => build(run));
    assert.deepEqual(builds, []);
  }
});

test("build lanza las tres APK en orden", () => {
  const { run, builds } = fakeRun();
  build(run);
  assert.deepEqual(
    builds,
    ["preview", "preview-arm64", "preview-armv7"].map(
      (p) => `npx -y eas-cli@27.10.0 build -p android --profile ${p}`,
    ),
  );
});

test("build puede compilar un solo perfil", () => {
  const { run, builds } = fakeRun();
  build(run, "preview-armv7");
  assert.deepEqual(builds, ["npx -y eas-cli@27.10.0 build -p android --profile preview-armv7"]);
});

test("build rechaza un perfil desconocido sin lanzar nada", () => {
  const { run, builds } = fakeRun();
  assert.throws(() => build(run, "production"));
  assert.throws(() => build(run, ""));
  assert.deepEqual(builds, []);
});

test("build se detiene en el primer fallo", () => {
  const { run, builds } = fakeRun({ failAt: 2 });
  assert.throws(() => build(run));
  assert.equal(builds.length, 2);
});
