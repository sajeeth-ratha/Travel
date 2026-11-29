# Wanderlust Travel

A class travel website built with Vue 3 and Vite. It has separate pages for browsing trips and rooms, signing in, viewing bookings, and managing the demo inventory.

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
- `admin.html` — demo admin workspace

## Run the project

Install Node.js, then run these commands in the project folder:

```sh
npm install
npm run dev
```

Open the local address printed by Vite. To make a production build, run `npm run build`; Vite writes the generated site to `dist/`.

## Demo data

The site saves demo users, bookings, and favorites in this browser's `localStorage`. It does not use a server, database, or real payment service. Use only the sample account details shown on the sign-in page.
