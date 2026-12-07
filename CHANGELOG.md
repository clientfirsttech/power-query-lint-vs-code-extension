# Changelog

All notable changes to this project will be documented in this file. See [standard-version](https://github.com/conventional-changelog/standard-version) for commit guidelines.

## [1.4.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v1.2.1...v1.4.0) (2026-12-07)

This release also contains the work from the 1.3.x pre-releases.

### Bug Fixes

* **activation:** drop the `github.copilot-chat` extension dependency. Copilot Chat is built into current VS Code and is not always an installed extension, so the extension could fail to activate (`depends on unknown extension 'github.copilot-chat'`) and register nothing.
* **mcp:** provide `pqlint-mcp` to GitHub Copilot as an extension-provided MCP server. The extension no longer writes `mcp.servers` and `mcp.inputs` to user settings: VS Code no longer registers those settings, and the default Copilot harness does not forward `${input:...}` definitions.
* **mcp:** offer the server only once a subscription key exists (from `OCP_APIM_SUBSCRIPTION_KEY` or VS Code secret storage) and ask for it on startup. Without a key the server answered 401, which VS Code reported as "Unable to sign in to pqlint-mcp".
* **mcp:** use the canonical `www.pqlint.com` host instead of the redirect from `pqlint.com`.
* **agents:** the Copilot agents list `powerbi-authoring-local/*`, the name the Power BI Authoring MCP Server extension registers, so the Power BI tools are available to the Linter and Tester.

### Features

* **commands:** `Power Query: Set Subscription Key` and `Power Query: Clear Subscription Key`.
* **pql-assert:** update the bundled PQL.Assert library, skill and Tester agent to 0.9.1 (0.8.0 NULL handling changes, rate and share functions, `LibraryVersion()`, deprecated 0.7.x functions).

### Other

* VS Code 1.101.0 or higher is required (the extension MCP server API). Checked on 1.101.0 and on current stable.
* Add unit tests and a headless activation test (`npm run test:host`) to CI.
* If you configured `pqlint-mcp` yourself in `mcp.json` or settings for an earlier version, remove it so the server is not listed twice.

### [1.1.7](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v1.1.6...v1.1.7) (2026-08-17)


### Features

* **tester:** enhance pql-test functionality with user-provided model paths and authentication checks ([2390d2d](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/commit/2390d2dde2e598fb91dba79a78b722011f0af4be))

### [1.1.6](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v1.1.5...v1.1.6) (2026-08-17)


### Features

* **tester:** streamline pql-test installation with automatic venv setup and remove version checks ([c351771](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/commit/c351771845bd2ff7dbd3b5d37fd29e4a7f213a0e))

### [1.1.5](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v1.1.4...v1.1.5) (2026-08-17)

### [1.1.4](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v1.1.1...v1.1.4) (2026-08-17)


### Features

* **tester:** enhance pql-test installation process with automatic venv setup and improved error handling ([6358a84](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/commit/6358a84f5b823f6fff8d5a6deaec6cefc359e0b3))
* **tester:** update fallback command for pql-test and enhance version checks ([8271ab3](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/commit/8271ab362c1fac73f304986944ae78d38ebda23d))

## [1.1.1](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v1.1.0...v1.1.1) (2026-08-14)

### Bug Fixes

* declare `execute` tool in PQL - Tester agent so shell commands can run
* detect `pql-test` via CLI and `python -m pql_test` module fallback
* surface clear install instructions instead of silently falling back to MCP

### Features

* add `forceMcp` routing so users can still request DAX Query View / MCP execution explicitly

> ⚠️ **Pre-release**: This version is published as a VS Code Marketplace pre-release (odd minor version). Users must opt in via the pre-release channel.

## [1.1.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v1.0.0...v1.1.0) (2026-08-14)

### Features

* add `pql-test` skill to PQL - Tester agent
* prefer `pql-test` CLI for test discovery (`retrieve-tests`) and execution (`run-tests`)
* support `--env`, `--output`, and `--log-format` options in test execution requests
* fall back to MCP direct DAX execution when `pql-test` is unavailable

> ⚠️ **Pre-release**: This version is published as a VS Code Marketplace pre-release (odd minor version). Users must opt in via the pre-release channel.

## [1.0.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.9.0...v1.0.0) (2026-08-14)

### Features

* update pql-assert skill to PQL.Assert DAX Library 0.5.0 from DAX Lib
* add Perspective assertions: `PQL.Assert.Perspective.ShouldExist`, `ShouldContain`, `ShouldMatchSchema`
* add Partition assertions: `PQL.Assert.Partitions.ShouldExist`, `ShouldBe`, `ShouldBeAtLeast`
* document Object Level Security (OLS) assertions: `PQL.Assert.OLS.TableShouldBeHidden`, `TableShouldBeVisible`, `ColumnShouldBeHidden`, `ColumnShouldBeVisible`
* update V2 test discovery documentation to include `[PQLAssert_RoleName]` metadata and OLS/RLS execution guidance

## [0.9.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.8.0...v0.9.0) (2026-05-13)

### [0.7.1](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.7.0...v0.7.1) (2026-03-12)

## [0.8.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.7.0...v0.8.0) (2026-05-12)
### [0.7.1](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.7.0...v0.7.1) (2026-03-12)


### Bug Fixes

* fixViolation step 31 now retrieves AIFixInstructions and ErrorInformation directly from State.lintResults (populated during linting) instead of calling get_lint_rules; falls back to get_lint_rules only when the data is missing

## [0.7.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.6.1...v0.7.0) (2026-03-11)


### Features

* update power query linter agent with AIFixInstructions and ErrorInformation interfaces aligned to PQLint API OpenAPI spec (RuleResult PascalCase fields: ID, Name, Category, Description, Severity, Passed; ErrorInformation with nested errorLocation/positionStart/positionEnd; added ErrorPosition and Rule interfaces)
* agent now prompts user to apply fixes after linting before modifying any TMDL or Power Query code
* agent guards fix application — only executes when AIFixInstructions.IsActive is true and Prompt is non-empty; skips silently when no fix is available
* agent uses ErrorInformation.errorLocation.positionStart.lineNumber to target the correct line for non-whole-query fixes

### [0.6.1](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.6.0...v0.6.1) (2026-03-09)

## [0.6.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.5.1...v0.6.0) (2026-03-04)


### Features

* add reserved DAX words reference file to pql-assert skill
* update pql-assert skill with reserved DAX words guidance
* update power query tester agent to reference reserved DAX words

### [0.5.1](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.5.0...v0.5.1) (2026-03-04)


### Bug Fixes

* update version references

## [0.5.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.4.2...v0.5.0) (2026-03-03)


### Features

* add schema difference notation to pql-assert skill

### [0.4.2](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.4.1...v0.4.2) (2026-03-02)

### [0.4.1](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.4.0...v0.4.1) (2026-02-28)


### Bug Fixes

* handle case where DAXQueries function name is not yet defined in power query tester agent

## [0.4.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.3.5...v0.4.0) (2026-02-28)


### Features

* adjust testing agent to instruct adding new functions to functions.tmdl

### [0.3.5](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.3.4...v0.3.5) (2026-02-27)


### Features

* update power query tester agent with correct DAX folder implementation guidance

### [0.3.4](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.3.3...v0.3.4) (2026-02-27)


### Features

* adjust power query tester instructions ([a901172](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/commit/a901172f8b7006df401f26c603bab09ea840888b))

### Bug Fixes

* update README with correct Power BI Model MCP reference

### [0.3.3](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.3.2...v0.3.3) (2026-02-25)

### [0.3.2](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.3.1...v0.3.2) (2026-02-25)


### Bug Fixes

* fix to creating tests in power query tester agent and pql-assert skill
* update README

### [0.3.1](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.3.0...v0.3.1) (2026-02-25)

## [0.3.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.2.3...v0.3.0) (2026-02-25)


### Features

* moved fucntions.tmdl into skills ([7f6f7b7](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/commit/7f6f7b736294cde7b511fe48ba5bf8ea9b7fe2cb))

### [0.2.3](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.2.2...v0.2.3) (2026-02-24)


### Bug Fixes

* documentation for public consumption ([635856b](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/commit/635856b8fc62421c27ead3de568857681ba41f97))

### [0.2.2](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.2.1...v0.2.2) (2026-02-24)


### Bug Fixes

* documentation on capabilities ([fd20349](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/commit/fd2034959422c7d5b80311fb16e7c391d31cb085))

### [0.2.1](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.2.0...v0.2.1) (2026-02-20)


### Features

* update linter and tester agent instructions; remove legacy agent file

## [0.2.0](https://github.com/clientfirsttech/power-query-lint-vs-code-extension/compare/v0.1.0...v0.2.0) (2026-02-20)


### Features

* add custom agent mode installs for power query linter and tester; add power-query-linter.md and power-query-tester.md agent instruction files; update package.json for new agent registration

## [0.1.0] (2026-02-20)


### Features

* initial MCP server registration; add README, agent instructions, extension icon; restructure package to support VS Code MCP extension pattern

## 0.1.0 (2026-02-20)

## [0.0.1] - 2026-02-13

### Added
- Initial release of Power Query Lint VS Code extension
- Basic Power Query language support (.pq, .pqm files)
- Lint Document command
- Lint Workspace command
- MCP (Model Context Protocol) server integration
- Two MCP tools: `lint_powerquery` and `analyze_powerquery`
- Configuration settings for enabling/disabling features
- VS Code debug configuration
- Comprehensive documentation and setup instructions

### Security
- Updated @modelcontextprotocol/sdk to version 1.25.2 to address:
  - ReDoS vulnerability (CVE addressed in 1.25.2)
  - DNS rebinding protection not enabled by default (CVE addressed in 1.24.0)

### Features
- Language support for Power Query with syntax highlighting configuration
- MCP server for AI agent integration
- Extensible architecture for future linting rules

### Documentation
- Complete README with installation instructions
- MCP server setup guide for Claude Desktop and other clients
- Development and contribution guidelines
