const assert = require('node:assert/strict');
const test = require('node:test');
const catalog = require('./content.js');
const {
  recommend, startSession, submit, retry, advance, makeRecord,
  coverage, suggestDuration, practiceCalendar, traditionalPath,
} = require('./lesson.js');

function answer(session) {
  const step = session.steps[session.index];
  return step.type === 'build' ? step.answer : step.correct;
}

function complete(session) {
  while (session.phase !== 'complete') {
    session = advance(submit(session, answer(session)));
  }
  return session;
}

test('the starter case is a meeting email, with genuinely different exercise formats', () => {
  const scenario = recommend(catalog, 'work', []).scenario;
  assert.equal(scenario.id, 'meeting');
  assert.deepEqual(startSession(scenario, 5).steps.map(({ type }) => type), ['dialogue', 'build', 'read']);
  assert.equal(startSession(scenario, 10).steps.length, 4);
  assert.equal(startSession(scenario, 15).steps.length, 5);
  assert.equal(scenario.phrases.length, 3);
});

test('each goal offers three different scenarios before recycling one', () => {
  for (const goal of ['work', 'travel', 'daily']) {
    const records = [];
    const openingFormats = new Set();
    for (let i = 0; i < 3; i++) {
      const { scenario } = recommend(catalog, goal, records);
      assert.equal(scenario.goal, goal);
      assert.ok(!records.some(({ scenarioId }) => scenarioId === scenario.id));
      const session = startSession(scenario, 5);
      openingFormats.add(session.steps[0].type);
      records.push(makeRecord(complete(session), '2026-11-29'));
    }
    assert.equal(openingFormats.size, 3);
    assert.equal(coverage(catalog, 'work', records), goal === 'work' ? 100 : 0);
    assert.notEqual(recommend(catalog, goal, records).scenario.id, records.at(-1).scenarioId);
  }
});

test('a mistake requires a retry, preserves completion credit, and informs the next recommendation', () => {
  const scenario = recommend(catalog, 'work', []).scenario;
  const initial = startSession(scenario, 5);
  const incorrect = submit(initial, (answer(initial) + 1) % initial.steps[0].options.length);
  assert.equal(incorrect.phase, 'incorrect');
  assert.equal(incorrect.index, 0);
  assert.equal(advance(incorrect), incorrect);
  assert.equal(makeRecord(incorrect, '2026-11-29'), null);

  const record = makeRecord(complete(retry(incorrect)), '2026-11-29');
  assert.equal(record.retryCount, 1);
  assert.equal(record.firstPass, 2);
  assert.equal(record.needsPractice, 'dialogue');
  assert.equal(coverage(catalog, 'work', [record, record]), 33);
  const next = recommend(catalog, 'work', [record]);
  assert.notEqual(next.scenario.id, scenario.id);
  assert.equal(next.reason, 'support');
  assert.equal(next.scenario.focus, 'dialogue');
  assert.equal(suggestDuration(record), 5);
  assert.equal(suggestDuration({ ...record, duration: 15 }), 10);
  assert.equal(suggestDuration({ ...record, retryCount: 0 }), 10);
});

test('a five-minute completion counts for the day and same-day repeats do not add days', () => {
  const record = makeRecord(complete(startSession(catalog[0], 5)), '2026-11-29');
  const yesterday = { ...record, day: '2026-11-28' };
  const calendar = practiceCalendar([yesterday, record, record], new Date(2026, 10, 29, 12));
  assert.equal(calendar.streak, 2);
  assert.equal(calendar.days.filter(({ done }) => done).length, 2);
});

test('the alternative remains useful when only one unseen scenario is available', () => {
  const records = catalog.filter(item => item.goal === 'work' && item.id !== 'helpdesk')
    .map(item => makeRecord(complete(startSession(item, 5)), '2026-11-29'));
  const primary = recommend(catalog, 'work', records);
  assert.equal(primary.scenario.id, 'helpdesk');
  assert.notEqual(recommend(catalog, 'work', records, ['helpdesk']).scenario.id, 'helpdesk');
});

test('every scenario can be finished using the values presented in its longest lesson', () => {
  for (const scenario of catalog) {
    for (const step of scenario.steps) {
      if (step.type === 'build') {
        const tokens = [...step.words].sort();
        assert.deepEqual(tokens, step.answer.split(' ').sort(), scenario.id + ': ' + step.answer);
      } else {
        assert.equal(typeof step.options[step.correct], 'string', scenario.id);
      }
    }
    const record = makeRecord(complete(startSession(scenario, 15)), '2026-11-29');
    assert.equal(record.firstPass, 5, scenario.id);
  }
});

test('the traditional path has a fixed order and unlocks from shared practice records', () => {
  const list = records => traditionalPath(catalog, records)
    .map(({ scenario, unlocked }) => [scenario.id, unlocked]);
  const meeting = { scenarioId: 'meeting' };
  const boarding = { scenarioId: 'boarding' };
  assert.deepEqual(list([boarding]), [['meeting', true], ['boarding', false], ['coffee', false]]);
  assert.deepEqual(list([meeting]), [['meeting', true], ['boarding', true], ['coffee', false]]);
  assert.deepEqual(list([meeting, boarding]), [['meeting', true], ['boarding', true], ['coffee', true]]);
});
