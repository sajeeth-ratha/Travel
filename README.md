# Wanderlust Travel

A class travel website built with Vue 3 and Vite. It has separate pages for browsing trips and rooms, signing in, viewing bookings, and managing demo travel content.

## Folder guide

```text
*.html                 One HTML page for each part of the website
src/entries/            Starts the Vue app for each HTML page
src/views/              The main screen for each page
src/components/         Reusable pieces such as cards, dialogs, header and footer
src/lib/                Demo data, browser storage, account helpers and formatting
src/styles/             Shared and page-specific CSS
public/assets/          Images and other files copied as-is to the built site
```

The app uses Vue Single File Components (`.vue`). A component's `<template>` describes its screen, `<script setup>` holds its Vue logic, and CSS files in `src/styles/` control the design. Vite connects each HTML page to its matching entry file in `src/entries/`.

## Pages

- `index.html` — home page
- `packages.html` and `package.html` — trip list and trip details
- `rooms.html` and `room.html` — room list and room details
- `bookings.html` — reservations
- `wishlist.html` — saved trips and rooms
- `login.html` — demo sign in and account creation
- `panel.html` — member account page
- `admin.html` — agency dashboard for bookings, packages, rooms, and customer records

## Run the project

Install Node.js, then run these commands in the project folder:

```sh
npm install
npm run dev
```

Open the local address printed by Vite. To make a production build, run `npm run build`; Vite writes the generated site to `dist/`.

## Sample accounts

Use either account on the sign-in page:

| Account | Email | Password | Opens |
| --- | --- | --- | --- |
| Traveller | `alex@example.com` | `travel123` | `panel.html` |
| Administrator | `admin@wanderlust.com` | `Admin123!` | `admin.html` |

Visitors can also create their own traveller account on the sign-in page. New registrations always receive the traveller role. The admin demo account is separate from public registration.

## Main workflows

- **Traveller:** search trips or rooms, save favourites, book a stay or trip, view booking history, edit booking details, and cancel at least three days before travel.
- **Administrator:** review booking and customer summaries, update booking status, add or edit packages and rooms, change availability, and export or import the demo data as JSON.
- **Access:** administrator sign-ins open the admin dashboard; traveller sign-ins open the member panel. The page also checks the saved role before showing admin features.

## Checks

Run the automated checks and production build with:

```sh
npm test
npm run build
```

## Demo limits

This is a Vue classroom demo. Accounts, bookings, rooms, trips, and favourites are saved in browser `localStorage`; there is no server or database. Both sign-in and the admin role check run in the browser and can be changed by someone who edits local storage, so this is not secure for a live service. The admin dashboard hides customer passwords, but the demo account helper still stores sample passwords locally. Checkout shows fixed demo card details (`4242 4242 4242 4242`, `12/28`, `123`) or lets the traveller choose pay at the agency. The card values are examples only; no real card details are collected and no payment is processed. A production service would need server-side authentication, password hashing, server-side role checks, and a real payment provider.
