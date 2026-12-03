/**
 * Runs the mock GitHub with the repository's own content/, to try the admin's
 * online mode (login, commits) without a real repository:
 *
 *   node test/serve-mock.ts            # prints the address
 *   GITHUB_API_URL=<address> GITHUB_TOKEN=test-token ADMIN_PASSWORD=demo npm run dev:github
 *
 * Changes live in memory only; content/ on disk is never touched.
 */

import fs from 'node:fs';
import path from 'node:path';
import { MockGitHub, TOKEN } from './mock-github.ts';

const root = path.resolve(import.meta.dirname, '../..');
const files: Record<string, Buffer> = {};
const walk = (dir: string) => {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) walk(rel);
    else files[rel] = fs.readFileSync(path.join(root, rel));
  }
};
walk('content');

const port = Number(process.env.MOCK_PORT || 4999);
const mock = new MockGitHub(files);
await mock.start(port);
console.log(`Mock GitHub with ${Object.keys(files).length} files on ${mock.url} (token: ${TOKEN})`);
process.on('SIGINT', () => {
  console.log('\nCommits made:\n' + mock.log().map((m) => `  ${m}`).join('\n'));
  process.exit(0);
});
