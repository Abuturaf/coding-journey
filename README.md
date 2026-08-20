# coding-journey

A small web app to track your coding learning journey. Add entries about what
you learn, tag them, and browse your progress. Built with Node.js + Express and
a lightweight vanilla-JS frontend, with no external services required.

## Requirements

- Node.js >= 20 (developed with Node 22)

## Getting started

```bash
npm install       # install dependencies
npm start         # start the server on http://localhost:3000
```

For development with auto-reload:

```bash
npm run dev
```

## Scripts

| Command        | Description                                  |
| -------------- | -------------------------------------------- |
| `npm start`    | Run the production server (`src/server.js`)  |
| `npm run dev`  | Run the server with file watching            |
| `npm test`     | Run the API tests (Node's built-in test runner) |
| `npm run lint` | Lint the codebase with ESLint                |

## API

| Method   | Path                | Description                |
| -------- | ------------------- | -------------------------- |
| `GET`    | `/api/health`       | Health check + entry count |
| `GET`    | `/api/entries`      | List journey entries       |
| `POST`   | `/api/entries`      | Create an entry (`title` required) |
| `DELETE` | `/api/entries/:id`  | Delete an entry            |

Data is stored in memory, so entries reset when the server restarts.

## Project structure

```
src/          Express app, server entry point, and data store
public/        Static frontend (HTML, CSS, JS)
test/          API tests
```
