# Lichtval

**An open source photo portfolio for photographers who work in series.**

Lichtval (Dutch for "fall of light") is a fast, quiet website for your photo series, with an admin made for
photographers: drop in a whole series at once, drag photos into order, pick a cover, write a caption, publish.
Your photos and texts stay plain files in your own GitHub repository. No database, no subscription, no trackers.

![The demo site: series on the homepage](docs/images/site.webp)

![The series editor in the admin](docs/images/admin.webp)

## Features

**The site**

- Built around series: a homepage with all your work, a page per series, a lightbox for every photo.
- Five homepage layouts (archive by year, rows, masonry, grid, list) and four series layouts (story, pairs,
  masonry, grid), each series can have its own.
- Three backgrounds and six typeface pairings, all served from your own site.
- Responsive WebP images in five sizes, uncropped where it matters, with lazy loading.
- Static HTML: fast, cheap to host, nothing to hack. Works on GitHub Pages, any static host, or Docker.
- English and Dutch out of the box.

**The admin**

- A series editor: year, title, description, draft, layout (with example pictures), and photos in a grid you
  can drag. Captions, "make cover", remove, and add many photos at once.
- Photos are resized to 2000 px in your browser before uploading. Camera and GPS data are removed.
- Photos keep their own file name (`content/images/<series>/<name>.jpg`), so the repository stays readable.
- One overview of all series in site order, to reorder by dragging.
- Settings with example pictures of every choice, including the site's language and address.
- A welcome screen on the first login: your name, language, and away with the examples.
- Text pages (such as "About") in Markdown, with a preview and a place in the menu.
- Editors log in with a password or a link by e-mail. They need no GitHub account.
- Every save is one commit, with the editor as author. If two people save at the same moment, the second
  change is rebuilt on top of the first.

## How it works

```
You ──► admin (Astro) ──► GitHub: one commit per save ──► your host rebuilds the site (Eleventy)
                                                                         │
                                                                         ▼
                                                              static HTML, images, fonts
```

| Folder | What |
|---|---|
| `content/` | Your series, pages, photos, settings and order. The only folder you change. |
| `theme/` | The Eleventy theme: layouts, CSS, translations. |
| `admin/` | The admin: a small Astro server with its own login. Runs on Netlify or in Docker. |
| `scripts/` | Checks after the build, the Netlify build, image pruning, the preview pictures for the admin. |
| `netlify.toml` | How Netlify builds the site and the admin. |

Content and code are separate, so updating Lichtval never touches your photos or texts.

## Try it

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
git clone https://github.com/nwesterlaken/lichtval.git my-portfolio
cd my-portfolio
npm install
npm start                    # the site on http://localhost:8080
```

In a second terminal, the admin in local mode (it edits the files on your computer, no login needed):

```sh
cd admin
npm install
npm run dev                  # the admin on http://localhost:4321
```

## Put it online

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/nwesterlaken/lichtval)

No terminal needed. In short:

1. **Copy and host it.** The button above puts the site and the admin (at `/admin`) on Netlify in one go.
2. **Make one GitHub token** with access to only your site repository (Contents: Read and write), and add it with
   a password in Netlify's environment variables. The admin's login page tells you what is missing.
3. **Log in** and fill in the welcome screen: your name, language, and whether to remove the examples.

Where it can run:

| | Site | Admin | Costs |
|---|---|---|---|
| Everything on Netlify | Netlify | Netlify | Free for about 20 saves a month (Netlify's credits) |
| Pages + Netlify | GitHub Pages | Netlify | Free, any number of saves |
| Your own server | Docker (nginx) | Docker (Node) | Your server, e.g. with Coolify |

The full guide, for each of these, is in [docs/setup.md](docs/setup.md).

## Development

```sh
npm run build && npm run check      # the site, then a check for broken links and missing photos
cd admin && npm test                # admin tests, against a mock GitHub API
cd admin && npm run mock-github     # a fake GitHub on :4999, to run the online admin without a token
node scripts/make-previews.mjs      # remake the admin's example pictures (needs Playwright)
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for how the parts fit together and what to keep in mind.

## Principles

- **Series first.** Photographers think in series and pictures, not in fields and files.
- **Your files, your repository.** Plain Markdown, JSON and JPEG, with full history in git.
- **Private by default.** No trackers, no third-party fonts on the site, location data removed on upload.
- **Calm.** The photos are the design; the site stays out of their way.

## Roadmap

- Image storage outside git for very large portfolios.
- More layouts; a page for news or exhibitions; print enquiries.
- Optionally, "log in with GitHub" next to the password and e-mail login.

Done: own login by password or e-mail link and a pages editor (0.2); everything set up in the admin, and
the admin on Netlify (0.3).

## Credits

Lichtval started as the portfolio of photographer [Ries Westerlaken](https://rieswesterlaken.nl) and was
generalised so anyone can use it. The demo photos are generated abstract images, free to use.

Built with [Eleventy](https://www.11ty.dev), [Astro](https://astro.build), [markdown-it](https://github.com/markdown-it/markdown-it),
[Nodemailer](https://nodemailer.com) and [sharp](https://sharp.pixelplumbing.com). Typefaces from [Fontsource](https://fontsource.org).

## License

[MIT](LICENSE)
