// Browser side of the admin: login through Keystatic's cookie, JSON calls to
// the admin's API, and small helpers shared by the pages.

export const isLocal = import.meta.env.PUBLIC_LICHTVAL_STORAGE === 'local';

function hasToken() {
  return document.cookie.split(';').some((c) => c.trim().startsWith('keystatic-gh-access-token='));
}

/** Same refresh as Keystatic does when its token expired. */
export async function ensureLogin() {
  if (isLocal || hasToken()) return true;
  const res = await fetch('/api/keystatic/github/refresh-token', { method: 'POST' });
  return res.ok && hasToken();
}

export class LoginNeeded extends Error {}

export async function api(path: string, init?: RequestInit, retried = false): Promise<any> {
  const res = await fetch(path, init);
  if (res.status === 401) {
    if (!retried && (await ensureLogin())) return api(path, init, true);
    throw new LoginNeeded();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
  return data;
}

export const postJson = (path: string, body: unknown) =>
  api(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

export function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function showLogin(...hide: HTMLElement[]) {
  $('login').hidden = false;
  hide.forEach((el) => (el.hidden = true));
}

/** Wires a Choices component; returns a getter and setter for its value. */
export function choiceGroup(name: string, onChange: () => void) {
  const group = document.querySelector<HTMLElement>(`[data-choices="${name}"]`)!;
  const cards = [...group.querySelectorAll<HTMLButtonElement>('.choice-card')];
  let value = '';
  const set = (v: string) => {
    value = v;
    cards.forEach((c) => {
      const on = c.dataset.value === v;
      c.setAttribute('aria-checked', String(on));
      c.tabIndex = on ? 0 : -1;
    });
  };
  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      set(card.dataset.value!);
      onChange();
    });
    card.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = cards[(i + step + cards.length) % cards.length];
      next.focus();
      next.click();
    });
  });
  return { get: () => value, set };
}
