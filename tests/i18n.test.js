import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FILES, loadContent } from '../src/content/index.js';
import { LANGUAGES } from '../src/i18n/language.js';

/** The shape of a value: keys, array lengths, function arity and the {placeholders} of every string. */
function shape(value, path = '') {
  if (typeof value === 'function') return [`${path}: fn/${value.length}`];
  if (Array.isArray(value)) return [`${path}: [${value.length}]`, ...value.flatMap((item, i) => shape(item, `${path}[${i}]`))];
  if (value && typeof value === 'object') {
    return Object.keys(value).flatMap((key) => shape(value[key], `${path}.${key}`));
  }
  if (typeof value === 'string') return [`${path}: ${(value.match(/\{\w+\}/g) || []).sort().join(',')}`];
  return [`${path}: ${typeof value}`];
}

/** Fields that hold data, not text: they must be equal in every language. */
const DATA_KEYS = new Set(['id', 'module', 'widget', 'visual', 'stage', 'task', 'focus']);

function dataOf(value, path = '') {
  if (Array.isArray(value)) return value.flatMap((item, i) => dataOf(item, `${path}[${i}]`));
  if (value && typeof value === 'object' && typeof value !== 'function') {
    return Object.keys(value).flatMap((key) => (DATA_KEYS.has(key)
      ? [`${path}.${key}=${JSON.stringify(value[key])}`]
      : dataOf(value[key], `${path}.${key}`)));
  }
  return [];
}

const [base, ...others] = LANGUAGES;
const baseContent = await loadContent(base);

for (const language of others) {
  const content = await loadContent(language);
  FILES.forEach((file, index) => {
    test(`${language}/${file} has the same shape as ${base}`, () => {
      for (const name of Object.keys(baseContent[index])) {
        assert.ok(name in content[index], `${language}/${file}: missing export ${name}`);
        assert.deepEqual(shape(content[index][name], name), shape(baseContent[index][name], name));
        assert.deepEqual(dataOf(content[index][name], name), dataOf(baseContent[index][name], name));
      }
    });
  });
}
