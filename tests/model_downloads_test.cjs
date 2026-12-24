// INTERNAL NOTES: Run with node tests/model_downloads_test.cjs.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const script = readFileSync(join(__dirname, '../public/model-downloads.js'), 'utf8');
const fallback = '—';
const models = [
  { id: 'UnimeType/Transliteration-2.0-4B', downloads: 330 },
  { id: 'UnimeType/Transliteration-2.0-4B-Safetensors', downloads: 640 },
  { id: 'UnimeType/Transliteration-2.0-4B-GGUF', downloads: 151 },
  { id: 'UnimeType/Transliteration-2.0-0.8B', downloads: 327 },
  { id: 'UnimeType/Transliteration-2.0-0.8B-Safetensors', downloads: 594 },
  { id: 'UnimeType/Transliteration-2.0-0.8B-GGUF', downloads: 241 },
  { id: 'UnimeType/Transliteration-4B', downloads: 150 },
  { id: 'UnimeType/Transliteration-4B-Safetensors', downloads: 79 },
  { id: 'UnimeType/Transliteration-4B-GGUF', downloads: 64 },
];

async function render(body, { ok = true, offline = false } = {}) {
  const link = { title: '', setAttribute(name, value) { this[name] = value; } };
  const label = { textContent: fallback, closest: () => link };
  runInNewContext(script, {
    document: { querySelector: () => label },
    fetch: async () => {
      if (offline) throw new Error('Offline');
      return { ok, json: async () => body };
    },
  });
  await new Promise(setImmediate);
  if (label.textContent !== fallback) {
    assert.equal(link['aria-label'], `${label.textContent} downloads on Hugging Face in the last 30 days, across MLX, GGUF and Safetensors`);
    assert.equal(link.title, link['aria-label']);
  }
  return label.textContent;
}

(async () => {
  assert.equal(await render([...models, { id: 'UnimeType/Another-Model', downloads: 9000 }]), '2,576');
  assert.equal(await render(models.map(model => ({ ...model, downloads: 0 }))), '0');
  assert.equal(await render(models.slice(1)), fallback);
  for (const downloads of [null, undefined, -1, '200', 1.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(await render(models.map((model, i) => i === 1 ? { ...model, downloads } : model)), fallback);
  }
  assert.equal(await render(models, { ok: false }), fallback);
  assert.equal(await render(models, { offline: true }), fallback);
  assert.equal(await render({ error: 'Unavailable' }), fallback);
  assert.equal(await render(null), fallback);
  console.log('PASS: exact model totals, real zero, missing/invalid data, and request failures');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
