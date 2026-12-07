# MCP review: VS Code and GitHub Copilot (VS Code 1.149)

Reviewed 2026-12-06 on branch `dev/review-vscode-copilot-mcp` against VS Code 1.149 (the version installed on the review machine) and Power BI Authoring MCP extension 1.0.1.

**Question:** did MCP configuration change in GitHub Copilot / VS Code in a way that breaks this extension?

**Short answer:** yes, in three places (findings 1, 2 and 6). Fixes are on this branch; see Fix status.

## How to read the confidence labels

- **Verified here**: observed in this repo, the installed VS Code bundle, or local logs.
- **From docs**: taken from the VS Code documentation and release notes (fetched 2026-12-06). Not reproduced on this machine.
- **Not tested**: a hypothesis that needs a run in the Extension Development Host.

## Findings

### 1. `configureMcpSettings()` writes to settings that no longer exist (Verified here, runtime failure not tested)

[src/extension.ts](../src/extension.ts) calls `config.update('mcp.inputs', ...)` and `config.update('mcp.servers', ...)` at the Global scope on every activation.

- The VS Code 1.149 workbench bundle (`resources/app/out/vs/workbench/workbench.desktop.main.js`) registers no `mcp`, `mcp.servers` or `mcp.inputs` setting. It does register `chat.mcp.*` settings (access, discovery, autostart, workspaceRootConfig, and others).
- `config.update` on an unregistered key is expected to reject. `configureMcpSettings()` is neither awaited nor caught in `activate()`, so a rejection would be silent apart from an unhandled-rejection log entry.
- The user's `settings.json` here has no `mcp` key. The `pqlint-mcp` entry lives in the profile `mcp.json` (`servers` / `inputs`), where an older VS Code migration or a manual setup put it.
- That `mcp.json` entry masks the bug on this machine: the extension may be failing to configure anything while a previous config keeps working.

### 2. The default Copilot harness does not read `mcp.json` or `${input:...}` (From docs)

Per the VS Code MCP configuration reference and release notes 1.140 to 1.149:

| Item | What the docs say |
|---|---|
| Default harness | The Copilot harness has been the default for new sessions since 1.143. |
| Files it reads | User: `~/.copilot/mcp-config.json` (or `$COPILOT_HOME/mcp-config.json`). Workspace: `.mcp.json` at the root. Both use a top-level `mcpServers` object. |
| `mcp.json` / `.vscode/mcp.json` | These use the `servers` format. The Copilot harness does not read them directly. It forwards only eligible definitions. "Forwarding is not automatic migration." |
| `${input:...}` | Definitions that use `${input:...}` or `${command:...}` are not forwarded to Copilot sessions. Copilot files support `${ENV_VAR}` and `${ENV_VAR:-default}` instead. |
| Local harness | Deprecated in 1.146. Removal is announced for February 2027. |
| Agent-scoped `mcp-servers` | Recognized by the editor but not forwarded. Servers must come from the supported config. |

**Impact on this extension:** `pqlint-mcp` is defined with `'Ocp-Apim-Subscription-Key': '${input:OCP_APIM_SUBSCRIPTION_KEY}'` and a `promptString` input. That definition is not forwarded to Copilot sessions, so `pqlint-mcp/*` tools disappear from the `PQL - Linter` agent in the default harness. This is the most likely cause of "MCPs stopped working in GitHub Copilot".

Doc caveats: the 1.140 notes call `.vscode/mcp.json` "deprecated" in screenshot captions while the same page's deprecations section says "None". The `mcp` object in `settings.json` is not mentioned in any release note I read, so its removal date is unknown; the bundle check in finding 1 is the evidence.

### 3. Agent tool names may not match the Power BI MCP server name (Verified here, effect not tested)

