# anishprakash — portfolio

Static site. No framework, no build step, no dependencies: three source files plus assets.

```
.
├── index.html            # content: the colonnade, the fresco, six chapters, the contact letter
├── styles.css            # parchment palette, manhwa panel grid, responsive rules
├── main.js               # scroll-driven colonnade, panel wipes, the engraved canvas figures
├── 404.html              # served by GitHub Pages / Cloudflare Pages for missing routes
├── .nojekyll             # tells GitHub Pages to serve files as-is
└── assets/
    ├── favicon.svg
    ├── laurel.svg        # wreath used for the chapter seals and nav monogram
    ├── meander-ink.svg   # Greek-key frieze (temple)
    ├── meander-paper.svg # Greek-key band (About)
    ├── drip.svg          # orange drip edge under About
    ├── name.webp         # your name with roses, recoloured to the site palette (transparent)
    ├── hand-adam.webp    # The Creation of Adam, Adam's hand only (Michelangelo, c. 1512, public domain)
    ├── hand-god.webp     # The Creation of Adam, God's hand only
    ├── og.png            # 1200×630 link preview (LinkedIn, WhatsApp, X)
    ├── fonts/            # Cinzel, Cormorant Garamond, IBM Plex Mono (.woff2, SIL Open Font License)
    └── docs/
        ├── Anish_Prakash_Resume.pdf
        ├── Anish_Prakash_CV.pdf
        └── Anish_Prakash_Cover_Letter.pdf
```

Every illustration (colonnade, scales, Colosseum, aqueduct, lighthouse, city gate, mosaic, Roman road, temple, triumphal arch) is drawn live in `<canvas>` by `main.js`. There are no image files to license, and the fonts are self-hosted, so the site makes no third-party requests.

Total cost of everything below: **₹0**.

---

## 0. Before you deploy (2 edits)

1. **Credly link.** In `index.html`, search for `YOUR-CREDLY-ID` and replace the whole URL with your public Credly profile, e.g. `https://www.credly.com/users/anish-prakash.1a2b3c4d`.
   To find it: credly.com → profile picture → *Settings* → make profile **Public** → open your profile and copy the URL.
   Until you do this, `main.js` hides the Credly row automatically, so the site never shows a dead link.

2. **Your final URL.** `index.html` has three lines that point at `https://anishprakash.github.io/` (`canonical`, `og:url`, `og:image`). If you end up on a custom domain (section 3), find-and-replace that string with the new one, e.g. `https://anishprakash.is-a.dev/`. Link previews on LinkedIn need the absolute URL to be right.

To update the résumé / CV / cover letter later, overwrite the files in `assets/docs/` keeping the same names, then commit and push.

---

## 0.5 Contact settings

Every "Contact me" button opens a small letter with your address and a pre-written message, and sends visitors on to Gmail, Outlook or their own mail app with everything filled in. To change the address, subject or message, edit the `CONTACT` block near the top of `main.js` (`to`, `subject`, `body`). The address is assembled from two halves there, which also keeps simple spam scrapers from reading it.

---

## 1. Preview locally

Any static server works. Opening `index.html` by double-click also works, but a server matches production.

```bash
cd portfolio
python3 -m http.server 8000
# open http://localhost:8000
```

---

## 2. Host it free on GitHub Pages (recommended)

You get `https://anishprakash.github.io` with HTTPS, a CDN and auto-deploy on every push.

### 2.1 Create the repo

The repo **must** be named exactly `<username>.github.io`:

1. github.com → **New repository**
2. Name: `AnishPrakash.github.io` · Public · no README (you already have one) → **Create**

### 2.2 Push the site

```bash
cd portfolio
git init
git add .
git commit -m "Portfolio v1"
git branch -M main
git remote add origin https://github.com/AnishPrakash/AnishPrakash.github.io.git
git push -u origin main
```

### 2.3 Turn on Pages

Repo → **Settings** → **Pages**
- *Source*: **Deploy from a branch**
- *Branch*: `main` · folder `/ (root)` → **Save**

Wait 1–2 minutes, then open `https://anishprakash.github.io`. The *Actions* tab shows each deploy (`pages build and deployment`); a green tick means it's live.

### 2.4 Updating

```bash
git add .
git commit -m "Update projects"
git push
```
Live within a minute or two. Hard-refresh (Ctrl/Cmd + Shift + R) if you still see the old version.

---

## 3. Get a custom domain for free

Pick **one**. Option A is free forever; option B is a real top-level domain, free for the first year only.

### Option A — `anishprakash.is-a.dev` (free, no expiry)

