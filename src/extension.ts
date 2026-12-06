import * as vscode from 'vscode';
import { registerClaudeCodeSupport } from './claudeCode';
import { registerPqlintMcp } from './pqlintMcp';

/**
 * Activates the Power Query Lint extension
 * This function is called when the extension is activated
 */
export function activate(context: vscode.ExtensionContext) {
  // Register lint document command
  const lintDocumentCommand = vscode.commands.registerCommand(
    'powerquery-lint.lint',
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showInformationMessage('No active editor found');
        return;
      }

      if (editor.document.languageId !== 'powerquery') {
        vscode.window.showWarningMessage('Current file is not a Power Query file');
        return;
      }

      vscode.window.showInformationMessage('Linting Power Query document...');
      // TODO: Implement actual linting logic
    }
  );

  // Register lint workspace command
  const lintWorkspaceCommand = vscode.commands.registerCommand(
    'powerquery-lint.lintWorkspace',
    async () => {
      vscode.window.showInformationMessage('Linting Power Query workspace...');
      // TODO: Implement workspace linting logic
    }
  );

  // Register commands
  context.subscriptions.push(lintDocumentCommand);
  context.subscriptions.push(lintWorkspaceCommand);

  // Provide the pqlint-mcp server to VS Code (replaces writing mcp.* user settings)
  registerPqlintMcp(context);

  // Opt-in: offer to provide the agents and skills to Claude Code
  registerClaudeCodeSupport(context);
}

/**
 * Deactivates the extension
 * This function is called when the extension is deactivated
 */
export function deactivate() {}
