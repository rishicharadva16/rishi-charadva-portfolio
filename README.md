# Rishi Charadva — Portfolio & Admin CMS

Personal portfolio built with TanStack Start, React 19, TypeScript, and Tailwind CSS v4, featuring a password-protected Admin CMS at `/admin` that commits edits directly to GitHub so Vercel automatically redeploys.

---

## First-Time Setup (Before Pushing)

Because dependencies (`zod`, `@dnd-kit/*`) were added to `package.json` and images are served from `public/uploads/`, run these commands locally first:

```powershell
# 1. Install new dependencies
npm install

# 2. Copy existing portfolio images into public/uploads/
New-Item -ItemType Directory -Force -Path public/uploads
Copy-Item src/assets/profile.png public/uploads/profile.png
Copy-Item src/assets/project-1.jpg public/uploads/project-1.jpg
Copy-Item src/assets/project-2.jpg public/uploads/project-2.jpg
Copy-Item src/assets/project-3.jpg public/uploads/project-3.jpg

# 3. Verify lint and production build
npm run lint
npm run build
```

---

## Environment Variables (Vercel & Local)

Copy `.env.example` to `.env` for local development, and configure the same variables in your **Vercel Project Settings → Environment Variables**:

| Variable | Required | Description |
| --- | --- | --- |
| `GITHUB_TOKEN` | Production (Vercel) | Fine-grained GitHub Personal Access Token with **Contents: Read and write** on this repository only. Leave blank locally to read/write JSON & uploads directly on disk. |
| `GITHUB_REPO` | Production (Vercel) | Repository in `owner/repo` format: `rishicharadva16/rishi-charadva-portfolio`. |
| `GITHUB_BRANCH` | Optional | Target branch to read and commit to (defaults to `main`). |
| `ADMIN_PASSWORD` | Always | Password required to sign in at `/admin/login`. |
| `SESSION_SECRET` | Always | Long random secret (64+ characters) used to sign the `HttpOnly` admin session cookie. |
| `RESEND_API_KEY` | Optional (Contact form) | Resend API key for sending Contact form emails directly from the server (or set a Formspree URL in `/admin/contact`). |
| `CONTACT_TO_EMAIL` | Optional | Recipient email for Contact form messages (defaults to your email in `src/content/contact.json`). |

---

## Creating the GitHub Token

1. Go to **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens**.
2. Click **Generate new token**.
3. Give it a name (e.g. `rishi-portfolio-cms`) and set an expiration.
4. Under **Repository access**, select **Only select repositories** and choose `rishicharadva16/rishi-charadva-portfolio`.
5. Under **Permissions → Repository permissions**, set **Contents** to **Read and write**. Leave all other permissions as **No access**.
6. Click **Generate token**, copy it, and paste it into Vercel's `GITHUB_TOKEN` environment variable.

> Never commit `.env` or expose `GITHUB_TOKEN` in client code. All GitHub API requests run inside server functions only.

---

## Logging In to `/admin`

1. Visit `https://<your-domain>/admin` (or `http://localhost:8080/admin` locally).
2. You will be redirected to `/admin/login`.
3. Enter your `ADMIN_PASSWORD` and click **Sign In**.
4. A signed, `HttpOnly`, `SameSite=Lax` session cookie is set for 24 hours.

---

## How to Add a New Certificate

1. Log in at `/admin` and click **Certificates** in the sidebar.
2. Click **Add Certificate** (or click **Duplicate** on an existing card to start from one).
3. Fill in **Certificate Name**, **Issuer / Platform**, **Date**, **Certificate URL**, and optionally upload an image.
4. Watch the **Live Preview** on the right side of the modal — it renders using the exact public `CertificateCard` component.
5. Click **Save Changes** to update your local draft (autosaved in `localStorage`).
6. Click **Publish changes** in the top bar, review the summary of changes, and click **Confirm & Publish**.
7. The admin creates a single commit on `main`. Vercel automatically deploys the update in about a minute.

---

## Running Locally

```powershell
# Create .env with ADMIN_PASSWORD and SESSION_SECRET (leave GITHUB_TOKEN blank for disk mode)
Copy-Item .env.example .env

# Start dev server (http://localhost:8080)
npm run dev
```

When `GITHUB_TOKEN` is empty, `/admin` reads and writes `src/content/*.json`, `public/uploads/*`, and `public/rishi-charadva-resume.pdf` directly on your local disk so you can test edits without pushing to GitHub.