[resources/agents/power-query-linter.md](../resources/agents/power-query-linter.md) and [resources/agents/power-query-tester.sudo.md](../resources/agents/power-query-tester.sudo.md) list `powerbi-modeling-mcp/*` in `tools:`. The generator source [agent-src/agents.json](../agent-src/agents.json) also uses the token `mcp_powerbi-model_dax_query_operations`.

The installed Microsoft extension (`analysis-services.powerbi-modeling-mcp` 1.0.1) registers its server differently:

- provider id `powerbi-authoring-local.servers`, label "Power BI Authoring MCP Server"
- server definition name `powerbi-authoring-local` (`out/mcpServerManager.js`)

The docs say `tools` entries use `<server name>/*`. If VS Code keys the tool set by the registered server name, `powerbi-modeling-mcp/*` matches nothing and the tester agent loses `dax_query_operations`. I could not confirm how VS Code names the tool set without running it. The Claude Code side is unaffected because the plugin starts its own `powerbi-modeling-mcp` over `npx`.

### 4. No extension-contributed MCP server (Verified here)

The extension has no `mcpServerDefinitionProviders` contribution and no `vscode.lm.registerMcpServerDefinitionProvider` call. That is the supported path for an extension to ship an MCP server, and the Power BI extension uses it. The docs say eligible extension-provided definitions can be forwarded to Copilot sessions. Whether a provider that resolves the key at start time stays eligible is not tested.

### 5. Claude Code side (Verified here, minor)

The local Claude Code log shows `Plugin MCP server error - mcp-config-invalid: ... Missing environment variables: OCP_APIM_SUBSCRIPTION_KEY` for `pqlint-mcp` when the variable is unset. The server still reported "connected", so tools are listed but calls will not authenticate. This is not a regression, but the README should say the variable must be set before launching Claude Code.

### 6. The extension could not activate without a separate `github.copilot-chat` extension (Verified here, headless run on 1.149)

[package.json](../package.json) declared `extensionDependencies: ["github.copilot-chat"]`. In current VS Code, Copilot Chat is built in and is not always present as an installed extension.

A headless run on VS Code 1.149 with a clean profile (extension host test, version 1.3.0 before the fix):

- `GitHub.copilot-chat` was not an installed extension.
- `activate()` failed with `Cannot activate the 'Power Query Lint' extension because it depends on unknown extension 'github.copilot-chat'`.
- `isActive` still reported `true`, but no `powerquery-lint.*` command was registered, so none of the extension's code ran: no MCP registration, no Claude Code prompt.

A second window opened with the new Agent Host chat (`agent-host-copilotcli` sessions) also never activated the Copilot Chat extension or this one. This is the likeliest reason MCP "stopped working" in several setups at once, because it needs no MCP change at all: the extension was simply off. In a window where Copilot Chat does activate, as in the reviewer's normal windows, the extension still worked, which is why it was not seen everywhere.

**Fixed:** `extensionDependencies` removed. The same headless run now reports `forcedActivation: ok` and registers all six commands. Nothing in `src/` imports Copilot Chat.

### 7. Live test of 1.3.0: `Unable to sign in to pqlint-mcp` (Verified here, from the VS Code logs)

The first published pre-release (1.3.0) showed `Failed to fetch authorization server metadata from all attempted URLs` for `pqlint-mcp`.

- The `window4/agentHostMcpServer.*.log` files show that the Copilot agent host did receive the extension-provided definition and tried to start it: `Server 'pqlint-mcp' is starting`, then `requires authentication (https://pqlint.com/api/mcp)`.
- The agent host starts the definition as provided. It did not call `resolveMcpServerDefinition`, so the start-time key prompt never ran, and the request went out with no `Ocp-Apim-Subscription-Key` header.
- The server answers a keyless request with a plain `401` JSON-RPC error and no OAuth metadata. VS Code treats any 401 as an authorization challenge, tries OAuth discovery, and reports the error above.
- This answers the open question about forwarding: extension-provided definitions are forwarded to the Copilot agent host. The key has to be in the definition when it is provided.
- `pqlint.com` also answers with a 307 redirect to `www.pqlint.com`.

