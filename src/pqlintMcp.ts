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
 * `OCP_APIM_SUBSCRIPTION_KEY` environment variable or SecretStorage, and is asked for once, when the server starts.
 */
class PqlintMcpProvider implements vscode.McpServerDefinitionProvider<vscode.McpHttpServerDefinition> {
  private readonly changed = new vscode.EventEmitter<void>();
  readonly onDidChangeMcpServerDefinitions = this.changed.event;

  constructor(
    private readonly secrets: vscode.SecretStorage,
    private readonly version: string
  ) {}

  async provideMcpServerDefinitions(): Promise<vscode.McpHttpServerDefinition[]> {
    const key = chooseKey(process.env, await this.secrets.get(SECRET_NAME));
    return [new vscode.McpHttpServerDefinition(SERVER_LABEL, vscode.Uri.parse(SERVER_URL), buildHeaders(key), this.version)];
  }

  /** Called when the server is about to start, so user interaction is allowed here and not in `provide`. */
  async resolveMcpServerDefinition(server: vscode.McpHttpServerDefinition): Promise<vscode.McpHttpServerDefinition | undefined> {
    if (Object.keys(server.headers).length > 0) {
      return server;
    }
    const entered = await promptForKey();
    if (!entered) {
      return undefined;
    }
    await this.secrets.store(SECRET_NAME, entered);
    server.headers = buildHeaders(entered);
    return server;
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

  context.subscriptions.push(
    provider,
    vscode.lm.registerMcpServerDefinitionProvider(PROVIDER_ID, provider),
    vscode.commands.registerCommand('powerquery-lint.setSubscriptionKey', async () => {
      const entered = await promptForKey();
      if (entered) {
        await context.secrets.store(SECRET_NAME, entered);
        provider.refresh();
        vscode.window.showInformationMessage('Power Query Lint subscription key saved.');
      }
    }),
    vscode.commands.registerCommand('powerquery-lint.clearSubscriptionKey', async () => {
      await context.secrets.delete(SECRET_NAME);
      provider.refresh();
      vscode.window.showInformationMessage('Power Query Lint subscription key removed from secret storage.');
    })
  );
}
