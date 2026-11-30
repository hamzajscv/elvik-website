/**
 * ELVIK — site runtime.
 *
 * Everything here is progressive enhancement: the website renders and is fully
 * navigable without JavaScript. This module only adds
 *   · the sticky header state,
 *   · the mobile navigation menu,
 *   · scroll-reveal animations,
 *   · the contact-form interface,
 *   · the back-to-top control.
 *
 * With Astro's client router every page swap fires `astro:page-load`, so each
 * initialiser must be idempotent: it re-runs on every navigation but binds each
 * element at most once.
 */

type SelectorRoot = Document | Element;

const $ = <T extends Element>(sel: string, root: SelectorRoot = document): T | null =>
  root.querySelector<T>(sel);

const $$ = <T extends Element>(sel: string, root: SelectorRoot = document): T[] =>
  Array.from(root.querySelectorAll<T>(sel));

const reducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------- locale */

function initLocale() {
  const html = document.documentElement;
  const body = document.body;
  // The client router swaps the whole <html> element, so the "js" flag must be
  // restored on every page load (the head script only runs for the first one).
  html.classList.add('js');
  const locale = body?.dataset.locale;
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  if (locale) html.lang = locale;
  html.dir = dir;
}

/* --------------------------------------------------------------- header */

let headerScrollHandler: (() => void) | null = null;

function initHeader() {
  if (headerScrollHandler) {
    window.removeEventListener('scroll', headerScrollHandler);
    headerScrollHandler = null;
  }
  const header = $('[data-header]');
  if (!header) return;

  const update = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  headerScrollHandler = update;
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------------------------------------------------------- mobile menu */

let menuOpen = false;
let menuTrigger: HTMLElement | null = null;

const menuElement = () => $<HTMLElement>('[data-menu]');
const menuToggle = () => $<HTMLButtonElement>('[data-menu-toggle]');

function setMenu(open: boolean, returnFocus = true) {
  const menu = menuElement();
  const toggle = menuToggle();
  if (!menu || !toggle) return;

  menuOpen = open;
  menu.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  if (open) menu.removeAttribute('inert');
  else menu.setAttribute('inert', '');

  const label = $('[data-menu-label]', toggle);
  if (label) {
    label.textContent = (open ? toggle.dataset.labelClose : toggle.dataset.labelOpen) ?? '';
  }

  document.documentElement.style.overflow = open ? 'hidden' : '';

  if (open) {
    menuTrigger = toggle;
    const first = $$<HTMLAnchorElement>('[data-menu-link]', menu)[0];
    window.setTimeout(() => first?.focus(), 60);
  } else if (returnFocus && menuTrigger && document.contains(menuTrigger)) {
    menuTrigger.focus();
  }
}

function initMenu() {
  const toggle = menuToggle();
  const menu = menuElement();
  if (!toggle || !menu) return;

  if (toggle.dataset.bound === 'true') {
    // Same document (no navigation): make sure we never leave a stale open state.
    if (menuOpen) setMenu(false, false);
    return;
  }
  toggle.dataset.bound = 'true';

  toggle.addEventListener('click', () => setMenu(!menuOpen));

  $$<HTMLAnchorElement>('[data-menu-link]', menu).forEach((link) => {
    link.addEventListener('click', () => setMenu(false, false));
  });

  window.addEventListener(
    'resize',
    () => {
      if (menuOpen && window.innerWidth > 960) setMenu(false, false);
    },
    { passive: true },
  );
}

/* -------------------------------------------------------------- reveals */

let revealObserver: IntersectionObserver | null = null;

function initReveal() {
  if (revealObserver) {
    revealObserver.disconnect();
    revealObserver = null;
  }

  const nodes = $$<HTMLElement>('[data-reveal]');
  if (!nodes.length) return;

  const revealAll = () => nodes.forEach((n) => n.classList.add('is-revealed'));

  if (reducedMotion() || typeof IntersectionObserver === 'undefined') {
    revealAll();
    return;
  }

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        revealObserver?.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
  );

  const viewport = window.innerHeight || 800;
  nodes.forEach((n) => {
    // Anything at or above the fold is revealed synchronously, so content is
    // never left invisible waiting for the observer's first callback.
    if (n.getBoundingClientRect().top < viewport * 0.8) {
      n.classList.add('is-revealed');
      return;
    }
    revealObserver?.observe(n);
  });
}

/* ----------------------------------------------------------- back to top */

function initBackToTop() {
  const buttons = $$<HTMLButtonElement>('[data-back-top]');
  buttons.forEach((btn) => {
    if (btn.dataset.bound === 'true') return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
      document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
    });
  });
}

/* -------------------------------------------------------- contact form */

