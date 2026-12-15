# Go-live: app.lasolasym.com

Preparation only. Do not merge, and do not change GitHub Pages settings, until the owner approves. Merging this branch is what publishes the custom domain.

The client owns `lasolasym.com`. The marketing site stays at `https://lasolasym.com`. This app is prepared for `https://app.lasolasym.com`. GitHub Pages allows one custom domain per repository. That is fine here: the site and the app are separate repositories, so each can have its own domain.

The published build uses a site-root base path. `EXPO_PUBLIC_BASE_PATH` still overrides that when a project-pages subpath is required. The preview stays `noindex`. Marketing URLs, including the estimate page, are built from `https://lasolasym.com` in `src/marketing.ts`. There are no outbound links to the marketing site in the app today.

## DNS

At the DNS host for `lasolasym.com`, add:

| Type | Name | Target |
| --- | --- | --- |
| CNAME | `app` | `grandpajackai.github.io` |

Leave the apex records for `lasolasym.com` on the marketing-site repository. Do not point the apex at this app.

## Pages steps, after approval

1. Confirm the `app` CNAME resolves to `grandpajackai.github.io`.
2. Merge the go-live pull request into `main`. That is the only step that publishes this change.
3. The workflow `.github/workflows/preview.yml` builds `preview-dist` at the site root, writes `CNAME` with `app.lasolasym.com`, and deploys that folder. GitHub Pages reads the `CNAME` file and sets this repository's custom domain. No Pages setting is changed before that deploy.
4. After the certificate is issued, turn on HTTPS for the domain in this repository's Pages settings.
5. Open `https://app.lasolasym.com` and confirm the preview still sends `noindex`.

## Rollback

1. Remove the custom domain from this repository's Pages settings.
2. Restore the project-pages build by setting `EXPO_PUBLIC_BASE_PATH=/las-olas-client-portal` on `npm run build:preview`, and stop writing `CNAME` in `scripts/prepare-preview.mjs`.
3. Push that revert to `main` so the workflow republishes `https://grandpajackai.github.io/las-olas-client-portal/`.
4. Remove the `app` CNAME at the DNS host if the hostname should stop pointing here.
