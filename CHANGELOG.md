# Changelog

## 0.1.0 (2026-12-02)

First public version, generalised from the portfolio of photographer Ries Westerlaken.

### Site

- Homepage layouts: archive by year, rows, masonry, grid, list.
- Series layouts: story, pairs, masonry, grid; per series or one default.
- Backgrounds: white, off-white, dark. Six typeface pairings, served from the site itself.
- Responsive WebP images, lightbox, Open Graph images, sitemap.
- English and Dutch interface texts.
- Works under a path prefix (GitHub Pages project sites).
- A check after every build for broken links, missing photos and unknown settings.

### Admin

- Series overview in site order, with covers; drag to reorder.
- Series editor for new and existing series: details, draft, layout with example pictures, photos in a grid
  with drag, captions, cover, remove, add many at once. Photos are resized in the browser and stripped of
  camera and location data.
- Settings with example pictures of every choice.
- Text pages in Keystatic.
- GitHub login; every save is one commit as the person logged in, rebuilt on top when someone else saved.
- Local mode for trying Lichtval and for development, without a login.

### Hosting

- Docker images for the site (nginx) and the admin (Node).
- GitHub Pages workflow.
- CI for site, admin and images; Dependabot with automatic merging of minor and patch updates.
