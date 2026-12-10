# Vikunja QA suite

Tests for Vikunja 2.8.0, run locally in Docker.

**Status:** 20 selected cases are automated (see the [test plan](<Test Plan Vikunja Task Management Application.docx>)). `Manual_Test_Cases_Vikunja.xlsx` holds 78 manual cases, 77 of them executed (72 Pass, 5 Fail) and 1 marked N/A, and the defect log; screenshot evidence is in `evidence/`. The [GitHub Actions workflow](https://github.com/nithindante/Vikunja-Test/actions/runs/48483593360) has run on GitHub: the type-check passed and the test step failed, which is expected while DEF-001 is open (see Known failures). Performance work is not done yet.

## Run

Needs Docker (running, usable without `sudo`), Node.js 20 or newer, and a free port 3456.

```sh
npm ci
npx playwright install --with-deps   # may ask for your sudo password on Linux
npm test
```

`npm test` starts Vikunja with `docker compose up` and stops it afterwards. The database is held in memory, so every start is empty.

| Command | Purpose |
|---|---|
| `npx playwright test tests/ui/search.spec.ts` | Run one file |
| `npx playwright test -g "SRCH-001"` | Run tests whose title matches |
| `npm run test:api` / `npm run test:ui` | Run one level |
| `npm run test:smoke` | Run the `@smoke` set |
| `npx playwright test --project=ui --headed` | Watch the browser |
| `npm run typecheck` | Type-check the TypeScript |
| `npm run report` | Open the HTML report |

API docs, while the server is running (`docker compose up`): http://localhost:3456/api/v1/docs

## Known failures

AUTH-001 and AUTH-011 fail because of DEF-001 (see the Defect Log), so a full run, including CI, is red
until that defect is fixed. Any other failure is new.

## CI

`.github/workflows/tests.yml` runs the type-check and the whole suite on pushes and pull requests to `main`,
or manually from the Actions tab. The HTML report, traces and JUnit file are in the `test-report` artifact.
