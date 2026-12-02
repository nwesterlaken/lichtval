/**
 * Content in a GitHub repository, edited as the person who logged in: the
 * access token comes from Keystatic's login, so every commit is theirs.
 */

import { AdminError } from './errors.ts';
import type { Change, Snapshot, Store } from './store.ts';
import { t } from './i18n.ts';

type Repo = { owner: string; name: string; branch: string };

export class GitHubStore implements Store {
  token: string;
  repo: Repo;
  api: string;

  constructor(token: string, repo: Repo, api = process.env.GITHUB_API_URL || 'https://api.github.com') {
    this.token = token;
    this.repo = repo;
    this.api = api.replace(/\/$/, '');
  }

  async request(method: string, path: string, body?: unknown) {
    const res = await fetch(`${this.api}/repos/${this.repo.owner}/${this.repo.name}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'lichtval-admin',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) throw new AdminError(401, t('error.login_expired'));
    return res;
  }

  async json(method: string, path: string, body?: unknown) {
    const res = await this.request(method, path, body);
    if (res.status === 404 && path === '') throw new AdminError(404, t('error.repo_not_found'));
    if (!res.ok) throw new AdminError(502, t('error.github', { status: res.status }));
    return res.json();
  }

  async assertCanWrite() {
    const repo = await this.json('GET', '');
    if (!repo.permissions?.push) throw new AdminError(403, t('error.no_write'));
  }

  async snapshot(): Promise<Snapshot> {
    const ref = await this.json('GET', `/git/ref/heads/${encodeURIComponent(this.repo.branch)}`);
    const tree = await this.json('GET', `/git/trees/${ref.object.sha}?recursive=1`);
    const files = new Map<string, string>();
    for (const entry of tree.tree as { path: string; type: string; sha: string }[]) {
      if (entry.type === 'blob') files.set(entry.path, entry.sha);
    }
    return { ref: ref.object.sha, files };
  }

  async read(snapshot: Snapshot, path: string) {
    const sha = snapshot.files.get(path);
    if (!sha) return null;
    return new TextDecoder().decode(await this.readBlob(sha));
  }

  async readBlob(sha: string) {
    const blob = await this.json('GET', `/git/blobs/${sha}`);
    return new Uint8Array(Buffer.from(blob.content, 'base64'));
  }

  async createBlob(bytes: Uint8Array) {
    const blob = await this.json('POST', '/git/blobs', {
      content: Buffer.from(bytes).toString('base64'),
      encoding: 'base64',
    });
    return blob.sha as string;
  }

  async commit(snapshot: Snapshot, changes: Change[], message: string) {
    const parent = await this.json('GET', `/git/commits/${snapshot.ref}`);
    const tree = await this.json('POST', '/git/trees', {
      base_tree: parent.tree.sha,
      tree: changes.map((c) => ({
        path: c.path,
        mode: '100644',
        type: 'blob',
        // sha: null removes the file from the tree
        ...('content' in c ? { content: c.content } : { sha: 'sha' in c ? c.sha : null }),
      })),
    });
    const commit = await this.json('POST', '/git/commits', { message, tree: tree.sha, parents: [snapshot.ref] });
    const update = await this.request('PATCH', `/git/refs/heads/${encodeURIComponent(this.repo.branch)}`, {
      sha: commit.sha,
      force: false,
    });
    if (update.ok) return commit.sha as string;
    if (update.status === 422) return null; // the branch moved on
    throw new AdminError(502, t('error.github', { status: update.status }));
  }
}
