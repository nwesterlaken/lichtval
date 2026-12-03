# Setting up Lichtval

This guide takes you from nothing to a live site with an admin. You need a GitHub account. The people who edit
need no GitHub account, and you never need a terminal.

- [1. Choose where it runs](#1-choose-where-it-runs)
- [2. Everything on Netlify](#2-everything-on-netlify)
- [3. Site on GitHub Pages, admin on Netlify](#3-site-on-github-pages-admin-on-netlify)
- [4. Everything on your own server](#4-everything-on-your-own-server)
- [5. The token for the admin](#5-the-token-for-the-admin)
- [6. The first login](#6-the-first-login)
- [7. Logging in by e-mail](#7-logging-in-by-e-mail)
- [All settings](#all-settings)
- [Try it on your computer](#try-it-on-your-computer)
- [Troubleshooting](#troubleshooting)

## 1. Choose where it runs

Lichtval has two parts. **The site** is plain files, rebuilt after every change. **The admin** is a small program
that saves your changes as commits in your GitHub repository; it needs somewhere to run, so it cannot live on
GitHub Pages.

| | Site | Admin | Costs | Good for |
|---|---|---|---|---|
| [Everything on Netlify](#2-everything-on-netlify) | Netlify | Netlify, at `/admin` | Free for about 20 saves a month | Starting quickly, one place for everything |
| [Pages + Netlify](#3-site-on-github-pages-admin-on-netlify) | GitHub Pages | Netlify | Free, any number of saves | Saving often, without paying |
| [Your own server](#4-everything-on-your-own-server) | Docker | Docker | Your server | Coolify, a VPS, full control |

**Why "about 20 saves" on Netlify?** Netlify's free plan has 300 credits a month, and every new version of the site
costs 15. Every save in the admin is a new version. Netlify's Personal plan has more credits; or let GitHub Pages
build the site, which is free and has no such limit. Netlify's prices change from time to time: check
[netlify.com/pricing](https://www.netlify.com/pricing/).

You can move later: your photos and texts are files in your repository, wherever the site runs.

## 2. Everything on Netlify

1. **Copy Lichtval to your GitHub and Netlify** with this button:

   [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/nwesterlaken/lichtval)

   Netlify asks you to connect GitHub and to name the new repository, then builds the demo site. It finds the
   repository and the address by itself.
2. **Make a token** for the admin: see [5. The token for the admin](#5-the-token-for-the-admin).
3. **Add two settings in Netlify**: open your project, **Project configuration → Environment variables**, and
   add:

   | Key | Value |
   |---|---|
   | `GITHUB_TOKEN` | The token from step 2 |
   | `ADMIN_PASSWORD` | A password for the admin, at least 12 characters |

4. **Start a new deploy** (**Deploys → Trigger deploy**), so the admin sees the settings.
5. Open `https://<your-project>.netlify.app/admin` and log in. The [first login](#6-the-first-login) asks your name
   and language.

Your own domain: add it in Netlify under **Domain management**. The site and the admin move with it
(`https://www.example.com/admin`).

## 3. Site on GitHub Pages, admin on Netlify

1. **Copy Lichtval**: on [github.com/nwesterlaken/lichtval](https://github.com/nwesterlaken/lichtval), choose
   **Use this template → Create a new repository** (or **Fork**, if there is no such button). Keep it
   **public**: GitHub Pages is free only for public repositories. Your photos are public on the site anyway.
2. **Turn on GitHub Pages**: in your repository, **Settings → Pages → Source: GitHub Actions**. Then **Settings →
   Secrets and variables → Actions → Variables**: add `DEPLOY_PAGES` with the value `true`. Run the **GitHub
   Pages** workflow once under **Actions**, or wait for the next save.
3. **Make a token**: see [5. The token for the admin](#5-the-token-for-the-admin).
4. **Put the admin on Netlify**: on [app.netlify.com](https://app.netlify.com), **Add new project → Import an
   existing project**, choose GitHub and your repository, and keep the build settings Netlify reads from
   `netlify.toml`. Before deploying, add these environment variables:

   | Key | Value |
   |---|---|
   | `ADMIN_ONLY` | `true`: Netlify builds only the admin, and skips builds when only your content changed |
   | `GITHUB_TOKEN` | The token from step 3 |
   | `ADMIN_PASSWORD` | A password for the admin, at least 12 characters |

5. Open `https://<your-project>.netlify.app/admin` and log in. At the [first login](#6-the-first-login), fill in
   the site's address (`https://<your-name>.github.io/<repository>`, or your own domain).

With `ADMIN_ONLY`, a save in the admin starts a build on GitHub (the site) but not on Netlify (the admin reads
your content from GitHub directly), so Netlify's credits are only used when Lichtval itself is updated.

## 4. Everything on your own server

Both parts have a Docker image. On [Coolify](https://coolify.io):

1. **Copy Lichtval** to your GitHub, as in step 1 of [the previous route](#3-site-on-github-pages-admin-on-netlify)
   (private works too).
2. **The site**: add a resource from your repository, build pack **Dockerfile**, port **80**. It is served by nginx:
   compressed, with security headers, and with images cached for a year. Coolify rebuilds it on every push,
   which includes every save in the admin.
3. **Make a token**: see [5. The token for the admin](#5-the-token-for-the-admin).
4. **The admin**: a second resource from the same repository, build pack **Dockerfile**, Dockerfile location
   `/admin/Dockerfile`, base directory `/`, port **4321**, on its own address such as `admin.example.com`.
   Runtime variables:

   | Key | Value |
   |---|---|
   | `GITHUB_TOKEN` | The token (mark it secret) |
   | `GITHUB_REPO` | Your repository as `owner/name`, e.g. `ries/portfolio` |
   | `ADMIN_PASSWORD` | A password, at least 12 characters (mark it secret) |

5. Open the admin and log in. Fill in the site's address at the [first login](#6-the-first-login).

Without Coolify:

```sh
docker build -t my-site .
docker run -p 8080:80 my-site

docker build -f admin/Dockerfile -t my-admin .
docker run -p 4321:4321 -e GITHUB_TOKEN=github_pat_... -e GITHUB_REPO=ries/portfolio -e ADMIN_PASSWORD=... my-admin
```

The site also works on any static host: build command `npm run build`, output folder `_site`, Node 22 or newer.

## 5. The token for the admin

The admin saves with one GitHub token that only you make. On GitHub:
[**Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**](https://github.com/settings/personal-access-tokens/new).

| Field | Value |
|---|---|
| Token name | Anything, e.g. "Portfolio admin" |
| Expiration | Up to a year, or no expiration if you prefer not to renew it. Put a reminder in your calendar. |
| Repository access | **Only select repositories** → your site repository, nothing else |
| Permissions | **Repository permissions → Contents: Read and write**. Metadata (read) is added automatically. |

Copy the token (it starts with `github_pat_`). GitHub shows it once.

> **What can the token do?** Read and write the files of your site repository, and nothing else: not your other
> repositories, not your account. Keep it in your host's settings only, never in the repository.

If a setting is missing, the admin's login page says which one, and how to add it.

## 6. The first login

A fresh copy opens with a welcome screen:

- **Your name**, shown at the top of every page.
- **The language** of the site and the admin: English or Dutch.
- **The site's address**. On Netlify it is found by itself; elsewhere, fill it in. It is used for links in search
  engines and when someone shares a page.
- **Remove the example series and texts**, so you start with an empty portfolio.

One click saves it all. You can change everything later under **Settings**.

## 7. Logging in by e-mail

With a password, everyone who knows it can edit, and commits are made in the name of the token's owner. To give
each editor their own login, and their name on every commit, send login links by e-mail. You need an SMTP account
to send mail, for example from your mail provider or a service such as Postmark, Resend or Mailgun.

| Key | Example |
|---|---|
| `SMTP_URL` | `smtps://user:password@smtp.example.com:465` |
| `MAIL_FROM` | `Portfolio <admin@example.com>` (optional; an address your SMTP account may send from) |
| `EDITORS` | `Ries Westerlaken <ries@example.com>, niels@example.com` (separated by commas) |
| `ADMIN_URL` | `https://admin.example.com`, the admin's address. Not needed on Netlify. |

An editor enters their address, receives a link that works once for 15 minutes, and stays logged in for 30 days.
Take someone out of `EDITORS` and restart (or redeploy) the admin, and their login stops working. You can set a
password and e-mail together; the login page then offers both. To try it without SMTP, set `SMTP_URL=log`: the
link is printed in the admin's log.

## All settings

These are set where the admin runs (Netlify's environment variables, Coolify's variables, `docker run -e`), never in
the repository. On Netlify, start a new deploy after changing them.

| Key | Needed | Meaning |
|---|---|---|
| `GITHUB_TOKEN` | always | The token from [step 5](#5-the-token-for-the-admin). |
| `GITHUB_REPO` | not on Netlify | The site repository as `owner/name`. Netlify passes it to the build. |
| `GITHUB_BRANCH` | no | The branch to save to. Default: `main`, or on Netlify the branch it builds. |
| `ADMIN_PASSWORD` | one login method | At least 12 characters. Shorter passwords are ignored. |
| `SMTP_URL`, `EDITORS`, `ADMIN_URL` | one login method | See [7. Logging in by e-mail](#7-logging-in-by-e-mail). `ADMIN_URL` is not needed on Netlify. |
| `MAIL_FROM` | no | Sender of the login mails. |
| `SESSION_SECRET` | no | Signs the login cookies. Without it a key is derived from the token, so a new token logs everyone out. |
| `ADMIN_ONLY` | no | Netlify only: `true` when the site runs elsewhere. |

The site's name, language and address are not here: they are settings in the admin, stored in
`content/_data/settings.json`.

## Try it on your computer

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

`npm run dev` starts the admin in **local mode**: it reads and writes the files on your computer and needs no login
or token. Changes appear in the running site within seconds. Commit and push them yourself when you are happy.

## Troubleshooting

| What you see | What to do |
|---|---|
| "The admin is not set up yet" on the login page | Add the settings it names. On Netlify, start a new deploy afterwards. |
| "GitHub refused the admin's token" | The token has expired or was deleted. Make a new one ([step 5](#5-the-token-for-the-admin)) and replace `GITHUB_TOKEN`. |
| "The site repository was not found" | The token was made for another repository, or `GITHUB_REPO` is wrong. |
| "The admin's token may not change this site" | Give the token **Contents: Read and write** (GitHub → the token → Edit). |
| No login mail arrives | Look in the spam folder and in the admin's log. Check `SMTP_URL`, and that `MAIL_FROM` is an address your SMTP account may send from. Only addresses in `EDITORS` get a mail. |
| "This link has expired or was already used" | Links work once, for 15 minutes. Ask for a new one. |
| A save does not show on the site | The site rebuilds after each save; that takes one or two minutes. Check the build log (Netlify's **Deploys**, or **Actions** on GitHub): the build stops when `npm run check` finds a broken link or a missing photo. |
| Netlify stopped building | The month's credits are used up. Wait for the next month, take a bigger plan, or move the site to GitHub Pages ([route 3](#3-site-on-github-pages-admin-on-netlify)). |
| Photos from the camera do not upload | Very old browsers cannot read HEIC. Export as JPEG and try again. |
