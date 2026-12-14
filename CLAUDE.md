# QInsight internal apps

Shared instructions for anyone (person or AI) changing this repository.

## What this is
QInsight's internal workflow app: timesheet, leave and comp-off, claims, admin/HR and accounts
portals, HelpDesk, leadership dashboard, orders, training and consultancy.

- Frontend: plain HTML, CSS and JavaScript. No framework, package.json or build step.
- Hosting: GitHub Pages from `main`. Treat a merge to `main` as a production release.
- Backend: Google Apps Script over Google Sheets. **Its source is not in this repository.**
  A change that needs a new or altered backend action cannot be finished from here alone.
- This repository is **public**. Never commit passwords, keys, tokens, bank details or personal data.

## Working rules (from the HelpDesk user guide)
- Ask clarifying questions first, with suggested defaults. Build nothing until the requester says "Let's Go".
- One change per CR, named like `QC-2 / CR-005`. A CR must not change other modules.
- Work on a branch and open a pull request. Do not push straight to `main`.
- After changing any app file, bump `VERSION` in `sw.js`.
- If you add a file the employee app needs offline, add it to `SHELL` in `sw.js`.
- After release, record it in HelpDesk under Overview, Releases (date, module, version, CR, change).

## Module codes
The library in `helpdesk.html` (`var LIB`) holds the codes: QT Timesheet, QL Leave and comp-off,
QC Claims, QA Admin/HR, QN Notifications, QX Common, HD HelpDesk, OA Order Acknowledgement,
WO Work Orders, TK Worksheets and tasks, DR Delivery and reports, AN Analytics, TR Training,
CE Certification.

Its `live` flags and `modules.html` still list OA and TR as planned, although code for both is here.
Confirm what is actually released before relying on either list.

## Files
- `index.html`: employee app (shell, timesheet, `api()` and the `window.QTS` bridge)
- `claims.js`, `orders.js`, `training.js`, `consult.js`, `todo.js`: employee app tabs
- `admin.html`, `accounts.html`, `leadership.html`, `helpdesk.html`: portals
- `review.html`, `leave.html`, `compoff.html`: approval pages
- `enrol.html`, `trainer.html`, `feedback.html`, `verify.html`, `c2-*.html` with `tr-pub.js`: public-facing pages
- `loader.js`: loading animation, refresh button, HelpDesk button
- `config.js`: backend URL. `sw.js`: offline cache.

## Code conventions
- Each script is wrapped in a function and written in the existing style (`var`, `function`).
- Backend calls are `POST` with `Content-Type: text/plain` and a JSON body containing `action`.
  Keep this content type; it avoids a browser preflight request that Apps Script cannot answer.
- Tab modules call the backend through `QTS.api(action, { args: ... })`.
- Escape any user or server text with `esc()` before putting it in `innerHTML`.
- The server decides who may see what. Hiding something on screen is not access control.

## Checking a change
There are no automated tests. At minimum run `node --check` on each changed `.js` file, then open
the affected page and try the real case. Do not create or alter live records while testing.
