# Little Bookshop

A beginner-friendly React + Vite bookstore UI demonstration. The app has a shared login, customer-only public registration, customer browsing/favorites/profile pages, and admin catalogue/category/inventory screens.

## What this project is (and is not)

This starter is a **frontend-only UI demo**. It follows that constraint instead of connecting to Supabase: there is no database schema, Supabase Auth, `profiles` table, or Row Level Security (RLS) policy in this repository. A browser-only app cannot establish a trusted role or securely authorize writes. `RoleRoute` demonstrates navigation and screen states only; it is not a security boundary.

The demo's seeded admin login is intentionally visible so you can preview the dashboard. Do not reuse it, or any demo password, for a real account.

## Run locally

1. Install Node.js (LTS).
2. In this folder, run `npm install`.
3. Run `npm run dev`, then open the local address printed by Vite.
4. Run `npm run build` to create the production bundle.

## Try the demo

Both roles use the same login page:

- Admin: `admin@littlebookshop.demo` / `bookshop-demo`
- Customer: `jane@littlebookshop.demo` / any non-empty password
- Or create a customer account using **Create an account**. Public sign-up has no role selector and can only create customer demo accounts.

The password reset form, account profiles, favorites, catalogue and categories are browser-local demos. Use the navigation to visit the customer bookshelf or the admin dashboard. Admin catalogue actions include adding, editing, archiving/restoring books, editing stock, and managing categories.

Sign-up always creates a customer demo account; there is no role selector. The password recovery screens demonstrate form states only and do not send email or change a password.

## Beginner architecture tour

- `src/main.jsx` starts React and the router.
- `src/context/AuthContext.jsx` shares the current demo session across the UI.
- `src/services/authService.js` contains simulated sign-in, customer sign-up, sign-out and password recovery.
- `src/services/bookApi.js` optionally searches the public Open Library Search API.
- `src/data/demoData.js` holds the starter catalogue and safe browser-storage helpers.
- `src/components/Layout.jsx` defines shared navigation and the `RoleRoute` UI gate.
- `src/App.jsx` contains the pages and small reusable UI patterns.
- `src/styles.css` provides the responsive, plain-CSS design.

## Beginner walkthrough: project phases

1. **Inspect the structure:** `src/App.jsx` defines the pages; reusable navigation and route gating live in `src/components/Layout.jsx`.
2. **Choose the demo boundary:** no Supabase schema or RLS is configured because this project is required to remain frontend-only. The sample catalogue and categories come from `src/data/demoData.js`.
3. **Explore the simulated auth flow:** `authService.js` stores demo sessions in browser storage, while `AuthContext.jsx` shares the current session with the app. Public registration only creates customers.
4. **Try the role-based screens:** the shared login routes the seeded admin to the dashboard and customers to the bookstore. `RoleRoute` shows a denial screen for the wrong role.
5. **Try admin catalogue tools:** the admin pages add/edit/archive books, manage categories, and adjust stock. Changes remain in this browser.
6. **Try customer features:** customers can browse and search the shop, view book details, save favorites, and edit a demo profile. Open Library search is an optional public network request.
7. **Build and verify:** run `npm run build`; for manual checks, try both seeded logins, customer sign-up, wrong-role URLs, and Open Library search.
8. **Share through GitHub:** follow the steps below after creating an empty repository.

## GitHub setup

1. Create a new, empty repository on GitHub (do not initialize it with another README).
2. From this project folder, run the following in PowerShell, replacing the URL with your repository's URL:

   ```powershell
   git init
   git add .
   git commit -m "Create Little Bookshop demo"
   git branch -M main
   git remote add origin https://github.com/YOUR-USER/little-bookshop.git
   git push -u origin main
   ```

3. Future updates can be sent with `git add .`, `git commit -m "Describe your change"`, and `git push`.

Vite's development server is for local work. Deploying to a static host publishes the same **insecure demo**; it does not add authentication, a database, or server-side authorization.

## Security: important limits

Demo sessions, customer sign-ups, favorites, profiles, and catalogue data live in browser storage and can be read or changed by anyone using developer tools. A visitor can also modify the UI or bypass its route checks. As a result:

- Never put real users, passwords, private data, or production catalogue records in this demo.
- Never trust a role supplied by the browser to authorize a database write.
- Never put a Supabase service-role key or other server secret in frontend code.
- The requested “trusted profile role” and database permissions cannot be implemented securely in a frontend-only app. A real deployment needs a trusted authentication/backend design, privately provisioned admin accounts, and database-enforced permissions (such as carefully tested RLS if Supabase is selected).

Open Library discovery is optional, public, and separate from the shop's sample catalogue. Network failures are surfaced in the discovery page.
