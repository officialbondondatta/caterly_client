# Caterly Client

Caterly is a catering booking platform for Dhaka. Customers compare fixed-price catering packages and book them for weddings, birthdays and office events, catering managers run the events, and an admin manages the platform.

This repository is the Next.js frontend. It also handles login with BetterAuth and starts Stripe checkout. The REST API lives in [caterly_server](https://github.com/officialbondondatta/caterly_server).

## Live links

- **Website:** https://caterly-bondon.vercel.app
- **API:** https://caterly-server-beta.vercel.app

## Stack

- Next.js 16 (App Router) with React 19 and TypeScript
- Tailwind CSS v4, Base UI and lucide-react icons
- BetterAuth with the MongoDB adapter, email and password plus Google login, and the JWT plugin
- Motion for animations, sonner for toasts, Recharts for charts
- Stripe Checkout for payments
- Cloudinary for image uploads (signed by the server)
- next-themes for light and dark mode

## npm packages

| Package | Used for |
| --- | --- |
| `next`, `react`, `react-dom` | App Router pages, server components and route handlers |
| `better-auth`, `@better-auth/mongo-adapter`, `mongodb` | Login, Google sign-in, sessions and JWTs, stored in MongoDB |
| `stripe` | Creating Stripe Checkout sessions |
| `@base-ui/react`, `shadcn`, `class-variance-authority`, `cn`, `tw-animate-css` | Dialogs, menus and button variants |
| `lucide-react` | Icons |
| `motion` | Animations on the home page and dashboards |
| `recharts` | Dashboard charts |
| `sonner` | Toast notifications |
| `next-themes` | Light and dark mode |
| `server-only` | Keeps server code such as the MongoDB client out of the browser |
| `tailwindcss`, `@tailwindcss/postcss` | Styling (dev) |
| `typescript`, `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss` | Type checking, linting and formatting (dev) |

## Features

### Public pages

- **Pages:** Home, Packages, Package details, About, Contact, Login, Register, and a custom 404.
- **Packages page:** search, a category filter, a price range and sorting, all run on the server. Filters live in the URL, so any result can be shared or bookmarked.
- **Package details:** photo gallery, menu by course, caterer information, reviews and similar packages.
- **Booking form:** the total (price per person x guests) is quoted by the server as you change the guest count, and the booking uses the same calculation.

### Dashboards

- **Customer:** overview with total, pending, confirmed and completed bookings, amount paid, charts and recent bookings; bookings with status tabs, booking details with a progress tracker, pay after the event, leave a review, cancel a pending booking, payment history and profile.
- **Catering manager:**
  - Packages with photos and menus.
  - Booking requests to accept or decline with a reason, and events to move from Confirmed to Completed.
  - Overview with packages, booking requests, confirmed and completed events, revenue received and events awaiting payment.
  - Payments with transaction details, and a business profile.
- **Admin:**
  - Overview with revenue, booking and sign-up charts.
  - Catering managers and customers, with role changes and account activation.
  - All bookings with filters by status, caterer, payment status and event date, booking details, and cancelling reported or fraudulent bookings with a reason.
  - Transactions with details for each payment.
  - Package moderation: edit, feature, hide or remove.
  - Categories and review moderation.

### Across the app

- **Caterly Assistant:** a chat that recommends packages from the live list and explains booking and payment. A logged-in customer can also ask about their own bookings. It is powered by Gemini through the API.
- **Notifications:** sent at each booking and payment step.
- **Feedback:** confirmation dialogs before destructive actions, toasts, loading states, and forbidden and error pages.
- **Responsive layout** from 320px phones up, with light and dark themes.

## How login works

1. BetterAuth runs inside this app at `/api/auth` and stores users and sessions in MongoDB, in the same database the API uses.
2. Every new account is a Customer. Only an admin can make someone a catering manager or an admin.
3. For API calls, the app asks BetterAuth for a short-lived JWT and sends it as `Authorization: Bearer <token>`.
4. The Express server verifies the token against this app's JWKS (`/api/auth/jwks`) and checks the role on every request.
5. Sessions are stored in cookies, so refreshing a private page keeps you logged in. `proxy.ts` sends visitors without a session cookie to the login page.
6. Dashboard layouts check the session and role on the server. A wrong role gets the forbidden page.

## How payment works

1. When a booking is marked Completed, the customer sees a Pay button.
2. The button posts to `/api/checkout_sessions`. That route loads the booking from the API, so the amount always comes from the server, and it creates a Stripe Checkout session.
3. After paying, Stripe sends the customer to `/payment/success`. The API checks the session with Stripe, records the payment with a unique transaction id, and marks the booking Paid.
4. No webhook is needed.

Test card: `4242 4242 4242 4242`, any future date, any CVC.

## Run locally

Start [caterly_server](https://github.com/officialbondondatta/caterly_server) first. It runs on http://localhost:5050.

```bash
npm install
cp .env.example .env   # fill in the values
npm run dev
```

Open http://localhost:3000.

The server's `npm run seed` creates categories, demo caterers, packages, customers and booking history. To get an admin, register an account and set its `role` to `Admin` in the `user` collection. After that, admins are managed from the dashboard.

## Environment variables

| Name | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | yes | Random secret, for example from `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | yes | URL of this app, such as `http://localhost:3000` |
| `MONGODB_URI` | yes | MongoDB connection string |
| `MONGODB_DB` | yes | Database name, the same one the server uses (`caterly`) |
| `GOOGLE_CLIENT_ID` | yes | Google OAuth client |
| `GOOGLE_CLIENT_SECRET` | yes | Google OAuth client |
| `NEXT_PUBLIC_API_URL` | yes | URL of the Express API |
| `STRIPE_SECRET_KEY` | yes | Stripe secret key (test mode) |

For Google login, add `<BETTER_AUTH_URL>/api/auth/callback/google` as an authorized redirect URI in the Google Cloud console.

## Project structure

```
app/
  (site)/          public pages: about, contact, packages, payment results
  (auth)/          login and register
  dashboard/       customer, manager and admin dashboards
  api/             BetterAuth handler and the Stripe checkout route
  lib/             API clients, auth, types and formatting helpers
components/        UI grouped by feature (packages, bookings, admin, charts...)
proxy.ts           sends visitors without a session to the login page
```

## Deploy on Vercel

1. Deploy the server first and note its URL.
2. Import this repository in Vercel and add the environment variables above:
   - Set `BETTER_AUTH_URL` to the deployed client URL.
   - Set `NEXT_PUBLIC_API_URL` to the server URL.
3. On the server, set `CLIENT_URL` and `BETTER_AUTH_URL` to the deployed client URL, then redeploy it, so CORS and token checks accept the new address.
4. Add the production Google redirect URI in the Google Cloud console.
