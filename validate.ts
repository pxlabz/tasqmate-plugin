import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = import.meta.dirname;
const errors: string[] = [];

function check(condition: boolean, message: string) {
  if (!condition) errors.push(message);
}

function readJson(relPath: string): Record<string, unknown> | null {
  const full = join(root, relPath);
  if (!existsSync(full)) {
    errors.push(`Missing file: ${relPath}`);
    return null;
  }
  try {
    return JSON.parse(readFileSync(full, "utf8")) as Record<string, unknown>;
  } catch (error) {
    errors.push(`Invalid JSON in ${relPath}: ${String(error)}`);
    return null;
  }
}

const claudeMarketplace = readJson(".claude-plugin/marketplace.json");
const codexMarketplace = readJson(".agents/plugins/marketplace.json");
const claudePlugin = readJson("plugins/tasqmate/.claude-plugin/plugin.json");
const codexPlugin = readJson("plugins/tasqmate/.codex-plugin/plugin.json");
const mcpConfig = readJson("plugins/tasqmate/.mcp.json");

if (claudeMarketplace && codexMarketplace) {
  check(
    claudeMarketplace.name === codexMarketplace.name,
    `Marketplace name mismatch: Claude=${String(claudeMarketplace.name)}, Codex=${String(codexMarketplace.name)}`,
  );

  const claudePlugins = Array.isArray(claudeMarketplace.plugins)
    ? (claudeMarketplace.plugins as Array<Record<string, unknown>>)
    : [];
  const codexPlugins = Array.isArray(codexMarketplace.plugins)
    ? (codexMarketplace.plugins as Array<Record<string, unknown>>)
    : [];

  check(claudePlugins.length > 0, ".claude-plugin/marketplace.json has no plugins");
  check(codexPlugins.length > 0, ".agents/plugins/marketplace.json has no plugins");

  for (const entry of claudePlugins) {
    const source = typeof entry.source === "string" ? entry.source : "";
    check(
      source !== "" && existsSync(resolve(root, source)),
      `Claude marketplace plugin source does not exist: ${source}`,
    );
  }

  for (const entry of codexPlugins) {
    const src =
      typeof entry.source === "object" && entry.source !== null
        ? (entry.source as Record<string, unknown>).path
        : "";
    const path = typeof src === "string" ? src : "";
    check(
      path !== "" && existsSync(resolve(root, path)),
      `Codex marketplace plugin path does not exist: ${path}`,
    );
  }
}

if (claudePlugin && codexPlugin) {
  const semver = /^\d+\.\d+\.\d+$/;
  check(
    typeof claudePlugin.version === "string" && semver.test(claudePlugin.version),
    `Claude plugin.json version must be semver (got ${String(claudePlugin.version)})`,
  );
  check(
    claudePlugin.version === codexPlugin.version,
    `Plugin version mismatch: Claude=${String(claudePlugin.version)}, Codex=${String(codexPlugin.version)}`,
  );

  for (const field of ["name", "license", "homepage", "repository"] as const) {
    check(
      claudePlugin[field] === codexPlugin[field],
      `Plugin manifest '${field}' mismatch: Claude=${String(claudePlugin[field])}, Codex=${String(codexPlugin[field])}`,
    );
  }

  const pluginRoot = join(root, "plugins/tasqmate");
  for (const pathField of ["skills", "mcpServers"] as const) {
    const value = codexPlugin[pathField];
    check(
      typeof value === "string" && existsSync(resolve(pluginRoot, value)),
      `Codex plugin.json '${pathField}' path does not exist: ${String(value)}`,
    );
  }
}

if (mcpConfig) {
  const servers = mcpConfig.mcpServers as Record<string, Record<string, unknown>> | undefined;
  const tasqmate = servers?.tasqmate;
  check(tasqmate?.type === "http", `.mcp.json mcpServers.tasqmate.type must be "http"`);
  check(
    typeof tasqmate?.url === "string" && tasqmate.url.startsWith("https://"),
    `.mcp.json mcpServers.tasqmate.url must be an https:// URL`,
  );
}

// Tools available on every new connection (the hosted MCP server's core toolset).
const CORE_TOOLS = new Set([
  "comment_add",
  "doc_list",
  "doc_view",
  "file_get",
  "me",
  "member_list",
  "project_list",
  "project_view",
  "status_list",
  "task_create",
  "task_link",
  "task_list",
  "task_start",
  "task_update",
  "task_view",
  "team_list",
  "thread_context",
]);

const skillsDir = join(root, "plugins/tasqmate/skills");
const skillDirs = readdirSync(skillsDir, { withFileTypes: true }).filter((entry) =>
  entry.isDirectory(),
);
check(skillDirs.length > 0, "No skills found under plugins/tasqmate/skills/");

for (const dir of skillDirs) {
  const rel = `plugins/tasqmate/skills/${dir.name}/SKILL.md`;
  const full = join(root, rel);
  if (!existsSync(full)) {
    errors.push(`Missing ${rel}`);
    continue;
  }

  const text = readFileSync(full, "utf8");
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!frontmatter?.[1]) {
    errors.push(`${rel} is missing YAML frontmatter`);
    continue;
  }

  const nameMatch = frontmatter[1].match(/^name:\s*(.+)$/m);
  const descMatch = frontmatter[1].match(/^description:\s*(.+)$/m);
  check(
    nameMatch?.[1]?.trim() === dir.name,
    `${rel} frontmatter name (${nameMatch?.[1]?.trim() ?? "missing"}) must match directory name (${dir.name})`,
  );
  check(
    Boolean(descMatch?.[1]?.trim()),
    `${rel} frontmatter is missing a description`,
  );

  for (const match of text.matchAll(/`([a-z]+_[a-z_]+)`/g)) {
    const tool = match[1];
    if (tool && !CORE_TOOLS.has(tool)) {
      errors.push(`${rel} references '${tool}', which is not in the MCP core toolset allowlist`);
    }
  }
}

if (errors.length > 0) {
  console.error("Plugin validation failed:");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `Plugin validation passed (${skillDirs.length} skills, version ${String(claudePlugin?.version)}).`,
);