**Fixed in 1.3.1:** the provider returns no server until a key exists (environment variable or SecretStorage), asks for the key with a notification on activation, and refreshes the definition when it is saved. The server URL is now `https://www.pqlint.com/api/mcp`. `resolveMcpServerDefinition` was removed because the agent host does not use it.

## Not covered

- `extensionDependencies: github.copilot-chat` in [package.json](../package.json) was not checked against 1.149. (`chatAgents` and `chatSkills` were: both are still contribution points.)
- No reproduction in the Extension Development Host yet. The Copilot harness behavior in findings 2 and 3 comes from documentation.

## Fix status

Implemented on this branch (2026-12-06):

| Finding | Change |
|---|---|
| 1 | `configureMcpSettings()` removed. Nothing writes `mcp.*` user settings any more. |
| 2, 4 | New [src/pqlintMcp.ts](../src/pqlintMcp.ts) registers an extension-provided server through `vscode.lm.registerMcpServerDefinitionProvider`, declared under `contributes.mcpServerDefinitionProviders`. The key comes from `OCP_APIM_SUBSCRIPTION_KEY` or SecretStorage and is requested when the server starts, so there is no `${input:...}`. Commands `Power Query: Set Subscription Key` and `Clear Subscription Key` manage the stored key. |
| 3 | The Copilot agents now list `powerbi-authoring-local/*` (the name the Power BI extension registers; confirmed in its code and in the VS Code agent host logs) next to `powerbi-modeling-mcp/*` (standalone setups). The Tester's instructions, the `pql-test` skill and the `semantic-model-authoring` skill say the two names are the same tools. The stale `mcp_powerbi-model_` tool prefix is now plain `dax_query_operations`. The Claude Code agents are unchanged, because the plugin starts its own `powerbi-modeling-mcp`. |
| 5 | README now documents the key setup. |
| 6 | `extensionDependencies` removed. Verified with a headless extension-host run on 1.149: activates, all six commands register. |

Checked against the installed VS Code 1.149 bundle: the `mcpServerDefinitionProviders` contribution point and the provider API exist, and `chatAgents` and `chatSkills` are still valid contribution points. Lint, compile and 5 unit tests pass (`npm test`, now also in CI). `engines.vscode` is raised to `^1.101.0`, the version I believe introduced this API; confirm before release.

**Still unverified, needs an interactive run:**

- ~~Forwarding~~ Resolved by finding 7: definitions are forwarded to the agent host, but a start-time key is not used there. 1.3.1 provides the key in the definition. Still to confirm: that the 1.3.1 server connects with a valid key through the agent host.
- Whether the tool set name is `pqlint-mcp` (the definition label) in the tool picker and for `pqlint-mcp/*` in agent files.
- Behavior when a user's own `mcp.json` still defines `pqlint-mcp` (the README now tells users to remove it). The log shows VS Code resolves same-named servers by overwriting, with a warning.
- That VS Code keys the Power BI tool set by the server name `powerbi-authoring-local` for the `tools:` entry. The logs show the server by that name; confirm in the tools picker.

## Proposed next steps

1. Run the extension in the Extension Development Host on 1.149 and open a Copilot session. Confirm `pqlint-mcp` and its tools are listed, a call succeeds, and the key prompt appears once (the unverified items above).
2. If forwarding fails, switch to writing `~/.copilot/mcp-config.json` with `${OCP_APIM_SUBSCRIPTION_KEY}` (merge, never overwrite the user's file).
3. Align the agent `tools:` names with the names VS Code actually assigns to the Power BI server, and regenerate with `npm run build:agents`.
4. Plan for the Local harness removal in February 2027.
5. `pql-webapp-ts` must change to match: see `tasks/vscode-copilot-mcp-epic.md` on its `development` branch.
