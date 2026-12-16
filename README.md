# Personal Website

[ajaybenno.com](https://ajaybenno.com/) is a static site built with HTML, CSS, and JavaScript.

## Deployment

GitHub Pages automatically publishes the repository root (`/`) on `master`.
The [Pages settings](https://github.com/AjayBenno/ajaybenno.github.io/settings/pages)
use **Deploy from a branch** with **Enforce HTTPS** enabled. There is no local
build step or custom deployment workflow.

1. Edit [index.html](index.html) for the homepage, [career.js](career.js) for
   the work history and timeline, or [scenes.js](scenes.js) for illustrations.
   The card styles are in [style.css](style.css) and [theme.js](theme.js)
   remembers the visitor’s light or dark mode preference.
2. Preview from the repository root with `python3 -m http.server 8000 --bind 127.0.0.1`
   and open [localhost:8000](http://localhost:8000/).
3. Push the committed changes to `origin/master` or merge a pull request into
   `master`. This triggers publication to production.
4. Check the latest Pages build with the GitHub CLI, then verify the changed
   page or asset on [the live site](https://ajaybenno.com/).

   ```sh
   gh api repos/AjayBenno/ajaybenno.github.io/pages/builds/latest --jq '{status, commit, error}'
   ```

   Look for `built` and the expected commit on `master`. If the build failed,
   check the error message. To roll back, revert the offending commit on
   `master` and push the revert.

## Domain and HTTPS

Cloudflare hosts DNS for `ajaybenno.com` and proxies requests to GitHub Pages.
Keep [CNAME](CNAME) set to `ajaybenno.com` to match the Pages custom domain.
Manage DNS records in Cloudflare. Routine content updates need no DNS changes.

In Cloudflare, `www` is a **proxied CNAME** pointing to `ajaybenno.github.io`.
Both HTTP and HTTPS requests to `www.ajaybenno.com` redirect permanently to
`https://ajaybenno.com/`, preserving the path and query string. The bare HTTP
domain and `https://ajaybenno.github.io/` also redirect to the HTTPS site.

Run `curl -IL https://www.ajaybenno.com/` to check for a 301 redirect followed
by a 200 response. With proxying enabled, DNS queries return Cloudflare IP
addresses for `www`.

Cloudflare rewrites the email link for spam protection, so the live HTML can
differ from the checked-in file even after a successful deployment.
