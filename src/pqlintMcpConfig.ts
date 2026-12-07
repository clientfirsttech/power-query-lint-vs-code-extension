/** Pure helpers for the pqlint-mcp server definition. No `vscode` import, so they run under `node --test`. */

export const SERVER_LABEL = 'pqlint-mcp';
/** The canonical host. `pqlint.com` answers with a 307 redirect to `www.pqlint.com`, so use the target directly. */
export const SERVER_URL = 'https://www.pqlint.com/api/mcp';
export const KEY_HEADER = 'Ocp-Apim-Subscription-Key';
export const KEY_ENV_VAR = 'OCP_APIM_SUBSCRIPTION_KEY';

/**
 * Picks the subscription key. An environment variable wins over the stored key so that it behaves the same
 * as the Claude Code plugin, which reads the same variable. Whitespace-only values count as unset.
 */
export function chooseKey(env: Record<string, string | undefined>, stored: string | undefined): string | undefined {
  const fromEnv = env[KEY_ENV_VAR]?.trim();
  if (fromEnv) {
    return fromEnv;
  }
  const fromStore = stored?.trim();
  return fromStore || undefined;
}

/** Headers for the server definition. Empty when there is no key yet; the key is requested when the server starts. */
export function buildHeaders(key: string | undefined): Record<string, string> {
  return key ? { [KEY_HEADER]: key } : {};
}
