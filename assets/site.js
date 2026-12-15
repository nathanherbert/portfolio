// Textes des interactions
const TERMINAL_REPLIES = {
  "help": "commandes disponibles :\n  whoami                          qui je suis\n  cat /etc/formation              ma formation\n  systemctl status objectif       mon objectif\n  uptime                          ma progression\n  projets                         liste des projets\n  skills                          compétences principales\n  badges                          badges obtenus\n  alternance                      mes disponibilités\n  contact                         comment me joindre\n  clear                           nettoyer le terminal\n\n↑ / ↓ : historique des commandes",
  "whoami": "nathan — étudiant en BTS SIO SISR.\nobjectif : administration systèmes et réseaux, avec un intérêt pour la cybersécurité.",
  "cat /etc/formation": "BTS SIO option SISR — Lycée René Descartes, Champs-sur-Marne",
  "systemctl status objectif": "● active — systèmes, réseaux et cybersécurité",
  "uptime": "apprentissage continu depuis la première ligne de bash",
  "skills": "linux · ssh · réseaux (osi, tcp/ip) · virtualisation · wireshark\nhtml/css · javascript · python (bases) · git",
  "badges": "building effective human-agent teams — claude academy, déc. 2026\nclaude 101 — claude academy, déc. 2026\nlinux unhatched — cisco networking academy, oct. 2026\ndétails et vérification sur la page Compétences",
  "alternance": "alternance dès janvier 2027 via le CFA ITIS\nen entreprise le lundi, le mardi et un mercredi sur deux\nzone : paris / val-de-marne / champs-sur-marne / est parisien",
  "contact": "nathan.herbert.pro@gmail.com\nprofils et CV sur la page Contact",
  "sudo": "nathan n’est pas dans le fichier sudoers. Cet incident sera signalé.",
  "rm": "tentative détectée. loggée. jugée.",
  "rm -rf /": "tentative détectée. loggée. jugée."
};
const TERMINAL_PROJECTS = [
  "01/ Agents IA sur VPS",
  "02/ ia locale pour la cyber",
  "03/ thinkpad sous linux",
  "04/ ubuntu + hyprland",
  "05/ lab root-me / ctf",
  "06/ ce portfolio"
];
const TERMINAL_UNKNOWN = ": commande introuvable — saisir « help »";
// Navigation et horloge
function initializeHeader(header) {
  const clock = header.querySelector('[data-clock]');
  const format = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'medium', timeZone: 'Europe/Paris' });
  let clockTimer;
  function updateClock() {
    const time = format.format(new Date());
    clock.textContent = time;
    clock.dateTime = time;
  }
  function syncClock() {
    clearInterval(clockTimer);
    if (document.hidden) return;
    updateClock();
    clockTimer = setInterval(updateClock, 1000);
  }
  syncClock();
  document.addEventListener('visibilitychange', syncClock);

  const button = header.querySelector('[aria-controls="mobile-navigation"]');
  const navigation = header.querySelector('.header-navigation').cloneNode(true);
  navigation.id = 'mobile-navigation';
  navigation.className = 'mobile-navigation desktop-hidden';
  const desktop = matchMedia('(min-width: 1024px)');

  function setOpen(open) {
    if (open) header.append(navigation);
    else navigation.remove();
    button.textContent = open ? button.dataset.labelOpen : button.dataset.labelClosed;
    button.setAttribute('aria-expanded', String(open));
  }

  button.addEventListener('click', () => setOpen(!navigation.isConnected));
  navigation.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', event => {
    if (navigation.isConnected && !header.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.isConnected) {
      setOpen(false);
      button.focus();
    }
  });
  desktop.addEventListener('change', () => {
    if (desktop.matches) setOpen(false);
  });
  header.dataset.menuReady = '';
  button.hidden = false;
}

