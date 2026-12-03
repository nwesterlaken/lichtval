import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';
import {
  Limiter,
  checkPassword,
  createLink,
  createSession,
  missingConfig,
  parseEditors,
  peekLink,
  readSession,
  safeNext,
  sign,
  useLink,
  verify,
} from '../src/lib/auth.ts';

const ENV = ['GITHUB_TOKEN', 'SESSION_SECRET', 'ADMIN_PASSWORD', 'EDITORS', 'SMTP_URL', 'ADMIN_URL', 'MAIL_FROM'];

function setEnv(values: Record<string, string>) {
  for (const key of ENV) delete process.env[key];
  Object.assign(process.env, values);
}

const withCookie = (value: string) =>
  new Request('http://admin.test/series', { headers: { cookie: `other=1; lichtval_session=${encodeURIComponent(value)}` } });

beforeEach(() =>
  setEnv({
    GITHUB_TOKEN: 'token',
    EDITORS: 'Ries Westerlaken <Ries@Example.com>, niels@example.com',
    SMTP_URL: 'log',
    ADMIN_URL: 'https://admin.example.com/',
  })
);

describe('configuration', () => {
  test('reads editors with and without a name', () => {
    assert.deepEqual(parseEditors('Ries Westerlaken <Ries@Example.com>; niels@example.com\nnot-an-address'), [
      { email: 'ries@example.com', name: 'Ries Westerlaken' },
      { email: 'niels@example.com', name: 'niels' },
    ]);
  });

  test('says what is missing before anyone can log in', () => {
    assert.deepEqual(missingConfig(), []);
    setEnv({});
    assert.deepEqual(missingConfig(), ['GITHUB_TOKEN', 'ADMIN_PASSWORD (or SMTP_URL, EDITORS and ADMIN_URL)']);
    setEnv({ GITHUB_TOKEN: 't', EDITORS: 'a@b.cd' });
    assert.deepEqual(missingConfig(), ['SMTP_URL', 'ADMIN_URL']);
    setEnv({ GITHUB_TOKEN: 't', ADMIN_PASSWORD: 'p' });
    assert.deepEqual(missingConfig(), []);
  });
});

describe('signing', () => {
  test('a signed value is accepted, a changed or expired one is not', () => {
    const value = sign({ a: 1, exp: Date.now() + 1000 });
    assert.equal(verify(value)?.a, 1);
    const [body, mac] = value.split('.');
    const forged = Buffer.from(JSON.stringify({ a: 2, exp: Date.now() + 1000 })).toString('base64url');
    assert.equal(verify(`${forged}.${mac}`), null);
    assert.equal(verify(`${body}.${mac}x`), null);
    assert.equal(verify(sign({ a: 1, exp: Date.now() - 1 })), null);
    assert.equal(verify('garbage'), null);
  });

  test('a new token signs differently, so old sessions end', () => {
    const value = sign({ exp: Date.now() + 1000 });
    process.env.GITHUB_TOKEN = 'rotated';
    assert.equal(verify(value), null);
  });
});

describe('sessions', () => {
  test('an editor stays logged in until taken out of EDITORS', () => {
    const cookie = createSession({ email: 'ries@example.com', name: 'Ries Westerlaken' });
    assert.equal(readSession(withCookie(cookie))?.name, 'Ries Westerlaken');
    process.env.EDITORS = 'niels@example.com';
    assert.equal(readSession(withCookie(cookie)), null);
  });

  test('a password session ends when the password login is switched off', () => {
    process.env.ADMIN_PASSWORD = 'secret';
    const cookie = createSession({ email: '', name: '' });
    assert.ok(readSession(withCookie(cookie)));
    delete process.env.ADMIN_PASSWORD;
    assert.equal(readSession(withCookie(cookie)), null);
  });

  test('a login link is not a session', () => {
    const link = new URL(createLink({ email: 'ries@example.com', name: 'Ries' }));
    assert.equal(readSession(withCookie(link.searchParams.get('token')!)), null);
  });
});

describe('login links', () => {
  test('point to the admin, work once, and only for editors', () => {
    const url = new URL(createLink({ email: 'ries@example.com', name: 'Ries' }, '/pages'));
    assert.equal(url.origin + url.pathname, 'https://admin.example.com/login/verify');
    const token = url.searchParams.get('token')!;
    assert.equal(peekLink(token)?.editor.email, 'ries@example.com');
    assert.equal(peekLink(token)?.next, '/pages', 'peeking does not use it up');
    assert.equal(useLink(token)?.editor.name, 'Ries Westerlaken');
    assert.equal(useLink(token), null);
    const other = new URL(createLink({ email: 'gone@example.com', name: 'Gone' })).searchParams.get('token')!;
    assert.equal(peekLink(other), null);
  });
});

describe('password and limits', () => {
  test('the password must match exactly, and is never empty', () => {
    assert.equal(checkPassword(''), false);
    process.env.ADMIN_PASSWORD = 'correct horse';
    assert.equal(checkPassword('correct horse'), true);
    assert.equal(checkPassword('correct hors'), false);
    assert.equal(checkPassword(undefined as unknown as string), false);
  });

  test('after the limit, attempts are refused until the window passes', () => {
    const limiter = new Limiter(2, 60_000);
    assert.equal(limiter.allow('x'), true);
    assert.equal(limiter.allow('x'), true);
    assert.equal(limiter.allow('x'), false);
    assert.equal(limiter.allow('y'), true);
  });

  test('after logging in, only paths on this site are followed', () => {
    assert.equal(safeNext('/pages/about'), '/pages/about');
    for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', '', null]) assert.equal(safeNext(bad), '/series');
  });
});
