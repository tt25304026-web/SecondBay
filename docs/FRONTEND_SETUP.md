# Frontend setup and Bootstrap notes

## What this project uses

- Bootstrap 5.3.3 CSS for common buttons, form controls, cards, and badges.
- The project's `frontend/styles/styles.css` for the SecondBay color palette, page layouts, product art, and responsive details.
- Plain JavaScript for the demo interactions. Bootstrap's JavaScript bundle is not needed because dialogs use the browser's native `<dialog>` element.

Angular was not added to the SecondBay app: these pages are a small static HTML/CSS/JavaScript demo and do not currently need Angular's build tooling.

## Angular CLI for future work

Angular CLI 22.3.2 is installed globally for future Angular projects. It is not a dependency of SecondBay, and no Angular files or build steps were added to this app. Angular is a frontend framework; it does not replace or implement a backend.

The global installation command was:

```powershell
npm install --global @angular/cli
```

To scaffold a separate Angular frontend later, run `ng new <project-name>` outside this static app's current structure. The existing SecondBay frontend continues to use Bootstrap and plain JavaScript.

## How Bootstrap was added

Bootstrap 5.3.3 is installed as a local npm dependency and loaded from `node_modules` by both `frontend/pages/index.html` and `frontend/pages/login.html`. The pages do not rely on an external CDN at runtime.

The Bootstrap stylesheet is placed before `../styles/styles.css`, so project-specific styles can refine the default Bootstrap appearance. The pages use Bootstrap classes such as `btn`, `form-control`, `form-select`, `card`, and `badge`.

## Installation process

Node.js LTS and npm were installed with `winget`:

```powershell
winget install --id OpenJS.NodeJS.LTS --exact
```

After installation, reopen PowerShell and confirm `node --version` and `npm --version` work. Then, from `C:\SecondBay`, Bootstrap was added with:

```powershell
npm install bootstrap@5.3.3
```

The dependency is recorded in `package.json` and `package-lock.json`. On another machine, install Node.js LTS first, then restore the project dependencies with:

```powershell
npm ci
```

The Bootstrap stylesheet is referenced using `../../node_modules/bootstrap/dist/css/bootstrap.min.css`. Keep the project's `../styles/styles.css` link after Bootstrap. The application does not currently use Bootstrap JavaScript, so do not add the Bootstrap JS bundle unless a Bootstrap JavaScript component is introduced.

## Schema pages

- `index.html` presents `categories`, `products`, and `favorites`.
- `profile.html` presents `users`, `user_addresses`, the signed-in user's `products`, and `reviews`.
- `orders.html` presents `orders` and `order_status_history`.
- `messages.html` presents `conversations` and `messages`.
- `reports.html` presents `reports` for the seeded demo administrator (`admin@secondbay.test`).

These pages use sample values matching `database/seed.sql`. Until the backend is connected, profile edits, addresses, messages, and report responses are stored in browser `localStorage`; they do not update MySQL.

## Running the demo

From PowerShell, start a static server at the project root:

```powershell
cd C:\SecondBay
python -m http.server 8000
```

Open `http://localhost:8000/frontend/pages/login.html` and sign in with any non-empty email address and password. The seeded demo accounts are `buyer@secondbay.test`, `seller@secondbay.test`, and `admin@secondbay.test`; any non-empty password works in the frontend demo. After login, use the profile menu to open orders and messages. The reports screen is shown only for the demo admin account.

Stop the server with `Ctrl+C`. The login and marketplace interactions are demo-only and store state in browser storage; they are not connected to production authentication, MySQL, payments, or order processing.
