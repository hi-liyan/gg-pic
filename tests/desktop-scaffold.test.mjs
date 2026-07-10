import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

test("provider configuration has a masked UI representation", () => {
  const configPath = resolve(root, "src-tauri/src/config.rs");

  assert.ok(existsSync(configPath), "config module must exist");
  const source = readFileSync(configPath, "utf8");
  assert.match(source, /pub fn mask_secret\(value: &str\) -> String/);
  assert.match(source, /masked_api_key/);
});

test("desktop application keeps frontend, command, provider, and library boundaries", () => {
  const requiredFiles = [
    "index.html",
    "src/main.tsx",
    "src/App.tsx",
    "src/api.ts",
    "src/types.ts",
    "src/styles.css",
    "src-tauri/src/main.rs",
    "src-tauri/src/commands.rs",
    "src-tauri/src/provider.rs",
    "src-tauri/src/library.rs",
  ];

  for (const relativePath of requiredFiles) {
    assert.ok(existsSync(resolve(root, relativePath)), `${relativePath} must exist`);
  }
});

test("each studio view is a focused workspace component", () => {
  const app = readFileSync(resolve(root, "src/App.tsx"), "utf8");
  const components = [
    "src/components/CreateWorkspace.tsx",
    "src/components/HistoryWorkspace.tsx",
    "src/components/SettingsWorkspace.tsx",
  ];

  for (const relativePath of components) {
    assert.ok(existsSync(resolve(root, relativePath)), `${relativePath} must exist`);
  }

  assert.match(app, /CreateWorkspace/);
  assert.match(app, /HistoryWorkspace/);
  assert.match(app, /SettingsWorkspace/);
});
