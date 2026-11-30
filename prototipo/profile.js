(function (root) {
  const isNode = typeof module === 'object' && module.exports;
  const { durations } = isNode ? require('./lesson.js') : root.lessonRules;
  const storageKey = 'real-life-english-demo.v1';
  const defaults = { goal: 'work', duration: 5 };

  function createProfileStore(getStorage, catalog) {
    const scenarioGoals = new Map(catalog.map(({ id, goal }) => [id, goal]));
    const goals = new Set(scenarioGoals.values());

    function load() {
      try {
        const raw = JSON.parse(getStorage().getItem(storageKey));
        const goal = goals.has(raw?.goal) ? raw.goal : defaults.goal;
        const duration = durations.includes(raw?.duration) ? raw.duration : defaults.duration;
        const records = Array.isArray(raw?.records) ? raw.records.filter(record =>
          scenarioGoals.has(record?.scenarioId) && scenarioGoals.get(record.scenarioId) === record.goal &&
          typeof record.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.day)
        ) : [];
        return { goal, duration, records };
      } catch {
        return { ...defaults, records: [] };
      }
    }

    function save(profile) {
      try {
        getStorage().setItem(storageKey, JSON.stringify(profile));
      } catch {
        // The controller retains the profile for the current tab.
      }
    }

    return { load, save };
  }

  function resolveDraft(profile, draft) {
    const defaultsUsed = Object.keys(defaults).filter(key => draft[key] == null);
    const settings = { goal: draft.goal ?? profile.goal, duration: draft.duration ?? profile.duration };
    return { settings, defaultsUsed };
  }

  const profile = { createProfileStore, resolveDraft };
  if (isNode) module.exports = profile;
  else root.lessonProfile = profile;
})(globalThis);
