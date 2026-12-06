# MCP review: VS Code and GitHub Copilot (VS Code 1.149)

Reviewed 2026-12-06 on branch `dev/review-vscode-copilot-mcp` against VS Code 1.149 (the version installed on the review machine) and Power BI Authoring MCP extension 1.0.1.

**Question:** did MCP configuration change in GitHub Copilot / VS Code in a way that breaks this extension?

**Short answer:** yes, in two places. Neither fix has been applied yet; this document is the evidence and the proposed direction.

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

## Not covered

- `contributes.chatAgents`, `contributes.chatSkills` and `extensionDependencies: github.copilot-chat` in [package.json](../package.json) were not checked against 1.149.
- No reproduction in the Extension Development Host yet. The Copilot harness behavior in findings 2 and 3 comes from documentation.

## Proposed next steps

1. Reproduce in the Extension Development Host on 1.149: confirm the `config.update` rejection (finding 1), then open a Copilot session and list the tools the agents see (findings 2 and 3).
2. Replace `configureMcpSettings()`. Candidate design: write `pqlint-mcp` to `~/.copilot/mcp-config.json` using `${OCP_APIM_SUBSCRIPTION_KEY}` (merge, never overwrite the user's file), or contribute an `mcpServerDefinitionProviders` entry that takes the key from `SecretStorage`. Decide after step 1.
3. Align the agent `tools:` names with the names VS Code actually assigns to the Power BI server, and regenerate with `npm run build:agents`.
4. Update the README MCP section (it currently says MCP is configured through `mcp.json` in the extension root).
5. Plan for the Local harness removal in February 2027.
