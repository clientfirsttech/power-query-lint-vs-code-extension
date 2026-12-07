import * as vscode from 'vscode';
import { KEY_ENV_VAR, SERVER_LABEL, SERVER_URL, buildHeaders, chooseKey } from './pqlintMcpConfig';

/** Must match `contributes.mcpServerDefinitionProviders[].id` in package.json. */
export const PROVIDER_ID = 'powerQueryLint.servers';
const SECRET_NAME = 'powerQueryLint.subscriptionKey';

/**
 * Supplies the pqlint-mcp server to VS Code as an extension-provided MCP server.
 *
 * This replaces writing `mcp.servers` / `mcp.inputs` into user settings. Those settings are not registered in
 * current VS Code, and `${input:...}` definitions are not forwarded to Copilot sessions. The key comes from the
 * `OCP_APIM_SUBSCRIPTION_KEY` environment variable or SecretStorage.
 *
 * The server is only offered once a key exists. Copilot sessions run in the agent host, which starts a definition
 * as provided and never calls `resolveMcpServerDefinition`, so a keyless definition would get a 401 that VS Code
 * reports as "Unable to sign in ... authorization server metadata". The key is asked for on activation instead.
 */
class PqlintMcpProvider implements vscode.McpServerDefinitionProvider<vscode.McpHttpServerDefinition> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeMcpServerDefinitions = this.changed.event;

  constructor(
    private readonly secrets: vscode.SecretStorage,
    private readonly version: string
  ) {}

  async currentKey(): Promise<string | undefined> {
    return chooseKey(process.env, await this.secrets.get(SECRET_NAME));
  }

  async provideMcpServerDefinitions(): Promise<vscode.McpHttpServerDefinition[]> {
    const key = await this.currentKey();
    if (!key) {
      return [];
    }
    return [new vscode.McpHttpServerDefinition(SERVER_LABEL, vscode.Uri.parse(SERVER_URL), buildHeaders(key), this.version)];
  }

  refresh(): void {
    this.changed.fire();
  }

  dispose(): void {
    this.changed.dispose();
  }
}

async function promptForKey(): Promise<string | undefined> {
  const entered = await vscode.window.showInputBox({
    title: 'Power Query Lint subscription key',
    prompt: `Enter your Power Query Lint subscription key. It is stored in VS Code's secret storage. You can also set the ${KEY_ENV_VAR} environment variable.`,
    password: true,
    ignoreFocusOut: true
  });
  return entered?.trim() || undefined;
}

export function registerPqlintMcp(context: vscode.ExtensionContext): void {
  const provider = new PqlintMcpProvider(context.secrets, String(context.extension.packageJSON.version));

  async function askForKey(): Promise<void> {
    const entered = await promptForKey();
    if (entered) {
      await context.secrets.store(SECRET_NAME, entered);
      provider.refresh();
      vscode.window.showInformationMessage('Power Query Lint subscription key saved. The pqlint-mcp server is now available.');
    }
  }

  void provider.currentKey().then(async (key) => {
    if (key) {
      return;
    }
    const choice = await vscode.window.showWarningMessage(
      `The pqlint-mcp server needs your Power Query Lint subscription key. Enter it now, or set the ${KEY_ENV_VAR} environment variable and restart VS Code.`,
      'Enter key',
      'Later'
    );
    if (choice === 'Enter key') {
      await askForKey();
    }
  });

  context.subscriptions.push(
    provider,
    vscode.lm.registerMcpServerDefinitionProvider(PROVIDER_ID, provider),
    vscode.commands.registerCommand('powerquery-lint.setSubscriptionKey', askForKey),
    vscode.commands.registerCommand('powerquery-lint.clearSubscriptionKey', async () => {
      await context.secrets.delete(SECRET_NAME);
      provider.refresh();
      vscode.window.showInformationMessage('Power Query Lint subscription key removed from secret storage.');
    })
  );
}
