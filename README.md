# TutorBook API

Express and MySQL API for TutorBook, a tutor booking app.

**Live app:** https://tutor-booking-client-beta.vercel.app
**Client repo and full documentation:** https://github.com/Matimbason/tutor-booking-client

The full feature list, database diagram, API table and screenshots are in the client repo's README.

## Stack

Node.js, Express 5, mysql2, bcrypt, jsonwebtoken, cors, dotenv

## Setup

1. Create the database by running `schema.sql` in MySQL.
2. Copy `.env.example` to `.env` and fill it in.
3. Install and run:
   ```
   npm install
   npm run seed
   npm run create-admin -- "Your Name" you@example.com YourPassword
   npm run dev
   ```

The API starts on http://localhost:5000. Check it at `/api/health`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Starts the server with nodemon |
| `npm start` | Starts the server for production |
| `npm run seed` | Adds demo tutors, a demo student and future slots |
| `npm run create-admin` | Creates an admin account |

## Environment variables

See `.env.example`. Never commit `.env`.
