# PointTest — Web Link & Button Tester

**Crawl a website, validate links, and safely test buttons — get a clear report of what works and what does not.**

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-16-000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![Playwright](https://img.shields.io/badge/Playwright-automation-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](./LICENSE)

</div>

---

## Features

- **Same-origin crawl** — discovers up to 30 pages (depth 3) on your domain
- **Link checks** — HTTP status, redirects, and errors for every anchor
- **Button probing** — clicks safe controls; skips destructive actions (logout, pay, delete, password forms)
- **Live progress** — poll scan status while Playwright runs
- **Export** — download findings as JSON

## Authorization

Only scan websites **you own** or have **written permission** to test. Unauthorized scanning may violate law and terms of service.

## Quick start

### Prerequisites

- Node.js 20+
- npm 10+

### Install

```bash
git clone https://github.com/daker52/PointTest.git
cd PointTest
npm install
npx playwright install chromium
```

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), enter a URL, and click **Start scan**.

### Production

```bash
npm run build
npm start
```

> Playwright requires a Node.js server (not Edge/serverless) for scan execution.

## How it works

```mermaid
flowchart LR
    UI[Next.js UI] --> API[POST /api/scan]
    API --> PW[Playwright Chromium]
    PW --> Crawl[BFS crawl]
    Crawl --> Links[Link validation]
    Crawl --> Buttons[Safe button clicks]
    Links --> Store[.data/scans JSON]
    Buttons --> Store
    UI --> Poll[GET /api/scan/id]
    Poll --> Store
```

| Step | Description |
|------|-------------|
| 1 | Normalize and validate the start URL |
| 2 | BFS crawl same-origin pages (limits apply) |
| 3 | For each page: `GET` each link, probe safe buttons |
| 4 | Persist results to `.data/scans/{id}.json` |
| 5 | UI polls until `done` or `failed` |

## Configuration

Defaults in [`src/lib/scanner/types.ts`](src/lib/scanner/types.ts):

| Setting | Default |
|---------|---------|
| `maxPages` | 30 |
| `maxDepth` | 3 |
| `pageTimeoutMs` | 15s |
| `maxRuntimeMs` | 5 min |
| `maxButtonsPerPage` | 15 |

## API

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/scan` | Body `{ "url": "https://example.com" }` → `{ "scanId" }` |
| `GET` | `/api/scan/{id}` | Full scan record with findings |

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for planned features (auth scans, schedules, PDF export).

## Maintainer

**daker52** — [GitHub](https://github.com/daker52)

## License

MIT — see [LICENSE](./LICENSE).