// Loupe de l’accueil
function initializeSpotlight(lens) {
  const section = lens.parentElement;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(pointer: fine)');
  let frameId = 0;
  let lastTime = 0;
  let elapsed = 0;
  let visible = false;
  let inside = false;
  let cursorX = 0;
  let cursorY = 0;
  let x = section.clientWidth * 0.6;
  let y = section.clientHeight * 0.4;
  let targetX = x;
  let targetY = y;
  let radius = 0;
  let targetRadius = 0;

  const maxRadius = () => Math.min(160, section.clientWidth * 0.3);
  const drifts = () => !pointer.matches && !motion.matches;

  function paint() {
    lens.style.clipPath = `circle(${radius}px at ${x}px ${y}px)`;
  }

  function stop() {
    cancelAnimationFrame(frameId);
    frameId = 0;
    lastTime = 0;
  }

  function snapToTarget() {
    x = targetX;
    y = targetY;
    radius = targetRadius;
  }

  function frame(time) {
    frameId = 0;
    const delta = lastTime ? Math.min(time - lastTime, 64) : 1000 / 60;
    lastTime = time;

    if (drifts()) {
      elapsed += delta / 1000;
      const centerX = section.clientWidth / 2;
      const centerY = section.clientHeight / 2;
      targetX = centerX + Math.cos(elapsed * 0.24) * centerX * 0.45;
      targetY = centerY + Math.sin(elapsed * 0.31) * centerY * 0.3;
      targetRadius = maxRadius();
    }

    const ease = 1 - Math.pow(0.88, delta / (1000 / 60));
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    radius += (targetRadius - radius) * ease;
    const settled = Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(targetRadius - radius) < 0.1;
    if (settled) snapToTarget();
    paint();

    if (visible && !document.hidden && (drifts() || !settled)) {
      frameId = requestAnimationFrame(frame);
    } else {
      lastTime = 0;
    }
  }

  function update() {
    if (!visible || document.hidden) {
      stop();
    } else if (motion.matches) {
      stop();
      snapToTarget();
      paint();
    } else if (!frameId) {
      frameId = requestAnimationFrame(frame);
    }
  }

  function move(event) {
    if (!pointer.matches || event.pointerType === 'touch') return;
    const bounds = section.getBoundingClientRect();
    cursorX = event.clientX;
    cursorY = event.clientY;
    targetX = cursorX - bounds.left;
    targetY = cursorY - bounds.top;
    targetRadius = maxRadius();
    if (!inside) {
      x = targetX;
      y = targetY;
    }
    inside = true;
    update();
  }

  function leave() {
    inside = false;
    targetRadius = 0;
    update();
  }

  function scroll() {
    if (!inside || !pointer.matches) return;
    const bounds = section.getBoundingClientRect();
    targetX = cursorX - bounds.left;
    targetY = cursorY - bounds.top;
    if (targetY < 0 || targetY > bounds.height) leave();
    else update();
  }

  function preferenceChanged() {
    stop();
    if (!pointer.matches) inside = false;
    targetRadius = inside ? maxRadius() : 0;
    if (motion.matches) {
      snapToTarget();
      paint();
    }
    update();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(section);
  new ResizeObserver(() => {
    targetRadius = inside || drifts() ? maxRadius() : 0;
    if (inside) scroll();
    update();
  }).observe(section);
  section.addEventListener('pointerenter', move);
  section.addEventListener('pointermove', move);
  section.addEventListener('pointerleave', leave);
  window.addEventListener('scroll', scroll, { passive: true });
  window.addEventListener('blur', leave);
  document.addEventListener('visibilitychange', update);
  motion.addEventListener('change', preferenceChanged);
  pointer.addEventListener('change', preferenceChanged);
}

// Mots animés de la présentation
function initializeGlitch(word) {
  const substitutions = { a: '4', e: '3', i: '1', o: '0', s: '5', t: '7', l: '1', u: 'µ' };
  const visible = word.querySelector('[aria-hidden="true"]');
  const original = visible.textContent;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;

  function restore() {
    clearInterval(timer);
    timer = 0;
    visible.textContent = original;
  }

  function animate() {
    if (timer || motion.matches) return;
    timer = setInterval(() => {
      visible.textContent = Array.from(original, character => {
        const lower = character.toLowerCase();
        const replacement = substitutions[lower];
        if (!replacement || Math.random() <= 0.35) return character;
        return character === lower ? replacement : replacement.toUpperCase();
      }).join('');
    }, 90);
    setTimeout(restore, 800);
  }

  word.addEventListener('pointerenter', animate);
  word.addEventListener('pointerdown', animate);
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Terminal simulé
function initializeTerminal(terminal) {
  const form = terminal.querySelector('[data-terminal-command]');
  const input = form.querySelector('input');
  const body = form.parentElement;
  const cursor = body.querySelector('.caret-blink');
  const bootLines = [...body.querySelectorAll(':scope > p')].map(line => {
    const command = line.hasAttribute('data-command') ? line.lastChild : null;
    return { line, command, commandText: command?.nodeValue };
  });
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const replies = TERMINAL_REPLIES;
  const projects = TERMINAL_PROJECTS;
  const history = [];
  let historyIndex = 0;
  let draft = '';
  let bootPending = true;
  let booting = false;

  function scrollToPrompt() {
    body.scrollTop = body.scrollHeight;
  }

  function finishBoot() {
    bootPending = false;
    booting = false;
    observer.disconnect();
    cursor.hidden = true;
    for (const { line, command, commandText } of bootLines) {
      line.hidden = false;
      if (command) command.nodeValue = commandText;
    }
    scrollToPrompt();
  }

  async function boot() {
    if (!bootPending) return;
    if (motion.matches) {
      finishBoot();
      return;
    }

    booting = true;
    cursor.hidden = false;
    bootLines.forEach(({ line }) => { line.hidden = true; });
    for (const { line, command, commandText } of bootLines) {
      if (!booting) return;
      line.classList.add('chunk-in');
      line.hidden = false;
      if (!command) continue;
      for (let index = 1; index <= commandText.length; index++) {
        command.nodeValue = commandText.slice(0, index);
        scrollToPrompt();
        await delay(24);
        if (!booting) return;
      }
      await delay(120);
    }
    finishBoot();
  }

  motion.addEventListener('change', () => {
    if (motion.matches && booting) finishBoot();
  });

  function addLine(text, command) {
    const line = document.createElement('p');
    line.className = command ? 'chunk-in whitespace-pre-wrap text-terminal-green' : 'chunk-in mb-2 whitespace-pre-wrap text-white-70';
    if (command) {
      const prompt = document.createElement('span');
      prompt.className = 'text-white-40';
      prompt.setAttribute('aria-hidden', 'true');
      prompt.textContent = '$ ';
      line.append(prompt);
    }
    line.append(text);
    form.before(line);
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const raw = input.value;
    const command = raw.trim().toLowerCase().replace(/\s+/g, ' ');
    if (bootPending) finishBoot();
    if (!command) return;
    history.push(raw);
    historyIndex = history.length;
    draft = '';
    input.value = '';

    if (command === 'clear') {
      body.querySelectorAll(':scope > p').forEach(line => line.remove());
      return;
    }

    addLine(raw, true);
    const reply = command === 'ls' || command === 'projets'
      ? projects.join('\n')
      : Object.hasOwn(replies, command) ? replies[command] : command + TERMINAL_UNKNOWN;
    if (reply) addLine(reply, false);
    scrollToPrompt();
  });
  input.addEventListener('keydown', event => {
    const offset = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (!offset || !history.length || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (historyIndex === history.length) draft = input.value;
    historyIndex = Math.max(0, Math.min(history.length, historyIndex + offset));
    input.value = history[historyIndex] ?? draft;
    input.setSelectionRange(input.value.length, input.value.length);
  });
  terminal.addEventListener('click', () => {
    if (!window.getSelection()?.toString()) input.focus({ preventScroll: true });
  });
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    void boot();
  });
  form.hidden = false;
  observer.observe(terminal);
}

initializeHeader(document.querySelector('header'));
const spotlight = document.querySelector('.spotlight-alternate');
if (spotlight) initializeSpotlight(spotlight);
document.querySelectorAll('.glitch-word').forEach(initializeGlitch);
const terminal = document.querySelector('[data-terminal]');
if (terminal) initializeTerminal(terminal);

const copyEmail = document.querySelector('[data-copy-email]');
if (copyEmail && navigator.clipboard) {
  const email = document.querySelector('#adresse-email');
  const status = document.querySelector('[data-copy-status]');
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.textContent);
      status.textContent = 'Adresse copiée.';
    } catch {
      status.textContent = 'Copie automatique indisponible. Sélectionnez l’adresse pour la copier.';
    }
  });
}
