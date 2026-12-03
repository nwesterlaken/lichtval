# Setting up Lichtval

This guide takes you from a copy of this repository to a live site with an admin. Plan about half an hour the
first time. You need a GitHub account, and somewhere to run a small Node server for the admin. The people who
edit need no GitHub account.

- [1. Your own copy](#1-your-own-copy)
- [2. Try it on your computer](#2-try-it-on-your-computer)
- [3. Put the site online](#3-put-the-site-online)
- [4. Put the admin online](#4-put-the-admin-online)
- [5. Who can edit](#5-who-can-edit)
- [Troubleshooting](#troubleshooting)

## 1. Your own copy

1. Make a copy of this repository in your own GitHub account: **Use this template** if it is offered, or
   create an empty repository and push a clone of this one to it. Private and public both work.
2. Clone your copy and run the setup:

   ```sh
   npm install
   npm run setup
   ```

   It asks for your name, your site's address, the language, and the repository and branch (it reads these
   from git), and offers to remove the demo series. It writes `lichtval.config.json`, sets your name in the
   settings, and prints a password you can use for the admin. Commit and push the result.

You can also do this by hand. `lichtval.config.json`:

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

The demo content lives in `content/`: delete the series in `content/series/` with their folders in
`content/images/`, edit `content/pages/about.md`, and set your name in `content/_data/settings.json`.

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

The admin is a small Node server. It talks to GitHub with **one token** that you create once; the people who
edit log in on the admin itself, with a password or a link by e-mail. They need no GitHub account.

### 4.1 Create a token for the admin

On GitHub: **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new
token**.

| Field | Value |
|---|---|
| Token name | Anything, e.g. "Portfolio admin" |
| Expiration | Up to a year, or no expiration if you prefer not to renew it. Put a reminder in your calendar. |
| Repository access | **Only select repositories** → your site repository, nothing else |
| Repository permissions | **Contents: Read and write**. Metadata (read) is added automatically. |

Copy the token (it starts with `github_pat_`). GitHub shows it once.

> **What can the token do?** Read and write the files of your site repository, and nothing else: not your other
> repositories, not your account settings. Keep it on the server only, never in the repository.

### 4.2 Choose how editors log in

**One password** is the quickest: set `ADMIN_PASSWORD` to a long random string (`npm run setup` prints one, or
use `openssl rand -base64 24`). Everyone who knows it can edit. Commits are made by the token's owner.

**A link by e-mail** gives every editor their own login, and their name on every commit. You need an SMTP
account to send mail, for example from your mail provider or a service such as Postmark, Resend or Mailgun.

| Setting | Example |
|---|---|
| `SMTP_URL` | `smtps://user:password@smtp.example.com:465` |
| `MAIL_FROM` | `Portfolio <admin@example.com>` (optional; must be an address your SMTP account may send from) |
| `EDITORS` | `Ries Westerlaken <ries@example.com>, niels@example.com` (separated by commas) |
| `ADMIN_URL` | `https://admin.example.com`, the address the links point to |

An editor enters their address, receives a link that works once for 15 minutes, and stays logged in for 30
days. Remove someone from `EDITORS` and restart the admin, and their login stops working. You can set both a password and
e-mail; the login page then offers both.

To try the e-mail login without SMTP, set `SMTP_URL=log`: the link is printed in the server log.

### 4.3 Run the admin

Build the image from the repository root:

```sh
docker build -f admin/Dockerfile -t my-admin .
docker run -p 4321:4321 \
  -e GITHUB_TOKEN=github_pat_... \
  -e ADMIN_PASSWORD=... \
  my-admin
```

| Setting | Required | Value |
|---|---|---|
| `GITHUB_TOKEN` | yes | The token from 4.1. |
| `ADMIN_PASSWORD` | one login method | See 4.2. |
| `SMTP_URL`, `EDITORS`, `ADMIN_URL` | one login method | See 4.2. |
| `MAIL_FROM` | no | Sender of the login mails. |
| `SESSION_SECRET` | no | Signs the login cookies. Without it a key is derived from the token, so a new token logs everyone out. |

On [Coolify](https://coolify.io): a second resource from the same repository, build pack **Dockerfile**,
Dockerfile location `/admin/Dockerfile`, base directory `/`, port **4321**. Add the settings above as runtime
variables (mark the token, password and `SMTP_URL` as secret). Put it on its own address, such as
`admin.example.com`. Fly.io, Render and any VPS with Docker work the same way.

Open the admin. If a setting is missing, the login page says which one. Otherwise log in and you arrive at the
series overview.

## 5. Who can edit

- **Password**: give the password to the people who edit. To take access away, change `ADMIN_PASSWORD` and
  restart the admin.
- **E-mail**: add their address to `EDITORS` and restart the admin. They log in with a link sent to that
  address.

Every save is one commit in your repository. With the e-mail login the editor is the commit's author, so the
history shows who changed what. The token's owner is shown as the one who committed it.

## Troubleshooting

| What you see | What to do |
|---|---|
| "The admin is not set up yet" on the login page | The settings it names are missing on the server. See 4.3. |
| "GitHub refused the admin's token" | The token has expired or was deleted. Make a new one (4.1) and set `GITHUB_TOKEN`. |
| "The site repository was not found" | `repo` in `lichtval.config.json` is wrong, or the token was made for another repository. |
| "The admin's token may not change this site" | Give the token **Contents: Read and write** (GitHub → the token → Edit). |
| No login mail arrives | Look in the spam folder and in the admin's log. Check `SMTP_URL`, and that `MAIL_FROM` is an address your SMTP account may send from. Only addresses in `EDITORS` get a mail. |
| "This link has expired or was already used" | Links work once, for 15 minutes. Ask for a new one. |
| A save does not show on the site | The host rebuilds after each commit; that takes about a minute. Check the build log: the build stops when `npm run check` finds a broken link or a missing photo. |
| Photos from the camera do not upload | Very old browsers cannot read HEIC. Export as JPEG and try again. |
