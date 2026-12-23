import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");
const fail = (message) => {
  console.error(`FAIL: ${message}`);
  process.exitCode = 1;
};
const expect = (condition, message) => {
  if (!condition) fail(message);
};

const config = JSON.parse(read("opencode.json"));
const expectedAgents = [
  "team-lead",
  "design-evidence",
  "business-analyst",
  "system-designer",
  "frontend-dev",
  "backend-dev",
  "verifier",
  "code-reviewer",
  "uiux",
  "test-engineer",
  "tech-writer",
  "architect",
];
const removedAgents = ["fullstack-dev", "spec-writer", "executor"];
const expectedCommands = [
  "evidence",
  "business-spec",
  "technical-design",
  "frontend",
  "backend",
  "review",
  "test",
  "docs",
  "orchestrate",
  "adr",
  "verify",
  "uiux",
];

expect(config.default_agent === "team-lead", "default_agent must be team-lead");
for (const agent of expectedAgents) {
  expect(config.agent?.[agent], `missing agent: ${agent}`);
  const prompt = config.agent?.[agent]?.prompt;
  if (prompt?.startsWith("{file:") && prompt.endsWith("}")) {
    expect(fs.existsSync(path.join(root, prompt.slice(6, -1))), `missing prompt for ${agent}`);
  }
}
for (const agent of removedAgents) {
  expect(!config.agent?.[agent], `removed agent remains registered: ${agent}`);
  expect(!fs.existsSync(path.join(root, "agents", `${agent}.md`)), `removed agent file remains: ${agent}`);
}
for (const command of expectedCommands) {
  expect(config.command?.[command], `missing command: ${command}`);
  expect(config.agent?.[config.command?.[command]?.agent], `command points to unknown agent: ${command}`);
}
expect(!config.command?.spec, "removed command remains registered: spec");
for (const instruction of config.instructions ?? []) {
  expect(fs.existsSync(path.join(root, instruction)), `missing instruction: ${instruction}`);
}

const evidenceSkill = read("skills/design-evidence/SKILL.md");
for (const term of ["observed", "inferred", "unknown", "confidence", "prototype", "EVID-"]) {
  expect(evidenceSkill.includes(term), `design-evidence skill missing term: ${term}`);
}
const devFlow = read("skills/dev-flow/SKILL.md");
for (const term of ["Business Requirements", "Technical Design", "frontend-contract.md", "backend-contract.md", "traceability.md", "VER-"]) {
  expect(devFlow.includes(term), `dev-flow skill missing term: ${term}`);
}
// verifier (functional) and uiux (design fidelity / polish) must reference each other consistently.
const uiuxWiring = {
  "skills/dev-flow/SKILL.md": ["uiux", "uiux-review.md", "UX-"],
  "skills/orchestrate/SKILL.md": ["uiux", "UX-"],
  "agents/team-lead.md": ["uiux", "uiux-review.md"],
  "agents/verifier.md": ["uiux"],
  "agents/uiux.md": ["verifier", "UX-", "uiux-review.md"],
};
for (const [file, terms] of Object.entries(uiuxWiring)) {
  const text = read(file);
  for (const term of terms) {
    expect(text.includes(term), `${file} missing term: ${term}`);
  }
}

const plugin = spawnSync(process.execPath, [path.join(root, "plugins/provider-profile.mjs")], {
  cwd: root,
  env: { ...process.env, OPENCODE_PROVIDER_PROFILE: "openai" },
  encoding: "utf8",
});
expect(plugin.status === 0, "provider profile plugin failed to execute");
if (plugin.status === 0) {
  const output = JSON.parse(plugin.stdout);
  for (const agent of ["design-evidence", "business-analyst", "system-designer", "code-reviewer", "team-lead", "architect"]) {
    expect(output.agent?.[agent]?.model === "openai/gpt-6.2-sol#medium", `openai heavy model missing for ${agent}`);
  }
  expect(output.agent?.verifier?.model === "openai/gpt-6.1-terra#medium", "openai verifier model mismatch");
  expect(output.agent?.uiux?.model === "openai/gpt-6.2-sol#low", "openai mid-tier model missing for uiux");
}

if (process.exitCode) process.exit(process.exitCode);
console.log("Role-flow structure validation passed.");
