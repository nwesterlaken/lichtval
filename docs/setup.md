# Setting up Lichtval

This guide takes you from a copy of this repository to a live site with an admin. Plan about an hour the first
time. You need a GitHub account, and somewhere to run a small Node server for the admin.

- [1. Your own copy](#1-your-own-copy)
- [2. Try it on your computer](#2-try-it-on-your-computer)
- [3. Put the site online](#3-put-the-site-online)
- [4. Put the admin online](#4-put-the-admin-online)
- [5. Invite the people who edit](#5-invite-the-people-who-edit)
- [Troubleshooting](#troubleshooting)

## 1. Your own copy

1. Make a copy of this repository in your own GitHub account: **Use this template** if it is offered, or
   create an empty repository and push a clone of this one to it. Private and public both work.
2. Edit `lichtval.config.json`:

   ```json
   {
     "url": "https://www.example.com",
     "language": "en",
     "repo": { "owner": "your-github-name", "name": "your-site-repo", "branch": "main" }
   }
   ```

   | Key | Meaning |
   |---|---|
   | `url` | The address of your site, without a slash at the end. Used for links in search engines and shares. |
   | `language` | `en` or `nl`: the language of the site's interface texts and of the admin. |
   | `repo` | The repository the admin writes to, and the branch your host builds from. |

3. Replace the demo content. You can do this later in the admin, or now in `content/`:
   delete the series in `content/series/` with their folders in `content/images/`, edit
   `content/pages/about.md`, and set your name in `content/_data/settings.json`.

## 2. Try it on your computer

With [Node.js](https://nodejs.org) 22 or newer:

```sh
npm install
npm start             # the site on http://localhost:8080, rebuilt when files change
```

In a second terminal:

```sh
cd admin
npm install
npm run dev           # the admin on http://localhost:4321
```

`npm run dev` starts the admin in **local mode**: it reads and writes the files on your computer and needs no
login. Changes appear in the running site within seconds. Commit and push them yourself when you are happy.

## 3. Put the site online

The site is plain static files, built with `npm run build` into `_site/`. Choose one way to host it.

### GitHub Pages

1. In your repository: **Settings → Pages → Source: GitHub Actions**.
2. **Settings → Secrets and variables → Actions → Variables**: add `DEPLOY_PAGES` with the value `true`.
3. Push to `main`, or run the **GitHub Pages** workflow by hand under **Actions**.

The workflow sets the address and the path (`/your-repo/`) itself, also when you add a custom domain later.

### Docker (Coolify, a VPS, any container host)

The `Dockerfile` in the root builds the site and serves it with nginx: compressed, with security headers, and
with images cached for a year (their names change when they change).

```sh
docker build -t my-site .
docker run -p 8080:80 my-site
```

On [Coolify](https://coolify.io): add a resource from your repository, build pack **Dockerfile**, port **80**.
Coolify rebuilds on every push to `main`, which includes every save in the admin.

### Any static host (Netlify, Cloudflare Pages, Vercel)

Build command `npm run build`, output folder `_site`, Node 22 or newer.

## 4. Put the admin online

The admin is a small Node server. Editors log in with their GitHub account; every save is a commit made as them.

### 4.1 Create a GitHub App for the login

On GitHub: **Settings → Developer settings → GitHub Apps → New GitHub App**.

| Field | Value |
|---|---|
| GitHub App name | Anything, e.g. "My portfolio admin" |
| Homepage URL | The address of your admin, e.g. `https://admin.example.com` |
| Callback URL | `https://admin.example.com/api/keystatic/github/oauth/callback` (add `http://localhost:4321/api/keystatic/github/oauth/callback` too if you want to log in locally) |
| Expire user authorization tokens | On |
| Webhook | Off (untick **Active**) |
| Repository permissions | **Contents: Read and write**. Metadata (read) is added automatically. |
| Where can this GitHub App be installed? | **Any account**, if anyone other than you will log in |

Then:

1. On the app's page, **Generate a new client secret**. Note the **Client ID** and the secret.
2. **Install App** → install it on your account, for **only** your site repository.

> **Why "Any account"?** With "Only on this account", GitHub shows a 404 page to everyone except you when they
> try to log in. The app gets no access to anything by being public: it only works on repositories where it is
> installed.

### 4.2 Run the admin

Build the image from the repository root, with your admin's address:

```sh
docker build -f admin/Dockerfile --build-arg ADMIN_URL=https://admin.example.com -t my-admin .
docker run -p 4321:4321 \
  -e KEYSTATIC_GITHUB_CLIENT_ID=... \
  -e KEYSTATIC_GITHUB_CLIENT_SECRET=... \
  -e KEYSTATIC_SECRET=... \
  my-admin
```

| Setting | When | Value |
|---|---|---|
| `ADMIN_URL` | build | The public address of the admin. Needed behind a proxy, so the login returns to the right place. |
| `KEYSTATIC_GITHUB_CLIENT_ID` | runtime | From the GitHub App. |
| `KEYSTATIC_GITHUB_CLIENT_SECRET` | runtime | From the GitHub App. Keep it secret. |
| `KEYSTATIC_SECRET` | runtime | A long random string to sign the login cookies, e.g. from `openssl rand -hex 32`. |

On Coolify: a second resource from the same repository, build pack **Dockerfile**, Dockerfile location
`/admin/Dockerfile`, base directory `/`, port **4321**. Add `ADMIN_URL` as a build variable and the three others
as runtime secrets. Put it on its own address, such as `admin.example.com`.

Open the admin, choose **Log in with GitHub**, and you arrive at the series overview.

## 5. Invite the people who edit

1. In your repository: **Settings → Collaborators → Add people**, with the **Write** role.
2. They must **accept the invitation** (by e-mail, or at `github.com/<owner>/<repo>/invitations`) before they can
   log in. Until then the admin says it cannot find the site.
3. They log in on the admin with their own GitHub account.

## Troubleshooting

| What you see | What to do |
|---|---|
| 404 at `github.com/login/oauth/authorize` | The GitHub App is not public, or the Client ID is wrong. See 4.1. |
| "The site repository was not found" | The invitation is not accepted yet, the app is not installed on this repository, or `repo` in `lichtval.config.json` is wrong. |
| "Your account may not change this site" | The person has read access only. Give them the Write role. |
| After logging in you land on GitHub or a wrong address | `ADMIN_URL` was not set when the image was built, or the Callback URL does not match. |
| A save does not show on the site | The host rebuilds after each commit; that takes about a minute. Check the build log: the build stops when `npm run check` finds a broken link or a missing photo. |
| Photos from the camera do not upload | Very old browsers cannot read HEIC. Export as JPEG and try again. |
