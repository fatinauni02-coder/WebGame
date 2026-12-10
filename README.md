# Mamak Rush 🍛

A Malaysian mamak-stall time-management game for phones, built with plain HTML, CSS and JavaScript. No frameworks, no libraries.

**Play:** https://YOUR-USERNAME.github.io/mamak-rush/ (turn your phone to landscape)

## How to play

1. Tap a customer group at the **Pintu**, then tap an empty table. You walk them over.
2. When a hand goes up, tap the table to take the order.
3. When the kitchen bell rings, tap **Siap!** to pick up the food.
4. Tap the table to serve, wait for them to eat, then collect the money and tip.
5. Groups of 3–4 need a merged table: tap **Gabung meja**, then an empty table.

Hit the daily target before closing time. Spend your earnings on upgrades between days.

## Features

- Full restaurant loop with table states: `empty → wait → read → order → cook → eat → paid`
- Tap-to-queue job system with numbered jobs you can cancel
- Pathfinding through the aisle so the waiter walks around tables
- Merging tables for big groups (1–4 people per group)
- Swipeable restaurant that grows from 4 to 10 tables, then opens an upstairs floor (20 tables); the waiter takes the stairs
- Hireable host (Kak Mira) who seats customers automatically and holds big groups until a merged table is free
- Table design upgrades (Plastik → Kayu → Marmar) that make customers eat faster
- Patience bars, angry customers, 3 lives per day and a rising daily target
- VIP Datuk customers (double pay, low patience) and same-dish combo bonuses
- Rush hour, plus special days: **Buka Puasa** and **Malam Bola**
- Upgrade shop (walk speed, cooking speed, patience, a third hand, table design, store size, a helper) and menu unlocks by day
- Guided Day 1 tutorial
- Procedurally drawn SVG customers, food and waiter, with walking animation
- Web Audio music and sound effects, generated in code with no audio files
- Auto-save with `localStorage`, scaled to fit any landscape screen

## Tech

| File | What it does |
|---|---|
| `index.html` | Layout: top bar, restaurant floor, kitchen panel, overlays |
| `style.css` | Colours, positions and animations |
| `script.js` | Game loop, input, waiter job queue, rendering, shop, save and audio |
| `manifest.json` | App name, icons, fullscreen landscape mode |
| `sw.js` | Service worker: caches the files so the game works offline |
| `icons/` | App icons and the logo (SVG source) |

## Install as an app (PWA)

Open the GitHub Pages link on your phone, then choose **Add to Home Screen**. It gets its own icon, opens fullscreen in landscape, and works offline after the first visit (`manifest.json` + `sw.js`).

## Run locally

Open `index.html` in any browser. No build step needed.
