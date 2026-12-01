(function () {
  const screen = document.querySelector('#screen');
  const notice = document.querySelector('#lesson-status');
  const retryDialog = document.querySelector('#retry-dialog');
  const retryHint = document.querySelector('#retry-hint');
  const heroArt = document.querySelector('#hero-art').innerHTML;
  const navItems = document.querySelectorAll('.nav-item');
  const { lessonCatalog: catalog, lessonRules: rules, lessonProfile, lessonViews: views } = globalThis;
  const store = lessonProfile.createProfileStore(() => window.localStorage, catalog);
  const goals = [...new Set(catalog.map(scenario => scenario.goal))];

  let profile = store.load();
  let view = 'home';
  let draft = {};
  let alternative;
  let session;
  let mode;
  let record;
  let selection;

  const getPath = () => rules.traditionalPath(catalog, profile.records);
  const getCoverage = goal => rules.practiceCoverage(catalog, goal, profile.records);
  const recommend = goal => alternative ?? rules.recommend(catalog, goal, profile.records);

  function adaptivePlan() {
    const resolved = lessonProfile.resolveDraft(profile, draft);
    return { ...resolved, suggestion: recommend(resolved.settings.goal) };
  }

  function resultModel() {
    const summary = { session, record, mode, coverage: getCoverage(record.goal) };
    if (mode === 'traditional') {
      return { ...summary, next: getPath().find(item => !item.completed)?.scenario };
    }
    return {
      ...summary, duration: rules.suggestDuration(record), suggestion: recommend(record.goal),
    };
  }

  function modelFor(page) {
    switch (page) {
      case 'home':
        return { heroArt, settings: profile };
      case 'config':
        return { ...adaptivePlan(), savedSettings: profile, draft };
      case 'route':
        return { path: getPath() };
      case 'profile':
        return {
          settings: profile, calendar: rules.practiceCalendar(profile.records),
          coverage: Object.fromEntries(goals.map(goal => [goal, getCoverage(goal)])),
        };
      case 'lesson':
        return { session, selection, mode };
      case 'result':
        return resultModel();
    }
  }

  function show(page, focus = '#page-title') {
    view = page;
    screen.innerHTML = views[page](modelFor(page));
    for (const item of navItems) {
      const active = item.dataset.action === page;
      item.classList.toggle('active', active);
      if (active) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    }
    if (focus) screen.querySelector(focus)?.focus();
  }

  function navigate(page) {
    draft = {};
    alternative = undefined;
    notice.textContent = '';
    show(page);
  }

  function updateProfile(fields) {
    profile = { ...profile, ...fields };
    store.save(profile);
  }

  function resetSelection() {
    selection = session.steps[session.index].type === 'build' ? [] : null;
  }

  function startLesson(scenario, duration, lessonMode, message = '') {
    session = rules.startSession(scenario, duration);
    mode = lessonMode;
    alternative = undefined;
    resetSelection();
    show('lesson');
    notice.textContent = message;
  }

  function startAdaptive() {
    const plan = view === 'config' ? adaptivePlan() : resultModel();
    const { scenario } = plan.suggestion;
    const settings = plan.settings ?? { goal: scenario.goal, duration: plan.duration };
    updateProfile(settings);
    startLesson(scenario, settings.duration, 'adaptive', view === 'config' ? views.defaultNotice(plan) : '');
  }

  function updateDraft(action, value) {
    const choice = action === 'duration' ? Number(value) : value;
    draft[action] = draft[action] === choice ? undefined : choice;
    if (action === 'goal') alternative = undefined;
    show('config', `[data-action="${action}"][data-value="${value}"]`);
  }

  function showAlternative() {
    const { suggestion } = view === 'config' ? adaptivePlan() : resultModel();
    alternative = rules.recommend(catalog, suggestion.scenario.goal, profile.records, [suggestion.scenario.id]);
    show(view, '[data-action="alternate"]');
  }

  function submitAnswer() {
    const step = session.steps[session.index];
    const answer = step.type === 'build' ? selection.map(index => step.words[index]).join(' ') : selection;
    notice.textContent = '';
    session = rules.submit(session, answer);
    if (session.phase === 'incorrect') {
      show('lesson', null);
      retryHint.textContent = step.hint;
      retryDialog.showModal();
    } else {
      show('lesson', '#feedback');
    }
  }

  function advanceLesson() {
    session = rules.advance(session);
    if (session.phase === 'complete') {
      record = rules.makeRecord(session, rules.localDay());
      updateProfile({ records: [...profile.records, record] });
      show('result');
    } else {
      resetSelection();
      show('lesson', '#step-title');
    }
  }

  function handleAnswer(action, index) {
    if (session.phase === 'correct' && action === 'advance') {
      advanceLesson();
      return;
    }
    if (session.phase !== 'answering') return;
    switch (action) {
      case 'option':
        selection = index;
        show('lesson', `[data-action="option"][data-value="${index}"]`);
        break;
      case 'add-word': {
        selection = [...selection, index];
        const ready = selection.length === session.steps[session.index].words.length;
        show('lesson', ready ? '[data-action="check"]' : '[data-action="add-word"]:not(:disabled)');
        break;
      }
      case 'remove-word': {
        const wordIndex = selection[index];
        selection = selection.filter((_, position) => position !== index);
        show('lesson', `[data-action="add-word"][data-value="${wordIndex}"]`);
        break;
      }
      case 'check':
        submitAnswer();
        break;
    }
  }

  retryDialog.addEventListener('close', () => {
    if (view !== 'lesson' || session.phase !== 'incorrect') return;
    session = rules.retry(session);
    resetSelection();
    show('lesson', '#step-title');
  });

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    const { action, value } = button.dataset;
    const adaptive = view === 'config' || (view === 'result' && mode === 'adaptive');

    switch (action) {
      case 'home':
      case 'config':
      case 'route':
      case 'profile':
        navigate(action);
        break;
      case 'return-config':
        navigate('config');
        break;
      case 'goal':
      case 'duration':
        if (view === 'config') updateDraft(action, value);
        break;
      case 'alternate':
        if (adaptive) showAlternative();
        break;
      case 'start':
        if (adaptive) startAdaptive();
        break;
      case 'start-fixed': {
        const item = getPath().find(({ scenario, unlocked }) => scenario.id === value && unlocked);
        if (item) startLesson(item.scenario, 5, 'traditional');
        break;
      }
      default:
        if (view === 'lesson') handleAnswer(action, Number(value));
    }
  });

  show('home', null);
})();
