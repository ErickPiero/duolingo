(function (root) {
  const { durations, stepCount } = root.lessonRules;
  const goals = {
    work: { name: 'Trabajo', subtitle: 'Reuniones y correos', icon: 'briefcase' },
    travel: { name: 'Viajes', subtitle: 'Aeropuertos y hoteles', icon: 'plane' },
    daily: { name: 'Vida diaria', subtitle: 'Compras y conversaciones', icon: 'cup' },
  };
  const formats = {
    dialogue: { label: 'Simulación', icon: 'chat', practice: 'responder en contexto' },
    build: { label: 'Ordena las palabras', icon: 'grid', practice: 'ordenar palabras' },
    read: { label: 'Comprensión', icon: 'book', practice: 'entender indicaciones' },
  };
  const timeLabel = minutes => minutes === 15 ? '15+ min' : `${minutes} min`;
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
  const pill = (name, html) => `<span class="pill ${name}">${html}</span>`;
  const plural = (count, singular, pluralForm) => `${count} ${count === 1 ? singular : pluralForm}`;

  function choiceButton(action, value, label, selected, extraClass = '') {
    return `<button class="${extraClass}" data-action="${action}" data-value="${value}" aria-pressed="${selected}">${label}</button>`;
  }

  function streakCard({ days, streak }) {
    const weekdays = 'DLMXJVS';
    const fullDay = new Intl.DateTimeFormat('es', { weekday: 'long', month: 'long', day: 'numeric' });
    return `<section class="card metric-card">
      <div class="metric-header"><span class="icon-block flame">${icon('flame')}</span><div><h2>Racha flexible</h2><p>${plural(streak, 'día seguido', 'días seguidos')}</p></div></div>
      <div class="week" aria-label="Últimos siete días">${days.map(({ date, today, done }) =>
        `<span class="day${done ? ' done' : ''}${today ? ' today' : ''}" title="${fullDay.format(date)}">
          <span aria-hidden="true">${weekdays[date.getDay()]}</span>
          <span class="sr-only">${fullDay.format(date)}: ${done ? 'con práctica' : 'sin práctica'}</span>
          <span class="day-mark" aria-hidden="true">${done ? icon('check') : '·'}</span>
        </span>`).join('')}</div>
      <p class="metric-note">${days.at(-1).done ? 'Tu práctica de hoy ya cuenta.' : 'Una sesión de 5 minutos ya cuenta para tu racha.'}</p>
    </section>`;
  }

  function recommendationCard(suggestion, duration, title, startLabel = 'Empezar lección') {
    const { scenario, reason } = suggestion;
    const name = goals[scenario.goal].name;
    const why = reason === 'support'
      ? `Practica ${formats[scenario.focus].practice} en una situación diferente.`
      : reason === 'rotate'
        ? 'Retoma una situación que no has practicado recientemente.'
        : `Explora una situación de ${name.toLowerCase()} que aún no practicaste.`;
    return `<section class="card recommendation" id="recommendation" aria-labelledby="recommend-title">
      <div class="recommend-content">
        <span class="icon-block scene">${icon(scenario.icon)}</span>
        <div class="recommend-copy">
          <p class="eyebrow green">${icon('spark')}${title}</p>
          <h2 id="recommend-title">${scenario.title}</h2>
          <p>${scenario.description}</p>
          <div class="pills">
            ${pill('muted', icon('clock') + timeLabel(duration))}
            ${pill('muted', plural(stepCount[duration], 'paso', 'pasos'))}
            ${pill('muted', scenario.setting)}
          </div>
        </div>
      </div>
      <div class="recommend-footer">
        <p>${why}</p>
        <div class="button-row">
          <button class="button quiet" data-action="alternate">Ver otra</button>
          <button class="button primary" data-action="start">${startLabel} ${icon('arrow')}</button>
        </div>
      </div>
    </section>`;
  }

  function lessonChoices(step, selection, disabled) {
    if (step.type === 'build') {
      const ordered = selection.map((index, position) =>
        `<button class="word placed" data-action="remove-word" data-value="${position}" aria-label="Quitar ${step.words[index]}" ${disabled} lang="en">${step.words[index]}</button>`).join('');
      return `
        <div class="word-answer" aria-label="Tu frase">${ordered || '<span>Coloca las palabras aquí.</span>'}</div>
        <div class="word-bank" aria-label="Palabras disponibles">${step.words.map((word, index) =>
          `<button class="word" data-action="add-word" data-value="${index}" ${disabled || (selection.includes(index) ? 'disabled' : '')} lang="en">${word}</button>`).join('')}</div>`;
    }
    return `<div class="options" role="group" aria-label="Respuestas posibles">${step.options.map((option, index) =>
      `<button class="option" data-action="option" data-value="${index}" aria-pressed="${index === selection}" ${disabled}>
        <span class="option-key" aria-hidden="true">${String.fromCharCode(65 + index)}</span><span lang="${step.type === 'dialogue' ? 'en' : 'es'}">${option}</span>
      </button>`).join('')}</div>`;
  }

  function renderLesson({ session, selection, mode }) {
    const step = session.steps[session.index];
    const format = formats[step.type];
    const success = session.phase === 'correct';
    const answering = session.phase === 'answering';
    const ready = step.type === 'build' ? selection.length === step.words.length : selection !== null;
    return `<div class="subpage lesson">
      ${mode === 'traditional' ? backButton('route', 'Volver a la ruta') : backButton('return-config', 'Volver a la sesión rápida')}
      <section class="lesson-head">
        <div>
          <p class="eyebrow green">${icon(session.scenario.icon)} ${session.scenario.setting}</p>
          <h1 id="page-title" tabindex="-1">${session.scenario.title}</h1>
        </div>
        ${pill('muted', icon('clock') + timeLabel(session.duration))}
      </section>
      <div class="step-progress">
        <span>Paso ${session.index + 1} de ${session.steps.length}</span>
        <progress value="${session.index + (success ? 1 : 0)}" max="${session.steps.length}" aria-label="Pasos completados"></progress>
      </div>
      <section class="card lesson-card" aria-labelledby="step-title">
        <div class="lesson-body">
          ${pill('format', icon(format.icon) + format.label)}
          <h2 id="step-title" tabindex="-1">${step.prompt}</h2>
          <div class="cue"><span>${step.speaker || 'Frase en español'}</span><p lang="${step.type === 'build' ? 'es' : 'en'}">${step.cue}</p></div>
          ${lessonChoices(step, selection, answering ? '' : 'disabled')}
        </div>
        ${success ? `<div class="feedback success">
          <div id="feedback" tabindex="-1"><h3>${icon('check')} ¡Correcto!</h3><p>${step.hint}</p></div>
          <button class="button primary" data-action="advance">${session.index + 1 === session.steps.length ? 'Ver resultados' : 'Continuar'} ${icon('arrow')}</button>
        </div>` : `<div class="feedback clean"><p>Practica a tu ritmo. Aquí no hay vidas que perder.</p><button class="button primary" data-action="check" ${answering && ready ? '' : 'disabled'}>Comprobar ${icon('check')}</button></div>`}
      </section>
    </div>`;
  }

  const backButton = (action, label) =>
    `<button class="button quiet back" data-action="${action}">${icon('back')} ${label}</button>`;

  function settingsLabel({ goal, duration }) {
    return `${goals[goal].name} · ${timeLabel(duration)}`;
  }

  function defaultNotice({ settings, defaultsUsed }) {
    if (defaultsUsed.length === 2) return `Usamos la configuración predeterminada: ${settingsLabel(settings)}.`;
    if (defaultsUsed.includes('goal')) return `Usamos tu objetivo predeterminado: ${goals[settings.goal].name}.`;
    if (defaultsUsed.includes('duration')) return `Usamos tu duración predeterminada: ${timeLabel(settings.duration)}.`;
    return '';
  }

  function progressCard(goal, { completed, total, percent }) {
    const name = goals[goal].name;
    const count = `${completed} de ${total} situaciones completadas`;
    return `<section class="card metric-card" aria-label="Progreso del objetivo">
      <div class="metric-header">
        <div class="coverage-ring" style="--coverage: ${percent}%" role="progressbar" aria-label="Cobertura de práctica en ${name}"
          aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}" aria-valuetext="${count} (${percent}%)">
          <strong aria-hidden="true">${percent}%</strong>
        </div>
        <div><h2>Cobertura de práctica</h2><p>${name} · ${count}</p></div>
      </div>
      <p class="metric-note">Mide las situaciones practicadas, no tu nivel de inglés ni puntos de experiencia.</p>
    </section>`;
  }

  function renderHome({ heroArt, settings }) {
    return `<section class="hero" aria-labelledby="page-title">
      <div class="hero-copy">
        <p class="eyebrow">${icon('spark')} PRÁCTICA DE INGLÉS</p>
        <h1 id="page-title" tabindex="-1">Inglés para tu <em>vida real.</em></h1>
        <p>Practica con situaciones que podrías vivir hoy, a tu ritmo.</p>
      </div>
      ${heroArt}
    </section>
    <section class="card quick-banner" aria-labelledby="quick-title">
      <span class="icon-block scene">${icon('spark')}</span>
      <div><p class="eyebrow green">PRÁCTICA ADAPTATIVA</p><h2 id="quick-title">Tu sesión de hoy</h2>
        <p>Dedica unos minutos a tu objetivo. Sugerencia inicial: ${settingsLabel(settings)}.</p></div>
      <button class="button primary" data-action="config">Sesión rápida ${icon('arrow')}</button>
    </section>
    <div class="home-paths">
      <section class="card path-card"><span class="icon-block target">${icon('route')}</span>
        <div><h2>Ruta tradicional</h2><p>Practica tres situaciones en un orden fijo.</p></div>
        <button class="button quiet" data-action="route">Ver ruta ${icon('arrow')}</button>
      </section>
      <section class="card path-card"><span class="icon-block target">${icon('flame')}</span>
        <div><h2>Perfil</h2><p>Consulta tu progreso y tu racha en este dispositivo.</p></div>
        <button class="button quiet" data-action="profile">Ver perfil ${icon('arrow')}</button>
      </section>
    </div>`;
  }

  function renderConfig({ settings, savedSettings, draft, suggestion }) {
    return `<div class="subpage">
      ${backButton('home', 'Volver al inicio')}
      <section class="page-head">
        <p class="eyebrow green">${icon('spark')} PRÁCTICA ADAPTATIVA</p>
        <h1 id="page-title" tabindex="-1">Sesión rápida</h1>
        <p>Elige lo que quieras cambiar o empieza con las opciones predeterminadas: <strong>${settingsLabel(savedSettings)}</strong>.</p>
      </section>
      <section class="settings" aria-label="Preferencias de práctica">
        <fieldset>
          <legend>¿Para qué quieres practicar? <small>(opcional)</small></legend>
          <div class="goal-list">${Object.entries(goals).map(([id, goal]) =>
            choiceButton('goal', id, `<span class="choice-mark">${icon('check')}</span><span class="icon-block ${id}">${icon(goal.icon)}</span><strong>${goal.name}</strong><small>${goal.subtitle}</small>`, draft.goal === id, 'goal')
          ).join('')}</div>
        </fieldset>
        <fieldset class="time-field">
          <legend>¿Cuánto tiempo tienes hoy? <small>(opcional)</small></legend>
          <div class="duration-list">${durations.map(minutes =>
            choiceButton('duration', minutes, icon('clock') + timeLabel(minutes), draft.duration === minutes, 'duration')
          ).join('')}</div>
        </fieldset>
      </section>
      ${recommendationCard(suggestion, settings.duration, 'RECOMENDADO PARA TI')}
    </div>`;
  }

  function renderRoute({ path }) {
    return `<div class="subpage">
      ${backButton('home', 'Volver al inicio')}
      <section class="page-head">
        <p class="eyebrow green">${icon('route')} PRÁCTICA GUIADA</p>
        <h1 id="page-title" tabindex="-1">Ruta tradicional</h1>
        <p>Completa tres situaciones de 5 minutos en orden. Si ya practicaste alguna en una sesión rápida, también cuenta en esta ruta.</p>
      </section>
      <ol class="route-list">${path.map(({ scenario, unlocked, completed }, index) => `
        <li class="card path-card">
          <span class="icon-block target" aria-hidden="true">${completed ? icon('check') : index + 1}</span>
          <div><p class="eyebrow green">${goals[scenario.goal].name}</p><h2>${scenario.title}</h2>
            <p>${completed ? 'Completada' : unlocked ? 'Disponible ahora' : 'Completa las anteriores para abrirla'}</p></div>
          ${unlocked ? `<button class="button ${completed ? 'quiet' : 'primary'}" data-action="start-fixed" data-value="${scenario.id}"
            aria-label="${completed ? 'Repetir' : 'Empezar'}: ${scenario.title}">${completed ? 'Repetir' : 'Empezar'} ${icon('arrow')}</button>` : ''}
        </li>`).join('')}</ol>
    </div>`;
  }

  function renderProfile({ settings, coverage, calendar }) {
    return `<div class="subpage">
      ${backButton('home', 'Volver al inicio')}
      <section class="page-head">
        <p class="eyebrow green">${icon('target')} TU PRÁCTICA</p>
        <h1 id="page-title" tabindex="-1">Perfil</h1>
        <p>No necesitas una cuenta. Tu progreso se guarda en este navegador si el almacenamiento está disponible.</p>
      </section>
      <div class="result-grid">
        <div>${Object.entries(coverage).map(([goal, summary]) => progressCard(goal, summary)).join('')}</div>
        <div>${streakCard(calendar)}
          <section class="card metric-card"><h2>Tu sesión rápida predeterminada</h2><p class="metric-note">${settingsLabel(settings)}</p></section>
        </div>
      </div>
    </div>`;
  }

  function nextFixedCard(next) {
    return `<section class="card path-card next-fixed">
      <span class="icon-block target">${icon('route')}</span><div>
        <p class="eyebrow green">TU PRÓXIMA SESIÓN</p>
        <h2>${next ? next.title : 'Ruta completada'}</h2>
        <p>${next ? 'Sigue la ruta con otro paso de 5 minutos.' : 'Puedes volver a las situaciones para repasar.'}</p>
      </div>
      ${next ? `<button class="button primary" data-action="start-fixed" data-value="${next.id}">Empezar siguiente ${icon('arrow')}</button>`
        : '<button class="button quiet" data-action="route">Ver ruta</button>'}
    </section>`;
  }

  function nextAdaptiveCard(suggestion, duration, retryCount) {
    const pace = retryCount
      ? `Te sugerimos ${timeLabel(duration)} para practicar sin prisa después de los reintentos.`
      : `Resolviste todo al primer intento. Tu próxima práctica sugerida es de ${timeLabel(duration)}.`;
    return `<p class="next-pace">${icon('spark')}${pace}</p>
      ${recommendationCard(suggestion, duration, 'TU PRÓXIMA SESIÓN', 'Empezar siguiente')}`;
  }

  function renderResult({ session, record, coverage, suggestion, duration, mode, next }) {
    const { scenario } = session;
    return `<div class="subpage results">
      ${mode === 'traditional' ? backButton('route', 'Volver a la ruta') : backButton('home', 'Volver al inicio')}
      <section class="result-hero">
        <span class="result-icon">${icon('check')}</span>
        <div><p class="eyebrow green">PRÁCTICA COMPLETADA</p><h1 id="page-title" tabindex="-1">¡Una situación más!</h1><p>${scenario.title}</p></div>
      </section>
      <div class="result-grid">
        <section class="card phrase-card">
          <div class="phrase-header"><span class="icon-block target">${icon('book')}</span><div><h2>3 frases que puedes usar</h2><p>Llévalas a tu próxima conversación.</p></div></div>
          <ol>${scenario.phrases.map(([phrase, translation]) =>
            `<li><strong lang="en">${phrase}</strong><span>${translation}</span></li>`).join('')}</ol>
        </section>
        <div class="result-metrics">
          ${progressCard(record.goal, coverage)}
          <section class="card metric-card result-stats"><h2>Esta sesión</h2>
            <p><strong>${record.firstPass}/${record.total}</strong> al primer intento</p>
            <p><strong>${record.retryCount}</strong> ${record.retryCount === 1 ? 'reintento' : 'reintentos'}</p>
            <p class="streak-success">${icon('flame')} Tu práctica de hoy cuenta para tu racha.</p>
          </section>
        </div>
      </div>
      ${mode === 'traditional' ? nextFixedCard(next) : nextAdaptiveCard(suggestion, duration, record.retryCount)}
    </div>`;
  }

  root.lessonViews = {
    home: renderHome, config: renderConfig, route: renderRoute, profile: renderProfile,
    lesson: renderLesson, result: renderResult, defaultNotice,
  };
})(globalThis);
