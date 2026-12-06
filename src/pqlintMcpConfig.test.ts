import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { KEY_ENV_VAR, KEY_HEADER, buildHeaders, chooseKey } from './pqlintMcpConfig';

test('chooseKey prefers the environment variable over the stored key', () => {
  assert.equal(chooseKey({ [KEY_ENV_VAR]: 'from-env' }, 'from-store'), 'from-env');
});

test('chooseKey falls back to the stored key', () => {
  assert.equal(chooseKey({}, 'from-store'), 'from-store');
});

test('chooseKey treats empty and whitespace-only values as unset', () => {
  assert.equal(chooseKey({ [KEY_ENV_VAR]: '   ' }, '  '), undefined);
  assert.equal(chooseKey({ [KEY_ENV_VAR]: '' }, undefined), undefined);
  assert.equal(chooseKey({ [KEY_ENV_VAR]: '  ' }, 'from-store'), 'from-store');
});

test('chooseKey trims the key', () => {
  assert.equal(chooseKey({ [KEY_ENV_VAR]: ' abc \n' }, undefined), 'abc');
});

test('buildHeaders sends the subscription key header only when there is a key', () => {
  assert.deepEqual(buildHeaders('abc'), { [KEY_HEADER]: 'abc' });
  assert.deepEqual(buildHeaders(undefined), {});
});
