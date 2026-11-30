const assert = require('node:assert/strict');
const test = require('node:test');
const catalog = require('./content.js');
const { createProfileStore, resolveDraft } = require('./profile.js');

const key = 'real-life-english-demo.v1';
const record = {
  day: '2026-11-29', goal: 'work', scenarioId: 'meeting', duration: 5,
  total: 3, firstPass: 2, retryCount: 1, needsPractice: 'dialogue',
};

function memoryStorage(initial = {}) {
  const items = new Map(Object.entries(initial));
  return {
    getItem: name => items.get(name) ?? null,
    setItem: (name, value) => items.set(name, value),
  };
}

test('a fresh profile resolves both omitted choices to Work and five minutes', () => {
  const store = createProfileStore(() => memoryStorage(), catalog);
  assert.deepEqual(resolveDraft(store.load(), {}), {
    settings: { goal: 'work', duration: 5 },
    defaultsUsed: ['goal', 'duration'],
  });
});

test('a partial draft falls back to the saved setting without writing either field', () => {
  const legacy = { goal: 'travel', duration: 15, records: [record] };
  const storage = memoryStorage({ [key]: JSON.stringify(legacy) });
  const store = createProfileStore(() => storage, catalog);
  const profile = store.load();

  const selection = resolveDraft(profile, { goal: 'daily' });
  assert.deepEqual(selection, {
    settings: { goal: 'daily', duration: 15 }, defaultsUsed: ['duration'],
  });
  assert.deepEqual(resolveDraft(profile, { duration: 10 }), {
    settings: { goal: 'travel', duration: 10 }, defaultsUsed: ['goal'],
  });
  assert.deepEqual(profile, legacy);
  assert.deepEqual(store.load(), legacy);

  store.save({ ...profile, ...selection.settings });
  assert.deepEqual(store.load(), { ...legacy, goal: 'daily' });
});

test('both explicit choices suppress the fallback notice even if they match defaults', () => {
  const profile = { goal: 'work', duration: 5, records: [] };
  assert.deepEqual(resolveDraft(profile, { goal: 'work', duration: 5 }), {
    settings: { goal: 'work', duration: 5 }, defaultsUsed: [],
  });
});

test('legacy progress survives a save and reload; incompatible entries are ignored', () => {
  const storage = memoryStorage({
    [key]: JSON.stringify({ goal: 'toString', duration: '10', records: [
      record, null, { ...record, day: 'invalid' }, { ...record, goal: 'daily' },
    ] }),
  });
  const open = () => createProfileStore(() => storage, catalog);
  const loaded = open().load();
  assert.deepEqual(loaded, { goal: 'work', duration: 5, records: [record] });

  const updated = { ...loaded, records: [record, { ...record, day: '2026-11-30' }] };
  open().save(updated);
  assert.deepEqual(open().load(), updated);
});

test('invalid JSON or unavailable Web Storage leaves the open tab usable', () => {
  const fallback = { goal: 'work', duration: 5, records: [] };
  assert.deepEqual(createProfileStore(() => memoryStorage({ [key]: '{' }), catalog).load(), fallback);

  const denied = () => { throw new Error('Storage unavailable'); };
  const store = createProfileStore(denied, catalog);
  assert.deepEqual(store.load(), fallback);
  assert.doesNotThrow(() => store.save(fallback));
});
