// Launches VS Code and runs suite.js inside its extension host, with this extension loaded from the repo.
// Needs a display: on Linux CI run it under `xvfb-run -a`. Run `npm run compile` first.
const path = require('node:path');
const os = require('node:os');
const fs = require('node:fs');
const { runTests } = require('@vscode/test-electron');

async function main() {
  const root = path.resolve(__dirname, '..', '..');
  // A clean profile and no other extensions: the extension must activate without Copilot Chat installed.
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'pql-host-test-'));
  try {
    await runTests({
      version: process.env.VSCODE_TEST_VERSION || 'stable',
      extensionDevelopmentPath: root,
      extensionTestsPath: path.join(__dirname, 'suite.js'),
      launchArgs: [
        '--disable-extensions',
        '--disable-workspace-trust',
        '--user-data-dir', path.join(scratch, 'user'),
        '--extensions-dir', path.join(scratch, 'ext')
      ]
    });
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
