(function (root) {
  const stepCount = { 5: 3, 10: 4, 15: 5 };
  const durations = Object.keys(stepCount).map(Number);

  function recommend(catalog, goal, records, exclude = []) {
    const available = catalog.filter(item => item.goal === goal);
    const relevant = records.filter(record => record.goal === goal);
    const last = relevant.at(-1);
    const recent = item => relevant.findLastIndex(record => record.scenarioId === item.id);
    const ordered = [...available].sort((a, b) => recent(a) - recent(b));
    const alternatives = ordered.filter(item => !exclude.includes(item.id));
    const pool = alternatives.length ? alternatives : ordered;
    const unplayed = pool.filter(item => recent(item) === -1);
    const supported = last?.needsPractice && unplayed.find(item => item.focus === last.needsPractice);
    return { scenario: supported || unplayed[0] || pool[0], reason: supported ? 'support' : unplayed.length ? 'new' : 'rotate' };
  }

  function startSession(scenario, duration) {
    return {
      scenario, duration, steps: scenario.steps.slice(0, stepCount[duration]),
      index: 0, phase: 'answering', mistakes: [],
    };
  }

  function submit(session, answer) {
    if (session.phase !== 'answering') return session;
    const step = session.steps[session.index];
    const correct = answer === (step.type === 'build' ? step.answer : step.correct);
    return {
      ...session,
      phase: correct ? 'correct' : 'incorrect',
      mistakes: correct ? session.mistakes : [...session.mistakes, { index: session.index, type: step.type }],
    };
  }

  function retry(session) {
    return session.phase === 'incorrect' ? { ...session, phase: 'answering' } : session;
  }

  function advance(session) {
    if (session.phase !== 'correct') return session;
    const index = session.index + 1;
    return { ...session, index, phase: index === session.steps.length ? 'complete' : 'answering' };
  }

  function makeRecord(session, day) {
    if (session.phase !== 'complete') return null;
    return {
      day, goal: session.scenario.goal, scenarioId: session.scenario.id,
      duration: session.duration, total: session.steps.length,
      firstPass: session.steps.length - new Set(session.mistakes.map(({ index }) => index)).size,
      retryCount: session.mistakes.length, needsPractice: session.mistakes[0]?.type ?? null,
    };
  }

  function coverage(catalog, goal, records) {
    return practiceCoverage(catalog, goal, records).percent;
  }

  function practiceCoverage(catalog, goal, records) {
    const pool = catalog.filter(scenario => scenario.goal === goal);
    const practiced = new Set(records.filter(record => record.goal === goal).map(record => record.scenarioId));
    const completed = pool.filter(item => practiced.has(item.id)).length;
    const total = pool.length;
    return { completed, total, percent: total ? Math.round(100 * completed / total) : 0 };
  }

  function suggestDuration(record) {
    const index = durations.indexOf(record.duration);
    return durations[Math.max(0, Math.min(durations.length - 1, index + (record.retryCount ? -1 : 1)))];
  }

  function traditionalPath(catalog, records) {
    const completed = new Set(records.map(record => record.scenarioId));
    let unlocked = true;
    return ['meeting', 'boarding', 'coffee'].map(id => {
      const item = { scenario: catalog.find(scenario => scenario.id === id), completed: completed.has(id), unlocked };
      unlocked = unlocked && item.completed;
      return item;
    });
  }

  function localDay(date = new Date()) {
    const pad = number => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function practiceCalendar(records, today = new Date()) {
    const active = new Set(records.map(record => record.day));
    const dayAt = offset => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 12);
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = dayAt(index - 6);
      return { date, done: active.has(localDay(date)), today: index === 6 };
    });
    let offset = active.has(localDay(today)) ? 0 : -1;
    let streak = 0;
    while (active.has(localDay(dayAt(offset--)))) streak++;
    return { days, streak };
  }

  const rules = {
    stepCount, durations, recommend, startSession, submit, retry, advance, makeRecord,
    coverage, practiceCoverage, suggestDuration, traditionalPath, localDay, practiceCalendar,
  };
  if (typeof module === 'object' && module.exports) module.exports = rules;
  else root.lessonRules = rules;
})(globalThis);