interface FormState {
  name: HTMLInputElement;
  email: HTMLInputElement;
  subject: HTMLSelectElement;
  message: HTMLTextAreaElement;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setFieldError(field: HTMLElement, message: string, errorId: string) {
  const box = document.getElementById(errorId);
  const invalid = message.length > 0;
  field.setAttribute('aria-invalid', String(invalid));
  field.setAttribute('aria-describedby', errorId);
  if (box) {
    box.textContent = message;
    box.dataset.visible = invalid ? 'true' : 'false';
  }
}

function validateForm(form: HTMLFormElement, state: FormState): boolean {
  const invalid: HTMLElement[] = [];

  const check = (field: HTMLElement, valid: boolean, message: string, id: string) => {
    setFieldError(field, valid ? '' : message, id);
    if (!valid) invalid.push(field);
  };

  const nameOk = state.name.value.trim().length >= 2;
  const emailOk = EMAIL_RE.test(state.email.value.trim());
  const subjectOk = state.subject.value.trim().length > 0;
  const messageOk = state.message.value.trim().length >= 10;

  const errors = form.dataset;
  check(state.name, nameOk, nameOk ? '' : (errors.errorName ?? ''), 'error-name');
  check(state.email, emailOk, emailOk ? '' : (errors.errorEmail ?? ''), 'error-email');
  check(
    state.subject,
    subjectOk,
    subjectOk ? '' : (errors.errorSubject ?? ''),
    'error-subject',
  );
  check(
    state.message,
    messageOk,
    messageOk ? '' : (errors.errorMessage ?? ''),
    'error-message',
  );

  if (invalid.length) invalid[0]?.focus();
  return invalid.length === 0;
}

function showFormStatus(
  form: HTMLFormElement,
  text: string,
  tone: 'notice' | 'error' | 'success' = 'notice',
) {
  const status = $<HTMLElement>('[data-form-status]', form);
  if (!status) return;
  status.textContent = text;
  status.dataset.tone = tone;
  status.dataset.visible = 'true';
}

function initForm() {
  const found = $<HTMLFormElement>('[data-contact-form]');
  if (!found) return;
  if (found.dataset.bound === 'true') return;
  const form: HTMLFormElement = found;
  form.dataset.bound = 'true';

  const state: FormState = {
    name: form.elements.namedItem('name') as HTMLInputElement,
    email: form.elements.namedItem('email') as HTMLInputElement,
    subject: form.elements.namedItem('subject') as HTMLSelectElement,
    message: form.elements.namedItem('message') as HTMLTextAreaElement,
  };

  if (!state.name || !state.email || !state.subject || !state.message) return;

  form.setAttribute('novalidate', '');

  // Validate individual fields once the user leaves them.
  ([state.name, state.email, state.subject, state.message] as HTMLElement[]).forEach(
    (field) => {
      field.addEventListener('blur', () => {
        if (field.getAttribute('aria-invalid') !== 'true') return;
        validateForm(form, state);
      });
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true') validateForm(form, state);
      });
    },
  );

  form.addEventListener('submit', handleSubmit);

  const submitButton = $<HTMLButtonElement>('[data-form-submit]', form);
  if (submitButton?.dataset.mode === 'offline') {
    // No backend: the button is not a real submit control, it only explains
    // that the form is not connected yet (never claims a message was sent).
    submitButton.addEventListener('click', () => handleSubmit());
  }

  async function handleSubmit(event?: Event) {
    event?.preventDefault();
    if (!validateForm(form, state)) return;

    const endpoint = form.dataset.endpoint?.trim() || '';
    const status = $('[data-form-status]', form);
    const submit = $<HTMLButtonElement>('[data-form-submit]', form);

    if (!endpoint) {
      // No backend configured: never pretend the message was delivered.
      showFormStatus(form, form.dataset.notConnected ?? '', 'notice');
      status?.scrollIntoView({
        behavior: reducedMotion() ? 'auto' : 'smooth',
        block: 'center',
      });
      return;
    }

    const payload = {
      name: state.name.value.trim(),
      email: state.email.value.trim(),
      subject: state.subject.value,
      message: state.message.value.trim(),
      locale: document.body?.dataset.locale ?? 'en',
    };

    if (submit) {
      submit.disabled = true;
      submit.dataset.loading = 'true';
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      form.reset();
      showFormStatus(form, form.dataset.success ?? '', 'success');
    } catch {
      showFormStatus(form, form.dataset.failed ?? '', 'error');
    } finally {
      if (submit) {
        submit.disabled = false;
        submit.dataset.loading = 'false';
      }
    }
  }
}

/* ------------------------------------------------------------- shortcuts */

function initShortcuts() {
  if ((window as unknown as { __elvikBound?: boolean }).__elvikBound) return;
  (window as unknown as { __elvikBound?: boolean }).__elvikBound = true;

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuOpen) setMenu(false);
  });
}

/* ------------------------------------------------------------------ boot */

function boot() {
  initLocale();
  initHeader();
  initMenu();
  initReveal();
  initBackToTop();
  initForm();
}

if (typeof document !== 'undefined') {
  document.documentElement.classList.add('js');
  document.addEventListener('astro:page-load', boot);
  document.addEventListener('DOMContentLoaded', boot);
  initShortcuts();
}
