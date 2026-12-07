// Runs inside the VS Code extension host (loaded by runTest.js). Guards against the extension failing to
// activate, which lint and unit tests cannot see (for example a dependency on an extension that is not installed).
const assert = require('node:assert/strict');
const vscode = require('vscode');

const EXTENSION_ID = 'ClientFirstTechnologies.power-query-lint';
const EXPECTED_COMMANDS = [
  'powerquery-lint.lint',
  'powerquery-lint.lintWorkspace',
  'powerquery-lint.setSubscriptionKey',
  'powerquery-lint.clearSubscriptionKey',
  'powerquery-lint.enableClaudeCode',
  'powerquery-lint.disableClaudeCode'
];

exports.run = async function run() {
  const ext = vscode.extensions.getExtension(EXTENSION_ID);
  assert.ok(ext, `extension ${EXTENSION_ID} is not loaded`);

  // isActive can report true even when activate() threw, so check the commands as well.
  await ext.activate();
  assert.equal(ext.isActive, true);

  const registered = new Set(await vscode.commands.getCommands(true));
  for (const command of EXPECTED_COMMANDS) {
    assert.ok(registered.has(command), `command ${command} was not registered, so activate() did not complete`);
  }

  const contributes = ext.packageJSON.contributes;
  assert.ok(
    contributes.mcpServerDefinitionProviders?.some((p) => p.id === 'powerQueryLint.servers'),
    'mcpServerDefinitionProviders contribution is missing'
  );
  assert.equal(ext.packageJSON.extensionDependencies, undefined, 'extensionDependencies would block activation where Copilot Chat is built in');
};
