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

test("application preferences support persisted locale and theme", () => {
  const config = readFileSync(resolve(root, "src-tauri/src/config.rs"), "utf8");
  const commands = readFileSync(resolve(root, "src-tauri/src/commands.rs"), "utf8");
  const i18n = readFileSync(resolve(root, "src/i18n.tsx"), "utf8");

  assert.match(config, /pub struct AppPreferences/);
  assert.match(config, /pub enum Locale/);
  assert.match(config, /pub enum ThemePreference/);
  assert.match(commands, /save_preferences/);
  assert.match(i18n, /"zh-CN"/);
  assert.match(i18n, /"en-US"/);
  assert.match(i18n, /prefers-color-scheme/);
});

test("settings use glass tabs and a bottom sidebar gear entry", () => {
  const app = readFileSync(resolve(root, "src/App.tsx"), "utf8");
  const settings = readFileSync(resolve(root, "src/components/SettingsWorkspace.tsx"), "utf8");
  const styles = readFileSync(resolve(root, "src/styles.css"), "utf8");

  assert.match(app, /Settings/);
  assert.match(app, /nav-settings/);
  assert.match(settings, /basicSettings/);
  assert.match(settings, /providerSettings/);
  assert.match(settings, /<Tabs/);
  assert.match(styles, /\.ui-tabs/);
  assert.match(styles, /backdrop-filter/);
});
