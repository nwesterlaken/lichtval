# Contributing to Lichtval

Thanks for helping. Bug reports, ideas and pull requests are all welcome. If you plan a larger change, open an
issue first, so we can think it through together before you spend time on it.

## Getting started

```sh
npm install && npm start                  # the site, http://localhost:8080
cd admin && npm install && npm run dev    # the admin in local mode, http://localhost:4321
```

Before you open a pull request:

```sh
npm run build && npm run check            # site builds, no broken links or missing photos
cd admin && npm test && npm run build     # admin tests and build
```

## How the parts fit together

**The site** (`theme/`, `eleventy.config.mjs`) is an Eleventy 3 build with Liquid templates. Everything it shows
comes from `content/`. Images go through `@11ty/eleventy-img` into `_site/img/` with a content hash in the name.
`scripts/check-site.mjs` runs after the build and fails on broken links and missing photos.

**The admin** (`admin/`) is an Astro server.

- `src/lib/content.ts` holds the rules for series, pages, order and settings. It works on a `Store`
  (`src/lib/store.ts`): `GitHubStore` in production, `LocalStore` for `npm run dev`. Add a rule here, and it
  works for both.
- `src/pages/api/` are thin HTTP wrappers around those functions. They check the input and who is asking.
- `src/pages/*.astro` are the screens. They share `components/Shell.astro` and `styles/admin.css`.
- `src/lib/auth.ts` is the login: signed session cookies, one-time e-mail links, the password check and rate
  limits. `src/middleware.ts` sends everyone without a session to `/login`. Local mode has no login.
- `test/` tests `content.ts` and `auth.ts` against an in-memory GitHub (`test/mock-github.ts`) and in local
  mode. `npm run mock-github` serves that fake GitHub on port 4999, so you can run the online admin:

  ```sh
  npm run mock-github &
  npm run build
  GITHUB_API_URL=http://localhost:4999 GITHUB_TOKEN=test-token ADMIN_PASSWORD=test npm start
  ```

## Things to keep in mind

- **Content is the user's.** Never change files in `content/` as part of a theme or admin change, and keep
  unknown fields when the admin rewrites a file. Users may add their own.
- **One save, one commit.** The admin writes all changes of a save in one commit and retries on a conflict.
- **Both languages.** Every text in the admin is in `admin/src/lib/i18n.ts` and every text on the site in
  `theme/strings.json`, in English and Dutch. Add both; a missing Dutch text is fine to mark in the PR.
- **Secrets stay on the server.** The token, passwords and SMTP details come from the environment, never from
  the repository or the browser.
- **Plain language.** The admin is for photographers. Say "photo" and "series", not "asset" and "entry".
- **Previews follow the theme.** When a layout, background or typeface changes, run
  `node scripts/make-previews.mjs` so the admin's example pictures match.
- **No trackers, no external requests on the site.** Fonts and everything else are served by the site itself.

## Commit messages

Write what changes and why, in the imperative: "Keep unknown fields when saving a series". Small, focused
commits are easier to review than one large one.
