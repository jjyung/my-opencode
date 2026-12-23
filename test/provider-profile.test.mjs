import { test, describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import resolveProfile, {
  buildProfileConfig,
  readPluginOptions,
  ProviderProfilePlugin,
} from "../plugins/provider-profile.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const ENV_KEY = "OPENCODE_PROVIDER_PROFILE";

const EXPECTED = {
  opencode: {
    model: "opencode-go/gpt-6-luna#max",
    small_model: "opencode-go/deepseek-v4.1-flash#max",
    heavy_model: "opencode-go/claude-haiku-5-5#max",
  },
  openai: {
    model: "openai/gpt-6.2-sol#low",
    small_model: "openai/gpt-6.1-terra#medium",
    heavy_model: "openai/gpt-6.2-sol#medium",
  },
  copilot: {
    model: "github-copilot/claude-haiku-5.5#xhigh",
    small_model: "github-copilot/gpt-6-luna#max",
    heavy_model: "github-copilot/gpt-6.2-sol#medium",
  },
  anthropic: {
    model: "anthropic/claude-haiku-5-5#max",
    small_model: "anthropic/claude-haiku-5-5#high",
    heavy_model: "anthropic/claude-sonnet-5-6#high",
  },
  // claude-agent (Claude Code): aliases resolve to the newest model of each family.
  claude: {
    model: "claude-agent/sonnet#high",
    small_model: "claude-agent/haiku#high",
    heavy_model: "claude-agent/opus#high",
  },
};

const HEAVY_AGENTS = [
  "design-evidence",
  "business-analyst",
  "system-designer",
  "code-reviewer",
  "team-lead",
  "architect",
];

// Mid tier: pinned to the profile's default `model` (a subagent without its own
// model inherits the parent session's model, so it must be pinned explicitly).
const MID_AGENTS = ["uiux", "frontend-dev", "backend-dev"];

// Small tier: pinned to the profile's `small_model`.
const SMALL_AGENTS = ["verifier", "test-engineer", "tech-writer"];

// Every agent the plugin pins (12), sorted for deepEqual against Object.keys().
const ALL_AGENTS = [...HEAVY_AGENTS, ...MID_AGENTS, ...SMALL_AGENTS].sort();

// ── Env isolation ───────────────────────────────────────────────────────────

function saveEnv() {
  return process.env[ENV_KEY];
}

function restoreEnv(saved) {
  if (saved === undefined) {
    delete process.env[ENV_KEY];
  } else {
    process.env[ENV_KEY] = saved;
  }
}

let savedEnv;

beforeEach(() => {
  savedEnv = saveEnv();
});

afterEach(() => {
  restoreEnv(savedEnv);
});

// ── T-1: Profile selection priority ─────────────────────────────────────────

describe("T-1 profile selection priority (pickProfile)", () => {
  test("T-1.1 defaults to opencode when no option and no env", () => {
    delete process.env[ENV_KEY];
    const resolved = resolveProfile();
    assert.equal(resolved.model, EXPECTED.opencode.model);
  });

  test("T-1.2 option profile takes priority over env", () => {
    process.env[ENV_KEY] = "copilot";
    const resolved = resolveProfile({ profile: "openai" });
    assert.equal(resolved.model, EXPECTED.openai.model);
  });

  test("T-1.3 env var is used when no option is given", () => {
    process.env[ENV_KEY] = "anthropic";
    const resolved = resolveProfile();
    assert.equal(resolved.model, EXPECTED.anthropic.model);
  });

  test("T-1.4 option profile is trimmed", () => {
    delete process.env[ENV_KEY];
    const resolved = resolveProfile({ profile: "  openai  " });
    assert.equal(resolved.model, EXPECTED.openai.model);
  });

  test("T-1.5 env var claude selects the claude profile", () => {
    process.env[ENV_KEY] = "claude";
    const resolved = resolveProfile();
    assert.equal(resolved.model, EXPECTED.claude.model);
  });
});

// ── T-2: Model mapping per profile ──────────────────────────────────────────

describe("T-2 model mapping per profile (resolveProfile)", () => {
  for (const [profile, expected] of Object.entries(EXPECTED)) {
    test(`T-2 ${profile} maps model / small_model / heavy_model`, () => {
      const resolved = resolveProfile({ profile });
      assert.equal(resolved.model, expected.model);
      assert.equal(resolved.small_model, expected.small_model);
    });
  }
});

// ── T-3: agent_overrides mapping ────────────────────────────────────────────

describe("T-3 agent_overrides mapping", () => {
  for (const profile of Object.keys(EXPECTED)) {
    test(`T-3.1 ${profile}: heavy agents use heavy_model`, () => {
      const resolved = resolveProfile({ profile });
      for (const agent of HEAVY_AGENTS) {
        assert.equal(
          resolved.agent_overrides[agent],
          EXPECTED[profile].heavy_model,
          `${agent} should use heavy_model`,
        );
      }
    });

    test(`T-3.2 ${profile}: small-tier agents use small_model (not heavy_model, not model)`, () => {
      const resolved = resolveProfile({ profile });
      const config = buildProfileConfig({ profile });
      for (const agent of SMALL_AGENTS) {
        assert.equal(resolved.agent_overrides[agent], EXPECTED[profile].small_model, `${agent} should use small_model`);
        assert.equal(config.agent[agent].model, EXPECTED[profile].small_model, `${agent} config should use small_model`);
        assert.notEqual(resolved.agent_overrides[agent], EXPECTED[profile].heavy_model, `${agent} must not use heavy_model`);
        assert.notEqual(resolved.agent_overrides[agent], EXPECTED[profile].model, `${agent} must not use model`);
      }
    });

    test(`T-3.6 ${profile}: mid-tier agents use model (not heavy_model, not small_model)`, () => {
      const resolved = resolveProfile({ profile });
      const config = buildProfileConfig({ profile });
      for (const agent of MID_AGENTS) {
        assert.equal(resolved.agent_overrides[agent], EXPECTED[profile].model, `${agent} should use model`);
        assert.equal(config.agent[agent].model, EXPECTED[profile].model, `${agent} config should use model`);
        assert.notEqual(resolved.agent_overrides[agent], EXPECTED[profile].heavy_model, `${agent} must not use heavy_model`);
        assert.notEqual(resolved.agent_overrides[agent], EXPECTED[profile].small_model, `${agent} must not use small_model`);
      }
    });

    test(`T-3.8 ${profile}: agent_overrides and buildProfileConfig cover exactly the pinned agents and agree`, () => {
      const resolved = resolveProfile({ profile });
      const config = buildProfileConfig({ profile });
      assert.deepEqual(Object.keys(resolved.agent_overrides).sort(), ALL_AGENTS);
      assert.deepEqual(Object.keys(config.agent).sort(), ALL_AGENTS);
      for (const agent of ALL_AGENTS) {
        const ref = config.agent[agent].model;
        assert.equal(ref, resolved.agent_overrides[agent], `${agent}: config and overrides must match`);
        assert.match(ref, /^[^/\s]+\/\S+$/, `${agent}: expected a provider/model ref, got ${ref}`);
      }
    });
  }
});

describe("T-3 anthropic tiers", () => {
  test("T-3.3 anthropic: heavy agents = sonnet-5-6#high (highest tier)", () => {
    const resolved = resolveProfile({ profile: "anthropic" });
    for (const agent of HEAVY_AGENTS) {
      assert.equal(resolved.agent_overrides[agent], "anthropic/claude-sonnet-5-6#high", agent);
    }
  });

  test("T-3.4 anthropic: verifier = haiku-5-5#high (lowest tier)", () => {
    const resolved = resolveProfile({ profile: "anthropic" });
    assert.equal(resolved.agent_overrides.verifier, "anthropic/claude-haiku-5-5#high");
  });
});

describe("T-3 claude tiers", () => {
  test("T-3.7 claude: heavy = opus#high, model and mid-tier agents = sonnet#high, small-tier agents = haiku#high (three distinct tiers)", () => {
    const resolved = resolveProfile({ profile: "claude" });
    for (const agent of HEAVY_AGENTS) {
      assert.equal(resolved.agent_overrides[agent], "claude-agent/opus#high", agent);
    }
    assert.equal(resolved.model, "claude-agent/sonnet#high");
    for (const agent of MID_AGENTS) {
      assert.equal(resolved.agent_overrides[agent], "claude-agent/sonnet#high", agent);
    }
    for (const agent of SMALL_AGENTS) {
      assert.equal(resolved.agent_overrides[agent], "claude-agent/haiku#high", agent);
    }
    assert.equal(new Set([resolved.agent_overrides["team-lead"], resolved.model, resolved.small_model]).size, 3);
  });
});

// ── T-4: buildProfileConfig output shape ────────────────────────────────────

describe("T-4 buildProfileConfig output shape", () => {
  test("T-4.1 opencode has provider.opencode-go deepseek-v4.1-flash and 12 overridden agents", () => {
    const config = buildProfileConfig({ profile: "opencode" });
    assert.equal(config.model, EXPECTED.opencode.model);
    assert.equal(config.model, "opencode-go/gpt-6-luna#max");
    assert.ok(config.provider["opencode-go"].models["deepseek-v4.1-flash"]);
    assert.deepEqual(Object.keys(config.agent).sort(), ALL_AGENTS);
  });

  test("T-4.3 openai has no provider key; model/small_model carry #variant; 12 overridden agents", () => {
    const config = buildProfileConfig({ profile: "openai" });
    assert.equal("provider" in config, false);
    assert.equal(config.model, "openai/gpt-6.2-sol#low");
    assert.equal(config.small_model, "openai/gpt-6.1-terra#medium");
    assert.deepEqual(Object.keys(config.agent).sort(), ALL_AGENTS);
  });

  test("T-4.4 copilot has no provider key; model/small_model carry #variant; 12 overridden agents", () => {
    const config = buildProfileConfig({ profile: "copilot" });
    assert.equal("provider" in config, false);
    assert.equal(config.model, "github-copilot/claude-haiku-5.5#xhigh");
    assert.equal(config.small_model, "github-copilot/gpt-6-luna#max");
    assert.deepEqual(Object.keys(config.agent).sort(), ALL_AGENTS);
  });

  test("T-4.6 opencode provider block does not override gpt-6-luna / claude-haiku-5-5", () => {
    const config = buildProfileConfig({ profile: "opencode" });
    assert.equal("gpt-6-luna" in config.provider["opencode-go"].models, false);
    assert.equal("claude-haiku-5-5" in config.provider["opencode-go"].models, false);
  });

  test("T-4.5 anthropic has no provider key; model/small_model carry #variant; 12 overridden agents", () => {
    const config = buildProfileConfig({ profile: "anthropic" });
    assert.equal("provider" in config, false);
    assert.equal(config.model, "anthropic/claude-haiku-5-5#max");
    assert.equal(config.small_model, "anthropic/claude-haiku-5-5#high");
    assert.deepEqual(Object.keys(config.agent).sort(), ALL_AGENTS);
  });

  test("T-4.7 claude has no provider key; model/small_model carry #variant; 12 overridden agents", () => {
    const config = buildProfileConfig({ profile: "claude" });
    assert.equal("provider" in config, false);
    assert.equal(config.model, "claude-agent/sonnet#high");
    assert.equal(config.small_model, "claude-agent/haiku#high");
    assert.deepEqual(Object.keys(config.agent).sort(), ALL_AGENTS);
  });
});

// ── T-5: reasoning effort variants structure ────────────────────────────────

describe("T-5 reasoning effort variants", () => {
  test("T-5.1 openai model = gpt-6.2-sol#low, heavy = gpt-6.2-sol#medium, small = gpt-6.1-terra#medium", () => {
    const resolved = resolveProfile({ profile: "openai" });
    assert.equal(resolved.model, "openai/gpt-6.2-sol#low");
    assert.equal(resolved.small_model, "openai/gpt-6.1-terra#medium");
    assert.equal(resolved.agent_overrides["team-lead"], "openai/gpt-6.2-sol#medium");
  });

  test("T-5.2 openai config no longer references gpt-5.6 models", () => {
    const config = buildProfileConfig({ profile: "openai" });
    assert.equal(JSON.stringify(config).includes("gpt-5.6"), false);
  });

  test("T-5.3 copilot model = claude-haiku-5.5#xhigh, heavy = gpt-6.2-sol#medium, small = gpt-6-luna#max", () => {
    const resolved = resolveProfile({ profile: "copilot" });
    assert.equal(resolved.model, "github-copilot/claude-haiku-5.5#xhigh");
    assert.equal(resolved.small_model, "github-copilot/gpt-6-luna#max");
    assert.equal(resolved.agent_overrides["team-lead"], "github-copilot/gpt-6.2-sol#medium");
    const serialized = JSON.stringify(buildProfileConfig({ profile: "copilot" }));
    assert.equal(serialized.includes("gpt-5.6"), false);
    assert.equal(serialized.includes("gpt-6.1-sol"), false);
  });

  test("T-5.5 opencode deepseek-v4.1-flash variants = low/high/max with reasoningEffort", () => {
    const config = buildProfileConfig({ profile: "opencode" });
    const variants = config.provider["opencode-go"].models["deepseek-v4.1-flash"].variants;
    assert.deepEqual(variants, {
      low: { reasoningEffort: "low" },
      high: { reasoningEffort: "high" },
      max: { reasoningEffort: "max" },
    });
  });

  test("T-5.6 opencode deepseek-v4.1-flash default effort is max", () => {
    const config = buildProfileConfig({ profile: "opencode" });
    const options = config.provider["opencode-go"].models["deepseek-v4.1-flash"].options;
    assert.deepEqual(options, { reasoningEffort: "max" });
  });

  test("T-5.7 anthropic model uses #max and small_model uses #high variant refs", () => {
    const resolved = resolveProfile({ profile: "anthropic" });
    assert.equal(resolved.model, "anthropic/claude-haiku-5-5#max");
    assert.equal(resolved.small_model, "anthropic/claude-haiku-5-5#high");
  });

  test("T-5.9 opencode small_model = deepseek-v4.1-flash#max; team-lead (heavy) = claude-haiku-5-5#max; no deprecated deepseek-v4-flash", () => {
    const config = buildProfileConfig({ profile: "opencode" });
    assert.equal(config.small_model, "opencode-go/deepseek-v4.1-flash#max");
    assert.equal(config.agent.verifier.model, "opencode-go/deepseek-v4.1-flash#max");
    assert.equal(config.agent["team-lead"].model, "opencode-go/claude-haiku-5-5#max");
    assert.equal(JSON.stringify(config).includes("deepseek-v4-flash"), false);
  });

  test("T-5.10 claude refs all use the claude-agent provider with alias ids (no anthropic/ provider, no pinned version ids)", () => {
    const config = buildProfileConfig({ profile: "claude" });
    const refs = [config.model, config.small_model, ...Object.values(config.agent).map((agent) => agent.model)];
    assert.equal(refs.length, 2 + ALL_AGENTS.length); // model + small_model + one per pinned agent
    for (const ref of refs) {
      assert.match(ref, /^claude-agent\/(opus|sonnet|haiku)#high$/, ref);
    }
  });
});

// ── T-6: Error handling ─────────────────────────────────────────────────────

describe("T-6 error handling", () => {
  test("T-6.1 unknown profile throws with supported list", () => {
    assert.throws(
      () => resolveProfile({ profile: "bogus" }),
      /Unknown provider profile "bogus"\. Must be one of: opencode, openai, copilot, anthropic, claude/,
    );
  });
});

// ── T-7: readPluginOptions ──────────────────────────────────────────────────

describe("T-7 readPluginOptions", () => {
  let tmpDir;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "pp-test-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  function writeConfig(filename, content) {
    const filePath = path.join(tmpDir, filename);
    fs.writeFileSync(filePath, content);
    return filePath;
  }

  test("T-7.1 returns options from tuple plugin entry", () => {
    const filePath = writeConfig(
      "config.json",
      JSON.stringify({
        plugin: [["plugins/provider-profile.mjs", { profile: "openai" }]],
      }),
    );
    assert.deepEqual(readPluginOptions(filePath), { profile: "openai" });
  });

  test("T-7.2 returns {} when no provider-profile plugin present", () => {
    const filePath = writeConfig("config.json", JSON.stringify({ plugin: ["other.mjs"] }));
    assert.deepEqual(readPluginOptions(filePath), {});
  });

  test("T-7.3 returns {} on invalid JSON (no throw)", () => {
    const filePath = writeConfig("config.json", "{ not valid json");
    assert.deepEqual(readPluginOptions(filePath), {});
  });

  test("T-7.4 returns {} on missing file (no throw)", () => {
    const missing = path.join(tmpDir, "does-not-exist.json");
    assert.deepEqual(readPluginOptions(missing), {});
  });
});

// ── T-8: ProviderProfilePlugin placeholder ──────────────────────────────────

describe("T-8 ProviderProfilePlugin placeholder", () => {
  test("T-8.1 returns empty object", () => {
    assert.deepEqual(ProviderProfilePlugin(), {});
  });
});

// ── T-9: Source sync guard ──────────────────────────────────────────────────

describe("T-9 source sync guard", () => {
  test("T-9.1 plugins/ and .opencode/plugins/ copies are identical", () => {
    const src = fs.readFileSync(
      path.resolve(__dirname, "..", "plugins", "provider-profile.mjs"),
      "utf8",
    );
    const copy = fs.readFileSync(
      path.resolve(__dirname, "..", ".opencode", "plugins", "provider-profile.mjs"),
      "utf8",
    );
    assert.equal(copy, src, "the two provider-profile.mjs copies must stay in sync");
  });
});