[is-a.dev](https://github.com/is-a-dev/register) gives developers free subdomains through a pull request. Rules change occasionally, so skim [docs.is-a.dev](https://docs.is-a.dev) first.

1. Make sure the GitHub Pages site from section 2 is **already live** — reviewers check that the site exists.
2. Fork `github.com/is-a-dev/register`.
3. In your fork, create `domains/anishprakash.json`:
   ```json
   {
     "owner": {
       "username": "AnishPrakash",
       "email": "anish1.prakash@gmail.com"
     },
     "records": {
       "CNAME": "anishprakash.github.io"
     }
   }
   ```
4. Commit, open a pull request to `is-a-dev/register`, and fill in the PR template (include the link to your live site).
5. After it's merged, DNS can take up to 24 hours to propagate. Then do **section 4**, using `anishprakash.is-a.dev` as the custom domain.

### Option B — a real domain via the GitHub Student Developer Pack (free for 1 year)

You're a VIT student, so you qualify.

1. Apply at [education.github.com/pack](https://education.github.com/pack) with your VIT email and student ID. Approval takes from a few hours to a few days.
2. Once approved, the pack page lists the current domain offers. At the time of writing these include:
   - **Namecheap** — one `.me` domain free for 1 year (e.g. `anishprakash.me`)
   - **Name.com** — one domain free for 1 year from a list that includes `.dev`, `.app`, `.engineer`, `.software`, `.systems` (e.g. `anishprakash.dev`)
   - **.TECH** — one `.tech` domain free for 1 year

   Offers change, so check the pack page itself. **Renewal after year 1 is paid** at the registrar's normal price; set a reminder or switch to option A before it lapses.
3. Claim the domain through the link on the pack page (not the registrar's homepage, or you'll be charged).
4. In the registrar's DNS panel (Namecheap: *Domain List → Manage → Advanced DNS*; Name.com: *Manage DNS Records*), delete any default parking records and add:

   | Type  | Host / Name | Value                    |
   |-------|-------------|--------------------------|
   | A     | `@`         | `185.199.108.153`        |
   | A     | `@`         | `185.199.109.153`        |
   | A     | `@`         | `185.199.110.153`        |
   | A     | `@`         | `185.199.111.153`        |
   | AAAA  | `@`         | `2606:50c0:8000::153`    |
   | AAAA  | `@`         | `2606:50c0:8001::153`    |
   | AAAA  | `@`         | `2606:50c0:8002::153`    |
   | AAAA  | `@`         | `2606:50c0:8003::153`    |
   | CNAME | `www`       | `anishprakash.github.io.`|

   You don't need to buy the registrar's SSL certificate; GitHub issues one for free (section 4).
5. Do **section 4** with your apex domain (e.g. `anishprakash.dev`). `www.` will redirect to it automatically.

Note: `.dev` and `.app` are HTTPS-only by browser policy. That's fine here; just don't try to view them before the certificate is issued.

---

## 4. Connect the domain to GitHub Pages

1. **Verify the domain first** (prevents anyone else from claiming it on GitHub). Your GitHub profile → **Settings** → **Pages** → **Add a domain** → enter the domain → GitHub shows a TXT record like `_github-pages-challenge-AnishPrakash` → add it in your DNS panel → **Verify**.
   - For an is-a.dev subdomain you can skip this step. The TXT record lives on a separate sub-subdomain, which needs its own PR; see [docs.is-a.dev](https://docs.is-a.dev) if you want it.
2. Repo → **Settings** → **Pages** → **Custom domain** → enter `anishprakash.is-a.dev` (or `anishprakash.dev`) → **Save**.
   GitHub commits a `CNAME` file to the repo. Run `git pull` locally so you don't overwrite it on the next push.
3. Wait for the DNS check to pass (minutes to a few hours), then tick **Enforce HTTPS**. If the box is greyed out, the certificate is still being issued; check back in 15–60 minutes.
4. Do the find-and-replace from section 0, step 2, then commit and push.

Check DNS from your terminal:
```bash
dig anishprakash.is-a.dev +short      # should end in anishprakash.github.io / 185.199.x.153
nslookup anishprakash.dev
```

---

## 5. Alternative host: Cloudflare Pages (also free)

Use this instead of GitHub Pages if you want analytics or preview URLs for each branch.

1. Push the code to any GitHub repo (it doesn't need the `.github.io` name).
2. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → choose the repo.
3. Build settings: *Framework preset* **None**, *Build command* empty, *Build output directory* `/`.
4. **Save and Deploy** → live at `<project>.pages.dev`.
5. Custom domain: project → **Custom domains** → **Set up a domain**.
   - Registrar domain: Cloudflare shows a CNAME to add (or offers to move the domain's DNS to Cloudflare, which is free).
   - is-a.dev: set `"CNAME": "<project>.pages.dev"` in your JSON file instead of the GitHub one.
6. Optional: **Web Analytics** → enable for the project (free, cookie-less).

---

## 6. After launch

- **Test the link preview**: paste the URL into [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) and hit *Inspect*; this also refreshes LinkedIn's cache after changes.
- Put the URL on your GitHub profile (*Edit profile → Website*), LinkedIn (*Contact info → Website*), résumé header and Credly profile.
- **Google Search** (optional): [search.google.com/search-console](https://search.google.com/search-console) → add the URL-prefix property → verify with the HTML-tag method (paste the `<meta>` tag into `<head>` of `index.html`, push, click Verify).
- Users with *reduce motion* turned on in their OS get still frames instead of animation (the colonnade still follows the scroll). That's deliberate.

---

## 7. Troubleshooting

| Symptom | Fix |
|---|---|
| 404 at `anishprakash.github.io` | Repo name must be exactly `AnishPrakash.github.io`; Pages source must be `main` / root; wait for the Actions run to finish. |
| CSS/JS/fonts not loading on the live site | File names are case-sensitive on the server. Keep `styles.css`, `main.js` and `assets/` (including `assets/fonts/`) exactly as they are. |
| Custom domain resets after a push | You pushed without the `CNAME` file GitHub created. `git pull`, or create `CNAME` containing just the domain and commit it. |
| "Enforce HTTPS" unavailable | DNS not propagated or certificate pending. Remove and re-add the custom domain to retrigger issuance if it's still stuck after 24 h. |
| Old version still showing | Hard-refresh. GitHub Pages caches for about 10 minutes. |
| PDF opens as a download instead of in the tab | That's the visitor's browser setting; nothing to fix on the site. |
