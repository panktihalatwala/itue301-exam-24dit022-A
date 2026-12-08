# SwiftParcel: Courier Booking & Tracking System

ITUE301 Advanced Web Development Frameworks, Open-Book Practical, Set A
Roll no: 24DIT022 | Batch: A

Stack: React (Vite) + Express.js + MongoDB with Mongoose, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`.

## Folder structure

```
/backend    Express API (server.js, models, middleware, routes, controllers, events, listeners)
/frontend   React (Vite) app (pages, components, context)
```

## MongoDB setup

1. Install and start MongoDB locally (MongoDB Community Server). Compass can connect to `mongodb://127.0.0.1:27017`.
2. The database `swiftparcel` is created automatically on first write.
3. Seed hubs (one is not operational) and the agent account:
   `cd backend && npm run seed`
   Agent login: `agent@swiftparcel.com` / `Agent@123` (created directly in the database with role `agent`; the register endpoint always creates `customer`).

## Backend: run steps

```
cd backend
npm install
cp .env.example .env      # then edit .env if needed (MONGO_URI, JWT_SECRET, PORT)
npm run seed              # once
npm start                 # or: node server.js   -> http://localhost:5000
```

## Frontend: run steps

```
cd frontend
npm install
npm run dev               # -> http://localhost:5173
```

Optional: copy `frontend/.env.example` to `frontend/.env` to change `VITE_API_URL` (defaults to `http://localhost:5000/api/v1`).

## API endpoints (`/api/v1`)

| Method | Endpoint | Access |
| ------ | -------- | ------ |
| POST | /auth/register | Public |
| POST | /auth/login | Public |
| GET | /hubs | Public (cached 60 s, `X-Cache` header) |
| PATCH | /hubs/:id | Agent (clears cache) |
| POST | /parcels | Customer |
| GET | /parcels/my | Customer |
| PATCH | /parcels/:id/cancel | Owner only |
| PATCH | /parcels/:id/status | Agent |

## Richardson Maturity Model

TO FILL (suggested wording, edit in your own words):
The API reaches **Level 2**. It models resources with their own URLs (`/hubs`, `/parcels`) and uses the correct HTTP verbs and status codes (201, 400, 401, 403, 404, 409), but responses carry no hypermedia links (HATEOAS), so it does not reach Level 3.

## Task 2: Bundle size (lazy loading evidence)

| Build | Main JS bundle size |
| ----- | ------------------- |
| Before lazy loading (AgentPanel imported normally) | TO FILL kB |
| After lazy loading (`React.lazy` + `Suspense`) | TO FILL kB |

## Task 5(b): `GET /api/v1/hubs` response times (Postman)

| Request | Run 1 | Run 2 | Run 3 | Average |
| ------- | ----- | ----- | ----- | ------- |
| MISS | TO FILL ms | TO FILL ms | TO FILL ms | TO FILL ms |
| HIT | TO FILL ms | TO FILL ms | TO FILL ms | TO FILL ms |

Interpretation: TO FILL (one sentence, e.g. a HIT is served from memory and avoids the MongoDB query, so it is faster than a MISS).

## Task 5(c): Event-driven notification

`POST /parcels` saves the parcel, emits `parcel-booked` on a shared `EventEmitter` (`events/parcelEvents.js`) and returns 201 immediately. `listeners/notificationListener.js` simulates a 2 second SMS in the background and logs `[NOTIFY] start` and `[NOTIFY] done`. Errors inside the listener are caught and logged. The `requestLogger` line for `POST /parcels` appears before `[NOTIFY] done` in the console (screenshot in the report).

## Task 5(d): Scaling analysis (3 instances behind a load balancer)

`node-cache` lives in each process's own memory, so the 3 instances each hold a separate copy: a hub update that clears the cache on one instance leaves the other two serving stale data until their TTL expires, and hit rates are split. It should be replaced by a shared cache such as Redis, with the same TTL and the same `DEL` on update. The in-process `EventEmitter` only reaches listeners in the same process, so a crash or restart loses pending notifications, there are no retries, and the work competes with request handling. It should be replaced by a message queue or broker (RabbitMQ, Kafka, or a Redis-backed queue such as BullMQ) with separate worker consumers. Both changes move state out of the instance, which is the point of stateless service design: any instance can serve any request, and instances can be added or removed freely (the JWT auth is already stateless).
