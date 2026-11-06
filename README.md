# HustleHub+

> **Part 2 video demonstration:** <https://youtu.be/i2YO5C0L46U>

HustleHub+ is a secure freelance marketplace built on the MERN stack (MongoDB, Express, React and Node.js) for the Portfolio of Evidence of INSY7314 (Information Systems 3D) and APDS7311 (Application Development Security).

This README covers **Part 2: Secure Stack**. Part 2 turns the Part 1 authentication API into a working full-stack application with a database, a React frontend, gigs, bookings, payment records and income tracking. Security is applied on every route, not only on login.

---

## Group Members

| Name | Student Number | GitHub | Part 2 responsibility |
| --- | --- | --- | --- |
| Arlo Staples | ST10404431 | `StaplesArlo` | Registration, login and administration: MongoDB user accounts, registration with duplicate email and username checks, login, logout and `/auth/me`, the seeded admin account, user management, the Register and Admin pages, and the auth and admin Postman tests |
| Atlegang Seboge | ST10443510 | `seboge-Atlegang` | Gigs: the Gig model, the gig API with owner checks, browsing and search, validation and text sanitising, soft delete, the gig Jest and Postman tests, and the demonstration video |
| Khumo Machoga | ST10396677 | `MachogaKhumo` | Bookings, payments and security middleware: the MongoDB connection and its test script, the Booking and Transaction models, booking with a simulated payment, cancelling with a refund, role-scoped booking and payment views, rate limiting, Helmet and the CSP, the booking pages, and the booking Postman tests |
| Mamaphale Tema (Leago) | ST10443515 | `Tema-Mamaphale` | Frontend foundation, income, testing and integration: the React app, API client, login state, route guards, navigation and styling, the MongoDB error handler, the income summary, the gig pages, the Income and Payments pages, most of the frontend tests, joining everyone's branches into one working app (pull request #18), the combined Postman collection and Newman report, and this README |

Each member's part is described in more detail under [Team Contributions](#team-contributions).

---

## Table of Contents

* [About HustleHub+](#about-hustlehub)
* [Video Demonstration](#video-demonstration)
* [Features](#features)
* [What Changed Since Part 1](#what-changed-since-part-1)
  * [Responding to the Part 1 Feedback](#responding-to-the-part-1-feedback)
* [Team Contributions](#team-contributions)
* [Technologies Used](#technologies-used)
* [Project Structure](#project-structure)
* [System Architecture](#system-architecture)
* [Data Model](#data-model)
* [Data Flow Diagrams](#data-flow-diagrams): [Registration](#registration), [Login](#login), [Booking](#booking-a-gig-and-recording-the-transaction) and [Income](#income-summary)
* [Roles and Access Control](#roles-and-access-control)
* [API Endpoints](#api-endpoints)
* [Security Measures](#security-measures)
  * [Threats, Mitigations and Remaining Risk](#threats-mitigations-and-remaining-risk)
* [Running the Application](#running-the-application)
* [Testing](#testing): [Backend](#backend-tests-jest), [Frontend](#frontend-tests-vitest-and-testing-library), [API (Postman and Newman)](#api-tests-postman-and-newman) and [Test Evidence](#test-evidence)
* [Screenshots](#screenshots)
* [Troubleshooting](#troubleshooting)
* [Known Limitations](#known-limitations)
* [AI Declaration](#ai-declaration)
* [References](#references)

---

## About HustleHub+

HustleHub+ connects people who need work done with freelancers who sell it. A freelancer lists a service as a **gig**, for example a logo design for R850 delivered in three days. A client browses or searches the gigs and submits a booking request. The request stays `pending` until the freelancer who owns the gig accepts or rejects it. Only acceptance confirms the booking and creates a simulated-payment **transaction** linking the client, freelancer, gig and amount. The freelancer's **income** is calculated from accepted bookings' transactions, in total, per gig and per month, and will feed the tax estimate planned for Part 3.

Because the platform handles accounts and money, the main design question throughout was *who is allowed to do this?* The API answers it on every request. It verifies the JSON Web Token, loads the user from the database, checks the user's role and, for any record a user owns, checks that the record really belongs to them. The React frontend hides pages and buttons that a role cannot use, but only for convenience. The server never trusts the browser.

The system has three kinds of users:

* **Clients** browse and search gigs, book them, see their own bookings and payments, and can cancel a booking, which marks its payment as refunded.
* **Freelancers** create, edit and delete their own gigs, see the bookings and payments they have received, and see their income summary.
* **Administrators** see every user, booking and payment, and can deactivate or reactivate accounts. The administrator account is created from the server configuration. Nobody can register as an administrator.

Part 2 adds the **M** and the **R** of MERN to the Part 1 API. Users, gigs, bookings and transactions are stored in MongoDB Atlas through Mongoose, and a React single-page app (built with Vite) gives each role its own pages. The React app is served over HTTPS too: by the Vite development server while coding, and by Express itself once it is built, so the pages receive the same Helmet headers and Content Security Policy as the API.

---

## Video Demonstration

**Part 2:** <https://youtu.be/i2YO5C0L46U>

The video follows one gig from listing to payment:

1. A freelancer logs in, opens **My gigs** and creates a gig.
2. The new gig appears on the browse page, and the freelancer opens it and edits it.
3. A client searches for the gig, books it and receives the confirmation with its transaction reference.
4. The client's booking and recorded payment, and the same booking on the freelancer's side.

**Part 1:** <https://www.youtube.com/watch?v=tyIrBvnCqpY> (registration, login and the JWT-protected route).

---

## Features

### Everyone

* Registration as a client or a freelancer, with a unique username and a unique email address.
* Login with email and password, a one-hour JWT, and a logout that revokes the token on the server.
* Clear messages for invalid input. The registration and gig forms show each message next to the field that caused it.

### Clients

* Browse active gigs, search by text and filter by category. The API also supports price filters and paging.
* Open a gig, submit a booking request with an optional note, and see it marked pending while the freelancer decides.
* See their own bookings and cancel a pending or confirmed one. A confirmed booking's payment is then marked as refunded.
* See their payments and the freelancer each one went to.

### Freelancers

* Create, edit and delete their own gigs. A deleted gig disappears from browsing but stays in the database, so old bookings and payments still point to it.
* See all their gigs, including deleted ones, on **My gigs**.
* See pending requests for their gigs and accept or reject them. Accepting records the simulated payment; rejecting does not.
* See the confirmed bookings and payments received for their gigs.
* See their income: total earned, number of paid bookings, and totals per gig and per month.

### Administrators

* See all users and deactivate or reactivate accounts. The API can also filter users by role, status or a search term.
* See every booking and every payment on the platform.

### Security at a glance

* [HTTPS with HSTS](#https-and-hsts), Helmet security headers and a strict same-origin [Content Security Policy](#security-headers-and-content-security-policy).
* A [valid JWT](#json-web-tokens-and-sessions) on every route except registration, login and the health check, with the user and role loaded from the database on each request.
* [Role checks](#roles-and-access-control) on every route that only some roles may use, ownership checks on every gig, booking and payment, and lists filtered to the user's own records.
* [Allow-list validation](#input-validation), and [removal of MongoDB operators, HTML stripping and protection against parameter pollution](#sanitisation-and-injection-prevention).
* [Rate limits](#rate-limiting) on the whole API, on login and registration, and on booking.
* One central [error handler](#error-handling) that never returns stack traces or the values that were submitted.

Each control reduces a risk rather than removing it. The risk that remains for each one is listed under [Threats, Mitigations and Remaining Risk](#threats-mitigations-and-remaining-risk) and [Known Limitations](#known-limitations).

---

## What Changed Since Part 1

| Area | Part 1 | Part 2 |
| --- | --- | --- |
| Data storage | In-memory array, emptied on every restart | MongoDB Atlas through Mongoose models for users, gigs, bookings and transactions |
| Registration | Username and password | Username, **email** and password. A taken email or username returns `409` |
| Login | Username and password. Response timing could show whether a username existed | Email and password. Unknown emails get the same `401`, and a bcrypt comparison against a dummy hash reduces the timing difference that could show whether an account exists |
| Sessions | Seven-day token in the example configuration and no logout | One-hour token, `GET /auth/me`, and a logout that revokes every older token through `tokenVersion` |
| Authorisation | Role stored in the token but never used | Role checks on every route that only some roles may use, ownership checks on records, and the role read from the database on each request |
| Marketplace | Not implemented | Gigs (create, read, update, soft delete, search), bookings with a simulated payment, transactions, income summary and admin user management |
| Frontend | None | React 19 single-page app with role-based navigation, route guards and a page for every feature |
| Rate limiting | General 100 and login 20 per 15 minutes | Login and registration share the limit of 20, a new booking limit of 10, and `RateLimit-*` and `Retry-After` headers |
| Security headers | Helmet with a CSP covering scripts, styles and images (other directives from Helmet's defaults) | Ten CSP directives set explicitly, including framing blocked completely (`frame-ancestors 'none'`) and requests limited to the same origin (`connect-src 'self'`), and the React build served under the same policy |
| CORS | Allow-list | Allow-list, and a disallowed origin is refused with `403 CORS_ORIGIN_NOT_ALLOWED` |
| Request size | 10 MB body limit | 100 KB body limit |
| Sanitisation | Validation only | Validation plus `express-mongo-sanitize`, `xss-clean`, `hpp`, HTML stripping on gig text and escaping of search terms |
| Error handling | Safe JSON errors | Also handles MongoDB errors (bad ID `400`, schema failure `422`, duplicate `409`), and validation and `404` replies now carry an error code |
| Backend tests | 2 Jest tests | 28 Jest tests in 6 suites |
| API tests | 23 requests and 95 assertions | 79 requests and 169 assertions, run with Newman and saved as an HTML report |
| Frontend tests | None | 41 Vitest tests in 11 files |
| Dependencies | Three moderate `npm audit` advisories (`qs`) | `npm audit --omit=dev` reports no vulnerabilities in the packages the API runs with |

### Responding to the Part 1 Feedback

| Part 1 feedback | What Part 2 does | Where to find it |
| --- | --- | --- |
| The overview needed more detail | Describes the system, its three roles and every feature by role, and compares each area with Part 1 | [About HustleHub+](#about-hustlehub), [Features](#features) |
| Registration and login needed data flow diagrams with step-by-step explanations | Adds a context diagram and diagrams for registration, login, booking and income, each followed by numbered steps | [Data Flow Diagrams](#data-flow-diagrams) |
| The architecture, risks, mitigations and reasons for each choice needed more depth | Adds an architecture diagram with trust zones, the job of each component, the alternatives weighed for each design decision, and a threat table mapped to the OWASP Top 10 | [System Architecture](#system-architecture), [Threats, Mitigations and Remaining Risk](#threats-mitigations-and-remaining-risk) |
| Registration needed to handle duplicate emails | Every account now has an email, and a taken email or username is refused with `409` | [Registration](#registration) |
| The Postman collection needed enough positive and negative tests | 79 requests in 11 folders, each split into positive and negative tests, with 169 assertions run by Newman | [API Tests (Postman and Newman)](#api-tests-postman-and-newman) |

---

## Team Contributions

Each member owned one part of the system from the database to the screen, and the parts were joined in [pull request #18](https://github.com/EMGPRS/insy7314-2026-insy7314-poe-classroom-staplesarlo/pull/18). The sections below summarise each part, and the links lead to the full detail.

### Arlo Staples: Accounts and Administration

Arlo moved user accounts out of the Part 1 in-memory array and into MongoDB, and built everything an account needs, from registration to an administrator switching an account off.

* **User model** (`models/userModel.js`): a unique, lower-cased email and username, a role limited to `client`, `freelancer` or `admin`, an active flag, a token version, and a password hash that queries never return unless it is asked for.
* **Registration and login** (`controllers/authController.js`, `routes/authRoutes.js`): a taken email or username is refused with `409`, the role allow-list means nobody can register as an administrator, and an unknown email and a wrong password get the same `401`. `GET /auth/me` returns the logged-in user, and logout revokes every token the user already holds.
* **The administrator account** (`scripts/seedAdmin.js`): created from `ADMIN_USERNAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, never through the public API.
* **User management** (`controllers/adminController.js`, `routes/adminRoutes.js`): the administrator lists, filters and searches users, and deactivates or reactivates accounts, but cannot deactivate their own.
* **Pages and tests:** the Register and Admin pages (`pages/Register.jsx`, `pages/Admin.jsx`), Vitest tests for the Register and Login forms, and the auth and admin Postman tests.

Details: the [Registration](#registration) and [Login](#login) data flows, the [Authentication](#authentication) and [Administration](#administration) endpoints, and Figures [1](#figure-1-registration) and [9](#figure-9-administrator-user-management).

### Atlegang Seboge: Gigs

Atlegang built the gig catalogue that the rest of the marketplace depends on, and recorded the demonstration video.

* **Gig model** (`models/gigModel.js`): limits on every field, the owner stored as a reference to the user, `isActive` and `deletedAt` for soft delete, and indexes for browsing, each freelancer's list and text search.
* **Gig API** (`controllers/gigController.js`, `routes/gigRoutes.js`): browsing with search, category and price filters and pages of results, **My gigs**, creating a gig with the owner taken from the token, and updating or deleting only after the owner check, which answers `403 NOT_GIG_OWNER` to anyone else (see the [example](#example-requests)).
* **Validation and sanitising** (`validation/gigValidation.js`, `utils/sanitizeText.js`): allow-listed fields and limits, HTML and script blocks removed before validation and again by the schema, and search text escaped before it reaches a regular expression.
* **Soft delete:** a deleted gig is hidden from browsing but stays in the database, so bookings and payments still point to it.
* **Tests and video:** 8 Jest tests (`tests/gigController.test.js`, `tests/gigValidation.test.js`), the gig Postman tests, and the [demonstration video](#video-demonstration).

Details: the [Gigs](#gigs) endpoints, [Permissions by Role](#permissions-by-role), [Input Validation](#input-validation), [Sanitisation and Injection Prevention](#sanitisation-and-injection-prevention), and Figures [2](#figure-2-a-freelancers-new-gig) and [3](#figure-3-browsing-and-searching-gigs).

### Khumo Machoga: Bookings, Payments and Security Middleware

Khumo built what happens when a client books a gig, and most of the security that wraps every request.

* **Database connection** (`config/db.js`): the server connects before it accepts any request, and `scripts/test-connection.js` (`npm run test:db`) tests a connection string on its own, with the password masked.
* **Booking and Transaction models** (`models/bookingModel.js`, `models/transactionModel.js`): a booking keeps its own copy of the gig's title and price, so a later price change, say from R500 to R650, never changes an earlier request. An accepted booking has exactly one transaction, enforced by a unique index, with a reference such as `TXN-MGKZ3Q1A-8F2KQ1`.
* **Freelancer approval and simulated payment** (`controllers/bookingController.js`, `routes/bookingRoutes.js`, `validation/bookingValidation.js`): only clients can request bookings, every request starts pending, and only the freelancer assigned to the gig can accept or reject it. Acceptance creates the transaction; rejection does not. A client can cancel a pending or confirmed booking, and a confirmed booking's payment then becomes `refunded`.
* **Role-scoped bookings and payments** (`controllers/transactionController.js`, `routes/transactionRoutes.js`): clients see what they paid, freelancers what they received, and the administrator everything. Opening someone else's booking or payment returns `403`.
* **Security middleware** (`middleware/rateLimiter.js`, `app.js`): the general, authentication and booking rate limits, Helmet with the Content Security Policy and HSTS, and `express-mongo-sanitize`, `xss-clean` and `hpp`.
* **Pages and tests:** the Book this gig and My Bookings pages (`pages/BookGig.jsx`, `pages/Bookings.jsx`), a Vitest test for the booking page (`pages/__tests__/BookGig.test.jsx`), and the booking Postman tests.

Details: the [booking data flow](#requesting-a-booking-and-freelancer-approval), the [Bookings](#bookings) and [Transactions and Income](#transactions-and-income) endpoints, [Rate Limiting](#rate-limiting), and [showing MongoDB persistence](#showing-that-data-is-saved-in-mongodb).

### Mamaphale Tema (Leago): Frontend Foundation, Income, Testing and Integration

Leago built the shared frontend that every page runs on, the income feature and most of the frontend tests, joined everyone's branches into one working application, and compiled this README.

* **React foundation** (`frontend/src`): the Vite setup with HTTPS and the API proxy, routing, the layout and role-based navigation (`components/NavBar.jsx`), the route guards (`components/ProtectedRoute.jsx`, `components/RoleRoute.jsx`), shared form and message components, and the styling (`styles/app.css`).
* **API client and login state** (`api/client.js`, `context/AuthContext.jsx`): the one place the app calls the API, which adds the token and reads errors safely, plus an axios-style adapter (`api/api.js`) so every teammate's page could use it unchanged. The token lives in memory with a copy in `sessionStorage`, never in `localStorage`, and a page refresh restores the user through `GET /auth/me`.
* **MongoDB error handler** (`middleware/errorHandler.js`): a malformed ID becomes `400 INVALID_ID`, a schema failure `422` without the submitted values, a duplicate `409`, an oversized body `413`, and anything unexpected a general `500`, with the details kept in the server log.
* **Income** (`GET /api/v1/income/summary`, `controllers/incomeController.js`, `routes/incomeRoutes.js`): the freelancer's total, per-gig and per-month earnings, worked out from their completed transactions only and always for the user in the token.
* **Pages:** the Income and Payments pages (`pages/IncomePage.jsx`, `pages/TransactionsPage.jsx`) and the gig pages (`GigListPage`, `GigDetailPage`, `MyGigsPage` and `GigFormPage`).
* **Testing:** the Vitest setup and 8 of the 11 frontend test files (the API client, navigation, route guards, login page, gig pages, income, payments and formatting), the error handler and income Jest tests, the setup, income and security Postman folders, `postman/combine-parts.js`, and the Newman run and its HTML report.
* **Integration:** joined everyone's branches into one application that runs end to end in [pull request #18](https://github.com/EMGPRS/insy7314-2026-insy7314-poe-classroom-staplesarlo/pull/18), and fixed what stopped them working together. The pull request lists each fix.
* **Documentation:** this README and `documents/architecture.md`.

Details: the [Income Summary](#income-summary) data flow, [Error Handling](#error-handling), [Frontend Security](#frontend-security), [Testing](#testing), and Figures [7](#figure-7-role-restriction-in-the-frontend) and [8](#figure-8-the-freelancers-income).

---

## Technologies Used

| Technology | Purpose |
| --- | --- |
| Node.js | JavaScript runtime for the API and the build tools |
| Express 4 | API framework, and the static server for the built frontend |
| MongoDB Atlas | Cloud database |
| Mongoose 9 | Schemas, validation and queries |
| React 19 | Frontend user interface |
| React Router 7 | Page routing and route guards |
| Vite 8 | Frontend development server (HTTPS and API proxy) and production build |
| bcrypt | Password hashing |
| jsonwebtoken | JWT signing and verification |
| express-validator | Request validation |
| Helmet | Security headers and the Content Security Policy |
| express-rate-limit | Rate limiting |
| cors | Cross-origin allow-list |
| express-mongo-sanitize | Removes MongoDB operators from input |
| xss-clean | Escapes HTML in request input |
| hpp | HTTP parameter pollution protection |
| morgan | HTTP request logging |
| dotenv | Loads configuration from `.env` |
| Jest and Supertest | Backend tests |
| Vitest, Testing Library and jsdom | Frontend component tests |
| Postman and Newman | API test collection and command-line test runs |
| newman-reporter-htmlextra | HTML report of the Newman run |
| ESLint and Prettier | Linting and formatting |
| Docker | Files prepared for Part 3 (not used yet) |

---

## Project Structure

```text
.
├── backend/
│   ├── server.js               Connects to MongoDB, creates the admin, starts HTTPS
│   ├── app.js                  Middleware chain, routes, serves the built frontend
│   ├── generate-cert.js        Creates the local certificate in config/ssl
│   ├── config/
│   │   ├── db.js               MongoDB connection
│   │   └── jwtConfig.js        JWT settings, refuses a short secret
│   ├── controllers/            auth, admin, gig, booking, transaction, income
│   ├── middleware/
│   │   ├── authMiddleware.js   JWT check, user lookup, authorize(...roles)
│   │   ├── errorHandler.js     One safe JSON error format
│   │   ├── logger.js           Request logging
│   │   ├── rateLimiter.js      General, auth and booking limits
│   │   └── validation.js       Auth validation and the shared 422 reply
│   ├── models/                 User, Gig, Booking, Transaction (Mongoose)
│   ├── routes/                 One router per resource
│   ├── scripts/
│   │   ├── seedAdmin.js        Creates the admin account from .env
│   │   └── test-connection.js  Tests the MongoDB connection on its own (npm run test:db)
│   ├── tests/                  Jest tests
│   ├── utils/                  password.js, token.js, sanitizeText.js
│   ├── validation/             Field rules for auth, gigs and bookings
│   └── .env.example            Every setting, without secrets
├── frontend/
│   ├── vite.config.js          HTTPS dev server, /api proxy, test settings
│   └── src/
│       ├── api/                client.js (fetch wrapper), api.js (axios-style adapter)
│       ├── components/         NavBar, ProtectedRoute, RoleRoute, FormField, Alert, Spinner
│       ├── context/            AuthContext (login state)
│       ├── pages/              One file per page, with tests
│       ├── styles/app.css
│       └── utils/              Formatting and gig helpers
├── postman/
│   ├── parts/                  setup, auth, gigs, bookings, income, security
│   ├── combine-parts.js        Builds the combined collection
│   ├── HustleHubPlus.postman_collection.json
│   └── HustleHubPlus.local.postman_environment.json
├── documents/
│   ├── architecture.md
│   ├── screenshots/
│   └── testing-evidence/
└── devops/                     Docker and CI files prepared for Part 3
```

---

## System Architecture

### Architecture Diagram

The diagram shows the components, the security controls and the three trust zones: the user's device (untrusted), the Express server (trusted) and the managed MongoDB Atlas database. Every arrow into the server crosses the trust boundary over HTTPS. The Vite server (dashed) is only used during development. The same diagram is kept in `documents/architecture.md`.

```mermaid
flowchart TB
    subgraph zClient["Untrusted: user devices"]
        Browser["Web browser<br/>React single-page app"]
        Tester["Postman / Newman<br/>API test client"]
    end

    Vite["Vite dev server, port 5173<br/>development only<br/>forwards /api to the API"]

    subgraph zServer["Trusted: Express API"]
        TLS["HTTPS listener, port 5000<br/>server.js, local certificate"]
        subgraph zMw["Middleware, in order"]
            Helmet["Helmet<br/>CSP, HSTS and other headers"]
            Cors["CORS allow-list<br/>403 for other origins"]
            Log["Request logging<br/>morgan and logger.js"]
            Body["JSON body parser<br/>100 KB limit"]
            Clean["Sanitisers<br/>mongoSanitize, xss-clean, hpp"]
        end
        Limits["Rate limits per 15 min<br/>100 for all /api requests<br/>20 for login and register<br/>10 for new bookings"]
        Routes["Routers<br/>auth, admin, gigs, bookings,<br/>transactions, income"]
        Jwt["JWT check and user lookup<br/>authMiddleware"]
        Role["Role check<br/>authorize(...roles)"]
        Validate["Validation and sanitising<br/>express-validator rules"]
        Ctrl["Controllers<br/>ownership checks,<br/>queries scoped to the user"]
        Models["Mongoose models<br/>User, Gig, Booking, Transaction"]
        Static["Built React app<br/>frontend/dist"]
        Err["Central error handler<br/>safe JSON, no stack traces"]
    end

    subgraph zData["Managed: MongoDB Atlas"]
        Mongo[("hustlehub database")]
    end

    Browser -->|HTTPS| Vite
    Vite -->|HTTPS| TLS
    Browser -->|"HTTPS, built app"| TLS
    Tester -->|HTTPS| TLS
    TLS --> Helmet --> Cors --> Log --> Body --> Clean
    Clean -->|"/api requests"| Limits
    Clean -->|"other paths"| Static
    Limits --> Routes
    Routes -->|"register, login"| Validate
    Routes -->|"every other route"| Jwt
    Jwt --> Role --> Validate --> Ctrl
    Ctrl --> Models
    Models -->|"TLS, credentials from .env"| Mongo
    Cors -.->|"origin refused"| Err
    Body -.->|"bad JSON, too large"| Err
    Ctrl -.->|"thrown errors"| Err

    classDef untrusted fill:#fbdcdc,stroke:#a32b2b,color:#000
    classDef boundary fill:#cfdcea,stroke:#0f4c75,color:#000
    classDef middleware fill:#d9ecdf,stroke:#276749,color:#000
    classDef guard fill:#cdeceb,stroke:#0b7a70,color:#000
    classDef logic fill:#e2dcf2,stroke:#4a3f9c,color:#000
    classDef data fill:#dde5ed,stroke:#46566b,color:#000
    classDef errors fill:#f2dcdc,stroke:#8f3134,color:#000
    classDef dev fill:#f4f4f4,stroke:#8a8a8a,color:#000,stroke-dasharray: 5 5

    class Browser,Tester untrusted
    class TLS boundary
    class Helmet,Cors,Log,Body,Clean,Limits middleware
    class Jwt,Role,Validate guard
    class Routes,Ctrl,Static logic
    class Models,Mongo data
    class Err errors
    class Vite dev
```

### Component Responsibilities

| File | Responsibility |
| --- | --- |
| `server.js` | Connects to MongoDB, creates the admin account if it does not exist, then starts the HTTPS listener. Closes the database connection on shutdown |
| `app.js` | Security headers, CORS, logging, body limits, sanitisers, rate limits, routes, the health check, the built frontend and the JSON `404` |
| `config/db.js` | Connects with `MONGODB_URI` and stops the server with a clear message if the value is missing or wrong |
| `config/jwtConfig.js` | Loads the JWT settings and refuses a secret shorter than 32 characters |
| `scripts/seedAdmin.js` | Creates the admin account from `ADMIN_USERNAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`, once |
| `middleware/authMiddleware.js` | Verifies the token, loads the user, checks `isActive` and `tokenVersion`, and provides `authorize(...roles)` |
| `middleware/rateLimiter.js` | The general, authentication and booking limits |
| `middleware/validation.js` | Registration and login rules, and the shared `422` reply used by every validator |
| `validation/` | Field rules for auth, gigs (including the browse query) and bookings |
| `utils/sanitizeText.js` | Removes HTML from gig text before validation and before storage |
| `utils/password.js` and `utils/token.js` | bcrypt hashing and comparison, JWT signing and verification with HS256 pinned |
| `controllers/` | Business rules: ownership checks, prices from the database, booking to transaction, income totals |
| `models/` | Mongoose schemas with limits, allowed values, unique indexes and query indexes |
| `middleware/errorHandler.js` | Turns every error into the same safe JSON format |
| `frontend/src/api/client.js` | The only place the React app calls the API. Adds the token and reads errors safely |
| `frontend/src/context/AuthContext.jsx` | Login state, token storage, logout, and signing out after any `401` |
| `frontend/src/components/ProtectedRoute.jsx` and `RoleRoute.jsx` | Send visitors to Log in, and show "Access denied" to the wrong role |

### Request Flow

Every request crosses the trust boundary over HTTPS. In development the browser talks to the Vite server on port 5173, which forwards `/api` requests to the API over HTTPS. Once the frontend is built, Express serves it directly on port 5000. Either way the browser only talks to one origin.

Inside Express the middleware runs in the order set in `app.js`. Helmet adds the security headers, CORS checks the origin, the request is logged, the body is parsed (anything over 100 KB is refused with `413`), and the sanitisers remove MongoDB operators, escape HTML and collapse repeated query parameters. Requests to `/api` then pass the general rate limit, and login, registration and new bookings also pass their stricter limits. The limits are mounted before the routes, so failed attempts are counted too.

Registration and login go straight to validation, because nobody can hold a token before logging in. Every other API route runs `authMiddleware` first, then `authorize(...)` where only some roles may use the route, then validation where the route accepts input. Only then does the controller run, and the controller still checks ownership and filters its queries by the user ID from the token.

A guard that refuses a request replies directly in the standard error format. Anything thrown further down, such as a malformed ID, a schema failure or a duplicate key, goes to the central error handler, which picks the status code and returns a safe message. Unknown API URLs get a JSON `404`. When the frontend has been built, other paths return the React app so that refreshing a page in the browser works.

### Design Decisions and Alternatives

| Decision | Alternatives considered | Why this choice | Trade-off accepted |
| --- | --- | --- | --- |
| MongoDB Atlas with Mongoose | A relational database, or MongoDB installed on each laptop | The brief requires MERN. Gigs, bookings and transactions map naturally to documents, Mongoose adds schema rules, and one shared Atlas cluster gives the whole group the same data | MongoDB has no foreign keys or cascades, so references and soft deletes are handled in code, and queries built from user input need protection against operator injection |
| JWT in the `Authorization` header | Server-side sessions with a cookie | The same mechanism works for the React app and for Postman, and the browser never attaches the token by itself, so classic cross-site request forgery does not apply | A JWT cannot be revoked on its own (Bucko et al., 2023), which `tokenVersion` works around by checking a version number on every request |
| User loaded from the database on every request | Trusting the role and ID inside the token | Deactivation, logout and role changes take effect on the next request instead of when the token expires | One extra database read per request |
| `tokenVersion` for logout and deactivation | A denylist of token IDs (OWASP, 2026d) | One number per user, no extra collection to clean up, and logout and deactivation share the same mechanism | Logging out on one device logs the user out on every device |
| Token kept in memory and `sessionStorage` | `localStorage`, or an `httpOnly` cookie | `sessionStorage` is cleared when the tab closes, and OWASP advises against keeping session tokens in `localStorage` (OWASP, 2026c). An `httpOnly` cookie would hide the token from scripts but would need CSRF protection | A script injected into the page could read `sessionStorage`, so the strict CSP and React's output escaping carry that risk |
| bcrypt with a cost of 12 | Argon2id, or SHA-256 | Already used and tested in Part 1, salted and deliberately slow. SHA-256 is far too fast for passwords | OWASP now prefers Argon2id and limits bcrypt to 72 bytes of input (OWASP, 2026e). Moving to Argon2id is listed under Known Limitations |
| Roles plus ownership checks | Role checks only, or attribute or relationship-based access control | The brief asks for RBAC, but roles alone cannot say who owns a record. Ownership checks add that per-record decision, as OWASP recommends (OWASP, 2026a) | Every new endpoint needs its own ownership check |
| Price and owner always taken from the database | Accepting them from the request | A client cannot change what they pay and a freelancer cannot create a gig for someone else (OWASP, 2023) | None |
| Soft delete for gigs | Removing the document | Bookings and payments keep pointing at a real gig, and the income page keeps the gig's title | Deleted gigs stay in the database |
| Income calculated on each request | Storing a running total | The figure can never drift away from the payments that were recorded | The totals are recalculated every time, which is fine at this scale |
| Booking and transaction saved one after the other, with the booking removed if the transaction fails | A MongoDB multi-document transaction | Simple to follow and test, and a failed second save never leaves a booking without its payment record | A server crash between the two saves could still leave a booking without a transaction (see Known Limitations) |
| Rate limits per IP address | Account lockout, or a limiter backed by Redis | Lockout would let anyone lock a victim out by typing wrong passwords on purpose. A single server instance needs no shared store | Limits live in memory, reset on restart and are not shared between server instances |
| Frontend on the same origin as the API (Vite proxy, Express serving the build) | Frontend and API on different origins | `connect-src 'self'` works without exceptions, and the CSP protects the pages as well as the API | The Vite dev server does not send the CSP, so the policy is checked on the built app |
| Strict same-origin CSP | Allowing CDNs and inline code | Vite bundles everything into files on the same origin, so the policy needs no exceptions. Roth et al. (2021) found that inline scripts and inline event handlers are the usual roadblocks, often "solved" with `'unsafe-inline'`, which defeats the policy | Any future third-party script, style or font must be added to the policy deliberately |
| Admin account created from `.env` at start-up | An admin registration route, or a manual database insert | Registration can never create an admin, and every member's setup creates the account the same way | The first server start against the shared database decides the admin password |

---

## Data Model

```mermaid
erDiagram
    USER ||--o{ GIG : "offers (freelancer)"
    USER ||--o{ BOOKING : "makes (client)"
    USER ||--o{ BOOKING : "receives (freelancer)"
    GIG ||--o{ BOOKING : "is booked in"
    BOOKING ||--|| TRANSACTION : "creates"
    USER ||--o{ TRANSACTION : "pays (client)"
    USER ||--o{ TRANSACTION : "earns (freelancer)"
    GIG ||--o{ TRANSACTION : "is paid for in"

    USER {
        ObjectId _id
        string username "unique, lower case"
        string email "unique, lower case"
        string password "bcrypt hash, hidden by default"
        string role "client, freelancer or admin"
        boolean isActive
        number tokenVersion "raised on logout or deactivation"
    }
    GIG {
        ObjectId _id
        ObjectId freelancer "owner, from the token"
        string title "3 to 100 characters, no HTML"
        string description "20 to 2000 characters, no HTML"
        string category "fixed list of 9"
        number price "R1 to R1 000 000"
        number deliveryTime "1 to 365 days"
        boolean isActive "false after a soft delete"
        date deletedAt
    }
    BOOKING {
        ObjectId _id
        ObjectId client
        ObjectId freelancer
        ObjectId gig
        string gigTitle "copied when booked"
        number price "copied from the gig"
        string status "pending, confirmed, rejected, cancelled or completed"
        string notes "up to 500 characters"
    }
    TRANSACTION {
        ObjectId _id
        ObjectId booking "unique, one per booking"
        ObjectId client
        ObjectId freelancer
        ObjectId gig
        number amount "same as the booking price"
        string currency "ZAR"
        string status "completed or refunded"
        string reference "unique, TXN-..."
    }
```

A few rules in the model carry a lot of the security:

* **Passwords are never selected by default** (`select: false`). Only the login code asks for the hash, and `toSafeJSON()` returns neither the hash nor `tokenVersion`.
* **Usernames and emails are unique indexes**, so a duplicate is refused by the database even if two registrations arrive at the same moment.
* **A booking copies the gig's title and price** when it is made. Editing or deleting the gig later does not change what the client paid.
* **One transaction per accepted booking** is enforced by a unique index on `booking`, and every transaction has a unique reference. Pending and rejected bookings correctly have no transaction.
* **Indexes** on the owner and date fields keep the per-user lists fast, because every list query is filtered by the user in the token.

---

## Data Flow Diagrams

The diagrams use the usual data flow notation: rectangles are external entities (people or systems outside HustleHub+), rounded boxes are processes numbered P1, P2 and so on, cylinders are data stores, and labelled arrows are the data that moves between them. Each process number matches the numbered step underneath the diagram, so P3 is explained in step 3. To keep the diagrams readable, the person appears twice, once at the top sending the request and once at the bottom receiving the reply, and the dotted arrows are the refusals.

### Level 0: Context Diagram

```mermaid
flowchart LR
    Client["Client"]
    Freelancer["Freelancer"]
    Admin["Administrator"]
    System(("HustleHub+"))
    Atlas[("MongoDB Atlas")]

    Client <-->|"sends registration, login, searches, bookings and cancellations;<br/>receives gigs, confirmations, own bookings and payments"| System
    Freelancer <-->|"sends registration, login and gig details;<br/>receives own gigs, bookings received, payments and income"| System
    Admin <-->|"sends login, deactivate and reactivate requests;<br/>receives all users, bookings and payments"| System
    System <-->|"users, gigs, bookings, transactions"| Atlas
```

* Every flow between a person and HustleHub+ crosses the trust boundary over HTTPS and carries either a password (registration and login only) or a JWT.
* Bookings, payments and income only reach the users they belong to, and the client and freelancer on a booking see each other's username and email. Active gigs are visible to every logged-in user, and only the administrator sees every account and record.
* The database is reached only by the API, over an encrypted connection, with credentials that live in `backend/.env`.

### Registration

```mermaid
flowchart TB
    U["Visitor<br/>Register page or Postman"]
    P1("P1 Receive request<br/>HTTPS, headers, CORS,<br/>auth rate limit")
    P2("P2 Validate and<br/>normalise input")
    P3("P3 Check for<br/>duplicates")
    P4("P4 Hash password<br/>bcrypt, cost 12")
    P5("P5 Save user")
    P6("P6 Reply")
    D1[("D1 Users")]
    R["Visitor<br/>receives the reply"]

    U -->|"username, email, password, role"| P1
    P1 -->|"request body"| P2
    P2 -->|"clean values"| P3
    P3 <-->|"find by email or username;<br/>existing user or none"| D1
    P3 -->|"new account details"| P4
    P4 -->|"details with password hash"| P5
    P5 -->|"insert user"| D1
    P5 -->|"safe user details"| P6
    P6 -->|"201, no token and no hash"| R
    P1 -.->|"429 too many attempts"| R
    P2 -.->|"422 field messages"| R
    P3 -.->|"409 EMAIL_TAKEN or USERNAME_TAKEN"| R
```

1. The visitor submits the Register page (or a Postman request). The request crosses the trust boundary over HTTPS and passes Helmet, the CORS allow-list, the sanitisers and the authentication rate limit, which registration and login share (20 requests per 15 minutes per IP address).
2. `validateRegister` checks every field against an allow-list. The username must be 3 to 30 letters, numbers or underscores. The email must be a valid address, and it is lower-cased and normalised. The password needs at least 12 characters with a lower-case letter, an upper-case letter, a number and a special character. The role may only be `client` or `freelancer`, so `admin` is refused. Any failure returns `422` with one message per problem, without echoing the submitted values.
3. The controller looks for an existing user with the same email or the same username. A match returns `409` with the code `EMAIL_TAKEN` or `USERNAME_TAKEN`. The unique indexes back this up: if two identical registrations arrive together, the database refuses the second one and the error handler turns it into a `409` as well.
4. The password is hashed with bcrypt at a cost of 12. The plain password is never stored, logged or returned.
5. The user is saved with the chosen role, `isActive: true` and `tokenVersion: 0`.
6. The API replies `201` with the safe user details only. No token is issued at registration, because creating an account should not by itself log anyone in. The React app moves to the Log in page with the message "Account created. You can log in now."

### Login

```mermaid
flowchart TB
    U["User<br/>Log in page or Postman"]
    P1("P1 Receive request<br/>auth rate limit")
    P2("P2 Validate<br/>email and password")
    P3("P3 Find user<br/>by email")
    P4("P4 Compare password<br/>with bcrypt")
    P5("P5 Check account<br/>is active")
    P6("P6 Record login<br/>and sign JWT")
    D1[("D1 Users")]
    R["User<br/>receives the reply"]

    U -->|"email, password"| P1
    P1 -->|"request body"| P2
    P2 -->|"email, password"| P3
    P3 <-->|"find by email;<br/>user with hash, or none"| D1
    P3 -->|"stored hash, or a dummy hash"| P4
    P4 -->|"password matches"| P5
    P5 -->|"active user"| P6
    P6 -->|"lastLogin"| D1
    P6 -->|"200, token and safe user details"| R
    P1 -.->|"429 too many attempts"| R
    P2 -.->|"422 field messages"| R
    P4 -.->|"401 Invalid email or password"| R
    P5 -.->|"403 ACCOUNT_DEACTIVATED"| R
```

1. The Log in page posts the email and password over HTTPS. The authentication rate limit applies, and after 20 attempts in 15 minutes from one IP address the API answers `429` with a `Retry-After` header.
2. `validateLogin` only checks that the email is a valid address and that a password was sent. The registration password rules are deliberately not repeated, because they would describe the policy to an attacker without needing an account.
3. The user is looked up by the lower-cased email. This is the only query that asks for the password hash.
4. bcrypt compares the password with the stored hash. If no user was found, the comparison still runs against a fixed dummy hash, which helps reduce the timing difference between an unknown email and a wrong password. Both return the same `401` with "Invalid email or password." and the code `INVALID_CREDENTIALS`.
5. The account status is checked only after a correct password, so a deactivated account gets `403 ACCOUNT_DEACTIVATED`. Someone without the password cannot find out that an account was deactivated.
6. `lastLogin` is saved and a JWT is signed with HS256. It holds `sub` (the user ID), the username, the role, `tokenVersion`, the issuer `hustlehub-plus`, the audience `hustlehub-plus-api` and a one-hour expiry. The React app keeps the token in memory with a copy in `sessionStorage`, and after a page refresh it asks `GET /auth/me` who the token belongs to, so the role shown in the app always comes from the server.

### Requesting a Booking and Freelancer Approval

```mermaid
flowchart TB
    C["Client<br/>Book this gig page"]
    P1("P1 Receive request<br/>booking rate limit")
    P2("P2 Check token, load user,<br/>role must be client")
    P3("P3 Validate<br/>gigId, notes, date")
    P4("P4 Load gig and check<br/>it can be booked")
    P5("P5 Create pending booking<br/>with the gig's price")
    P6("P6 Freelancer accepts<br/>or rejects")
    P7("P7 On acceptance only:<br/>record transaction")
    D1[("D1 Users")]
    D2[("D2 Gigs")]
    D3[("D3 Bookings")]
    D4[("D4 Transactions")]
    R["Client<br/>receives the reply"]

    C -->|"Bearer token, gigId, notes"| P1
    P1 -->|"request"| P2
    P2 <-->|"user ID from the token;<br/>role, isActive, tokenVersion"| D1
    P2 -->|"request from a client"| P3
    P3 -->|"gigId"| P4
    P4 <-->|"find gig;<br/>owner, title, price, isActive"| D2
    P4 -->|"gig details"| P5
    P5 -->|"insert booking"| D3
    P5 -->|"201, pending request"| R
    P5 -->|"pending booking"| P6
    P6 -->|"reject: update status"| D3
    P6 -->|"accept: booking and amount"| P7
    P7 -->|"insert transaction"| D4
    P7 -->|"set confirmed"| D3
    P7 -->|"accepted booking and transaction"| R
    P1 -.->|"429 after 10 booking requests"| R
    P2 -.->|"401 or 403"| R
    P3 -.->|"422 field messages"| R
    P4 -.->|"404 or 400"| R
```

1. The client clicks **Request Booking** on the Book this gig page. `POST /api/v1/bookings` has its own limit of 10 requests per 15 minutes per IP address, on top of the general API limit. The limit is checked before anything else, so refused attempts count too.
2. `authMiddleware` verifies the JWT, loads the user from the database, and refuses a user who no longer exists, a deactivated account or a revoked token. `authorize('client')` then refuses freelancers and administrators with `403`.
3. `validateBooking` requires a valid MongoDB ID for `gigId`, limits notes to 500 characters (escaped), and checks that a scheduled date, if given, is a real date. Anything else in the body, such as a `price`, is ignored.
4. The gig is loaded from the database. A gig that does not exist returns `404`, and a deleted gig returns `400` "This gig is no longer available". As a second line of defence, nobody can book their own gig.
5. The booking is created as `pending` with the client ID from the token, and with the freelancer, title and **price copied from the gig in the database**. The API replies `201` with the pending booking and no transaction. A client therefore cannot confirm their own request or create their own payment record.
6. The assigned freelancer sees the pending request and uses `PATCH /bookings/:id/accept` or `PATCH /bookings/:id/reject`. Both the route and controller require the freelancer role, and the controller compares the booking's freelancer ID with the authenticated user's ID. Another freelancer cannot decide it.
7. Rejection changes the status to `rejected` and creates no transaction. Acceptance creates one completed simulated-payment transaction and then changes the booking to `confirmed`. A repeated decision returns `409`. If saving the confirmed state fails, the newly created transaction is removed so the records remain consistent.

The same flow as a sequence diagram, in time order:

```mermaid
sequenceDiagram
    autonumber
    actor C as Client
    participant R as React app
    participant A as API (Express)
    participant M as MongoDB
    C->>R: Clicks Request Booking
    R->>A: POST /api/v1/bookings with the token, gigId and notes
    A->>A: Booking rate limit (10 per 15 minutes)
    A->>M: Load the user from the token
    M-->>A: Role, isActive, tokenVersion
    A->>A: Role must be client, then validate gigId, notes and date
    A->>M: Find the gig
    M-->>A: Owner, title, price, isActive
    A->>A: Gig exists and is active, and the client is not its owner
    A->>M: Insert pending booking with the gig's title and price
    A-->>R: 201 with pending booking (no transaction)
    R-->>C: Booking request sent
    actor F as Freelancer
    F->>R: Accepts or rejects the request
    R->>A: PATCH /bookings/:id/accept or /reject
    A->>M: Verify booking.freelancer equals token user
    alt Freelancer rejects
        A->>M: Set booking status to rejected
    else Freelancer accepts
        A->>M: Insert completed simulated transaction
        A->>M: Set booking status to confirmed
    end
```

The booking appears on the assigned freelancer's bookings page because `GET /api/v1/bookings` filters by the freelancer ID in their token. Only that freelancer sees the Accept and Reject controls.

### Income Summary

```mermaid
flowchart TB
    F["Freelancer<br/>Income page"]
    P1("P1 Check token,<br/>role must be freelancer")
    P2("P2 Load this freelancer's<br/>completed transactions")
    P3("P3 Add up totals<br/>per gig and per month")
    D2[("D2 Gigs")]
    D4[("D4 Transactions")]
    R["Freelancer<br/>receives the summary"]

    F -->|"Bearer token"| P1
    P1 -->|"user ID from the token"| P2
    P2 <-->|"freelancer = token user, status = completed;<br/>matching transactions"| D4
    D2 -->|"gig titles"| P2
    P2 -->|"transactions with titles"| P3
    P3 -->|"200, total, paid bookings,<br/>per gig and per month"| R
    P1 -.->|"401, or 403 for<br/>clients and admins"| R
```

1. `GET /api/v1/income/summary` needs a valid token and the freelancer role. Clients and administrators get `403`.
2. The query always uses the user ID from the token, never an ID from the request, and it only counts `completed` transactions, so a cancelled (refunded) booking drops out of the income automatically.
3. The totals are calculated on every request instead of being stored, so the income can never disagree with the payments that were recorded. A gig that was deleted later keeps its title in the summary. The page shows R0.00 and a short explanation when there is no income yet.

---

## Roles and Access Control

### Permissions by Role

| Action | Client | Freelancer | Admin | Enforced by |
| --- | :---: | :---: | :---: | --- |
| Register an account | Yes | Yes | No (created from `.env`) | Role allow-list in validation |
| Browse, search and view active gigs | Yes | Yes | Yes | Valid token |
| View a deleted gig | No | Own only | Yes | `getGig` answers `404` to everyone else |
| Create a gig | No | Yes | No | `authorize('freelancer')` |
| Edit or delete a gig | No | Own only | No | `authorize('freelancer')` and an owner check (`403 NOT_GIG_OWNER`) |
| See My gigs | No | Own only | No | `authorize('freelancer')` and a query filtered by the token's user ID |
| Book a gig | Yes | No | No | `authorize('client')` and the booking rate limit |
| List bookings | Own | Received | All | Query filtered by role and token user ID |
| Open one booking | Own | Received | Yes | `belongsTo` check (`403`) |
| Accept or reject a pending booking | No | Own gigs only | No | `authorize('freelancer')`, booking-freelancer ownership check and pending-state check |
| Cancel a booking | Own | No | No | `authorize('client')` and a client check (`403`) |
| List payments | Own | Received | All | Query filtered by role and token user ID |
| Open one payment | Own | Received | Yes | Client or freelancer check (`403`) |
| See the income summary | No | Own only | No | `authorize('freelancer')` and the token's user ID |
| List users or open a user | No | No | Yes | `authorize('admin')` on the whole admin router |
| Deactivate or reactivate a user | No | No | Yes, but not themselves | `authorize('admin')`, and self-deactivation is refused |

### How Access Control Is Enforced

Access is checked in four layers, all on the server:

1. **Authentication on every protected route.** Each router applies `authMiddleware`, which verifies the token and loads the user from MongoDB. The role and the active status used for every later decision come from the database, not from the token, so deactivating an account takes effect on its very next request.
2. **Function-level checks.** `authorize(...roles)` sits in front of every route that only some roles may use and answers `403 FORBIDDEN` to everyone else. This addresses broken function level authorisation (OWASP, 2023).
3. **Object-level checks.** Before a controller changes or shows a single record, it loads the record and compares its owner with the user ID from the token: the gig's freelancer, the booking's client or freelancer, the transaction's client or freelancer. Broken object level authorisation is the first risk in the OWASP API Security Top 10 (OWASP, 2023). Rennhard et al. (2022) detect it by replaying requests made by one user with another user's session, and the Postman collection applies the same idea with a second client and a second freelancer who try to open, change, cancel and delete records that are not theirs.
4. **Query scoping and trusted values.** Lists are always filtered by the user ID from the token. Owners and prices are never read from the request body, and only allow-listed fields can be written to a gig, which prevents mass assignment.

OWASP's Authorization Cheat Sheet points out that role checks on their own handle decisions about individual records poorly, and recommends attribute or relationship-based checks for application development (OWASP, 2026a). The brief asks for role-based access control, so roles decide which functions a user can reach, and the ownership checks in layer 3 add the relationship-based decision for each record.

The frontend's `ProtectedRoute`, `RoleRoute` and role-based navigation only improve the experience. Someone who edits the JavaScript in their browser to reveal a hidden page still gets `403` from the API.

### Frontend Pages

| Page | Route | Who can open it |
| --- | --- | --- |
| Log in | `/login` | Anyone |
| Register | `/register` | Anyone |
| Browse gigs | `/gigs` | Any logged-in user |
| Gig details | `/gigs/:id` | Any logged-in user |
| Book a gig | `/gigs/:gigId/book` | Clients |
| Bookings | `/bookings` | Any logged-in user (each sees their own) |
| Payments | `/transactions` | Any logged-in user (each sees their own) |
| My gigs | `/freelancer/gigs` | Freelancers |
| New gig and Edit gig | `/freelancer/gigs/new` and `/freelancer/gigs/:id/edit` | Freelancers (the API only accepts edits from the owner) |
| Income | `/freelancer/income` | Freelancers |
| Users | `/admin/users` | Administrators |

A visitor who is not logged in is sent to Log in and brought back to the page afterwards. A logged-in user without the right role sees "Access denied" with a link back to the gigs. Any other address shows "Page not found".

---

## API Endpoints

**Base URL:** `https://localhost:5000`. Every route is under `/api/v1` except the health check.

### Response Format

A successful reply wraps the result in `data`:

```json
{
  "success": true,
  "data": { "gig": { "_id": "6708c5...", "title": "Logo design", "price": 850 } }
}
```

An error reply always has `success: false` and a message that is safe to show to a user. Most error replies also carry a machine-readable code, and validation errors list each problem by field:

```json
{
  "success": false,
  "message": "Validation failed.",
  "error": { "code": "VALIDATION_FAILED" },
  "errors": [{ "field": "email", "message": "Please provide a valid email address." }]
}
```

### Authentication

| Method | Endpoint | Access | Success | Main errors |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public, auth rate limit | `201` safe user details | `409` email or username taken, `422`, `429` |
| `POST` | `/api/v1/auth/login` | Public, auth rate limit | `200` token and user | `401` invalid credentials, `403` deactivated, `422`, `429` |
| `GET` | `/api/v1/auth/me` | Logged in | `200` user | `401` |
| `POST` | `/api/v1/auth/logout` | Logged in | `200`, every older token revoked | `401` |
| `GET` | `/api/v1/auth/protected` | Logged in | `200` greeting (kept from Part 1) | `401` |

### Gigs

| Method | Endpoint | Access | Success | Main errors |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/gigs` | Logged in | `200` active gigs and paging details | `401`, `422` |
| `GET` | `/api/v1/gigs/mine` | Freelancer | `200` own gigs, deleted ones included | `401`, `403` |
| `GET` | `/api/v1/gigs/:id` | Logged in | `200` gig | `404` missing, or deleted and not yours; `422` invalid ID |
| `POST` | `/api/v1/gigs` | Freelancer | `201` gig, owner taken from the token | `403`, `422` |
| `PATCH` | `/api/v1/gigs/:id` | Owner | `200` updated gig | `403 NOT_GIG_OWNER`, `404`, `409 GIG_INACTIVE`, `422` |
| `DELETE` | `/api/v1/gigs/:id` | Owner | `200` soft delete | `403 NOT_GIG_OWNER`, `404`, `422` |

`GET /api/v1/gigs` accepts `q` (search text, up to 100 characters), `category`, `minPrice`, `maxPrice`, `page` and `limit` (1 to 50, default 12). Only active gigs are returned.

### Bookings

| Method | Endpoint | Access | Success | Main errors |
| --- | --- | --- | --- | --- |
| `POST` | `/api/v1/bookings` | Client, booking rate limit | `201` pending booking (no transaction yet) | `400` gig no longer available, `403`, `404`, `422`, `429` |
| `GET` | `/api/v1/bookings` | Logged in | `200` own (client), received (freelancer) or all (admin) | `401` |
| `GET` | `/api/v1/bookings/:id` | The booking's client or freelancer, or admin | `200` booking | `400` invalid ID, `403`, `404` |
| `PATCH` | `/api/v1/bookings/:id/accept` | Freelancer assigned to the booking | `200`, booking confirmed and transaction created | `403`, `404`, `409` already decided |
| `PATCH` | `/api/v1/bookings/:id/reject` | Freelancer assigned to the booking | `200`, booking rejected with no transaction | `403`, `404`, `409` already decided |
| `PATCH` | `/api/v1/bookings/:id/cancel` | The client who made the booking | `200`; confirmed payment is refunded | `403`, `404`, `409` final state |

### Transactions and Income

| Method | Endpoint | Access | Success | Main errors |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/transactions` | Logged in | `200` own (client), received (freelancer) or all (admin) | `401` |
| `GET` | `/api/v1/transactions/:id` | The payment's client or freelancer, or admin | `200` transaction | `400` invalid ID, `403`, `404` |
| `GET` | `/api/v1/income/summary` | Freelancer | `200` total, paid bookings, per gig, per month | `401`, `403` |

### Administration

| Method | Endpoint | Access | Success | Main errors |
| --- | --- | --- | --- | --- |
| `GET` | `/api/v1/admin/users` | Admin | `200` users, optional `role`, `isActive` and `search` filters | `400` unknown role, `401`, `403` |
| `GET` | `/api/v1/admin/users/:id` | Admin | `200` user | `400` invalid ID, `404` |
| `PATCH` | `/api/v1/admin/users/:id/deactivate` | Admin | `200`, the user's tokens revoked | `400` own account or already inactive, `404` |
| `PATCH` | `/api/v1/admin/users/:id/activate` | Admin | `200` | `400` already active, `404` |

### Health Check

| Method | Endpoint | Access | Success |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | `200` status, version `2.0.0` and the list of route groups |

### Example Requests

Register a freelancer:

```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "username": "thabo_demo",
  "email": "thabo.demo@example.com",
  "password": "Freelance!Pass2026",
  "role": "freelancer"
}
```

Log in, then send the token on every other request as `Authorization: Bearer <token>`:

```http
POST /api/v1/auth/login
Content-Type: application/json

{ "email": "thabo.demo@example.com", "password": "Freelance!Pass2026" }
```

Create a gig as that freelancer (the owner comes from the token, not the body):

```http
POST /api/v1/gigs
Authorization: Bearer <freelancer token>
Content-Type: application/json

{
  "title": "Logo design",
  "description": "A clean, modern logo with three revisions included.",
  "category": "design",
  "price": 850,
  "deliveryTime": 3
}
```

Book the gig as a client (any `price` sent here is ignored):

```http
POST /api/v1/bookings
Authorization: Bearer <client token>
Content-Type: application/json

{ "gigId": "<gig _id>", "notes": "Please use blue and white." }
```

A second freelancer who tries to change that gig is refused with `403`, because the owner check compares the gig's `freelancer` field with the user ID in the token:

```http
PATCH /api/v1/gigs/<gig _id>
Authorization: Bearer <another freelancer's token>
Content-Type: application/json

{ "price": 1 }
```

```json
{
  "success": false,
  "message": "You can only update your own gigs.",
  "error": { "code": "NOT_GIG_OWNER" }
}
```

---

## Security Measures

Each control below says what it protects against, how it works in HustleHub+, and why it was chosen. The threat table at the end maps the controls to the OWASP Top 10:2025 (OWASP, 2025) and the OWASP API Security Top 10 (OWASP, 2023), together with the risk that remains.

### HTTPS and HSTS

Every request to this API carries either a password or a bearer token. Over plain HTTP both would travel as readable text and could be copied or changed by anyone on the network path, which would make the password hashing and the token signing pointless.

* The API runs on HTTPS with a locally generated certificate (`npm run generate-cert`). The Vite development server reuses the same certificate, so the browser never talks to either server over plain HTTP.
* Helmet sends `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`. A browser that has reached the site over HTTPS refuses to fall back to HTTP for a year, and the CSP directive `upgrade-insecure-requests` upgrades any stray `http://` request.
* The connection from the API to MongoDB Atlas is encrypted as well, and the connection string with the database password exists only in `backend/.env`.
* In development, a missing certificate makes the server fall back to HTTP and say so clearly. With `NODE_ENV=production`, a missing certificate stops the server instead. The self-signed certificate is for local use only; a deployment would use one issued by a trusted certificate authority.

### Password Storage

* Passwords are hashed with bcrypt at a cost of 12, and each hash has its own salt. The cost is read from `BCRYPT_SALT_ROUNDS` and checked every time a password is hashed (10 to 15), so a wrong value makes the hashing fail with an error instead of quietly producing weaker hashes.
* Only the hash is stored. The schema marks it `select: false`, so no query returns it unless the login code asks for it, and the API never sends it back.
* bcrypt was chosen over a general-purpose hash such as SHA-256 because it is deliberately slow and salted, which makes offline guessing expensive if the database ever leaks. OWASP now recommends Argon2id first, describes bcrypt as suitable where Argon2id and scrypt are not available, and asks for a work factor of at least 10 with input limited to 72 bytes (OWASP, 2026e). The cost of 12 is above that minimum. bcrypt was kept because it was already in use and tested from Part 1; the 72-byte limit and a move to Argon2id are listed under Known Limitations.
* New passwords need at least 12 characters with a lower-case letter, an upper-case letter, a number and a special character. The rules apply at registration only, and passwords are never trimmed. NIST's current guidance prefers length over composition rules (at least 15 characters for a password used on its own, no required character mixes) and asks for new passwords to be checked against a list of common and breached passwords (Temoshok et al., 2025). The Part 1 policy was kept for this part, and the change is planned (see Known Limitations).

### JSON Web Tokens and Sessions

After a successful login the API signs a JWT, and every protected request must send it as `Authorization: Bearer <token>`.

* **Algorithm pinned.** Tokens are signed with HS256, and verification only accepts HS256. Hardcoding the accepted algorithm stops a forged token from choosing `none` or a different algorithm in its header (OWASP, 2026d).
* **Claims checked.** The signature, issuer (`hustlehub-plus`), audience (`hustlehub-plus-api`) and expiry are all verified, so a token made for another service is refused even if it were signed with the same secret.
* **Strong secret.** `JWT_SECRET` comes from `.env`, and the server refuses to start if it is shorter than 32 characters.
* **Short lifetime.** Tokens last one hour (`JWT_EXPIRES_IN=1h`). Part 1's example configuration used seven days.
* **Revocation.** A JWT can be checked without asking the server that issued it, but for the same reason it cannot be revoked on its own, which is why short lifetimes are used (Bucko et al., 2023). OWASP suggests keeping a denylist when tokens are used for sessions (OWASP, 2026d). HustleHub+ stores a `tokenVersion` number on each user and puts it in the token. `authMiddleware` compares the two on every request. Logging out raises the number, so every older token is refused with `401 TOKEN_INVALIDATED`. Deactivation raises it as well: while the account is deactivated every request gets `403 ACCOUNT_DEACTIVATED`, and after it is reactivated the old tokens still fail, so the user has to log in again.
* **Current role and status.** `authMiddleware` loads the user from the database on every request. A deleted user gets `401`, a deactivated user gets `403`, and the role used for authorisation is the one in the database, not the one written into the token.
* **Storage in the browser.** The React app keeps the token in memory with a copy in `sessionStorage` so a refresh does not log the user out. It never uses `localStorage`. OWASP advises against keeping session identifiers in `localStorage` and recommends `sessionStorage` when the data does not need to persist, while warning that a single cross-site scripting flaw can read either (OWASP, 2026c). `sessionStorage` is also cleared when the tab is closed, which matters on shared lab computers. An `httpOnly` cookie would hide the token from scripts completely, but it would bring back cross-site request forgery and need CSRF protection, so the group kept bearer tokens and relies on the strict CSP and React's output escaping to keep scripts out.
* **Expired sessions.** When any request other than login or registration returns `401`, the app clears the token and shows "Your session has expired. Please log in again."

### Input Validation

Every route that accepts a request body or search filters runs `express-validator` rules before the controller (the admin user list checks its filters in the controller instead). The rules are allow-lists: a value outside them is refused with `422`, and fields a route does not expect are ignored rather than stored.

| Input | Rules |
| --- | --- |
| Registration | Username 3 to 30 letters, numbers or underscores; valid email (normalised); password as described above; role `client` or `freelancer` only |
| Login | Valid email and a password that is present. The password policy is not repeated, so the login form does not describe it to an attacker |
| Gig create | Title 3 to 100 characters and description 20 to 2000 characters (both counted after HTML is removed); category from a fixed list of nine; price 1 to 1 000 000; delivery time a whole number from 1 to 365 days |
| Gig update | The same rules for each field supplied, and at least one field must be supplied |
| Gig browse | Search text up to 100 characters; known category; prices 0 to 1 000 000 with the maximum not below the minimum; page 1 or more; limit 1 to 50 |
| Gig IDs in the URL | Must be a valid MongoDB ID. On the other routes a malformed ID becomes `400 INVALID_ID` through the error handler |
| Booking | `gigId` required and a valid MongoDB ID; notes up to 500 characters, escaped; scheduled date a valid ISO date |

Validation replies list the field and the rule that failed, but never the submitted value. The raw validator output includes the value, and for a password field that value is the password itself, so only the field name and the message are passed on. The Mongoose schemas repeat the key limits as a second line of defence, and the error handler turns their failures into `422` with general messages for the same reason.

### Sanitisation and Injection Prevention

* **NoSQL injection.** MongoDB queries are objects, so a request such as `{ "email": { "$gt": "" } }` could turn "find this email" into "find any user". `express-mongo-sanitize` removes every key that starts with `$` or contains a dot from the body, the query string and the URL parameters, and the validators require plain strings (`isString`, `isEmail`, `isMongoId`), so an operator object is refused before any query runs. The Postman security folder sends exactly this payload to the login route. Awad, Cardoso and Bussador (2024) also conclude that validating input before it reaches a NoSQL database is the main defence against injection.
* **Regular expression abuse.** Search text for gigs and for the admin user list is limited to 100 characters and then escaped before it is placed in a regular expression, so special characters are matched literally and cannot change the meaning of the search or turn it into a slow pattern.
* **Cross-site scripting (XSS).** React escapes everything it renders, and the app never uses `dangerouslySetInnerHTML`. Gig titles and descriptions, which other users see, have all HTML removed by `sanitizeText` during validation and again by a Mongoose setter before storage. `xss-clean` escapes `<` in every request string, and booking notes are escaped by their validator. The CSP is the second layer behind all of this, not a replacement for it (OWASP, 2026b).
* **Mass assignment and price tampering.** Controllers copy only allow-listed fields from the body. The owner of a gig and the client and price of a booking never come from the request, and the only role a request can choose is `client` or `freelancer`, at registration (OWASP, 2023).
* **Parameter pollution.** `hpp` keeps a single value when a query parameter is repeated, so `?category=design&category=music` cannot become an array that behaves differently from what the validator checked.

### Rate Limiting

| Limiter | Applies to | Limit per IP address | Reply when exceeded |
| --- | --- | --- | --- |
| General | Every request under `/api` | 100 per 15 minutes | `429` "Too many requests from this IP, please try again later." |
| Authentication | `/api/v1/auth/login` and `/api/v1/auth/register` (one shared count) | 20 per 15 minutes | `429` "Too many authentication attempts, please try again later." |
| Booking | `POST /api/v1/bookings` | 10 per 15 minutes | `429` "Too many bookings created. Please try again later." |

* Every response from the rate-limited routes carries `RateLimit-Policy`, `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset`, so a client can see how much of its budget is left. (Requests refused earlier, for example by CORS or the JSON parser, are not counted.) A `429` also carries `Retry-After` with the number of seconds to wait, and the React app shows the server's message.
* Login and registration are the targets of password guessing and credential stuffing, where attackers try usernames and passwords leaked from other sites (Pal et al., 2022). NIST requires verifiers to limit failed authentication attempts (Temoshok et al., 2025). The authentication limiter is mounted before the routes, so failed attempts are counted, which is exactly the traffic the limit exists to slow down.
* The booking limit slows a script that tries to flood the database with bookings and transactions, which the OWASP API Security Top 10 lists as unrestricted resource consumption (OWASP, 2023). The 100 KB body limit and the maximum page size of 50 gigs serve the same purpose.
* All values can be changed in `.env` (`RATE_LIMIT_*`, `AUTH_RATE_LIMIT_*`, `BOOKING_RATE_LIMIT_*`).
* Account lockout was rejected because anyone could lock a real user out by typing wrong passwords on purpose. The limits are kept in memory, which is enough for one server; the consequences are listed under Known Limitations.

### Security Headers and Content Security Policy

Helmet sets the headers on every response from Express, including the pages of the built React app. This is the Content Security Policy the server sends:

```text
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self';
font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none';
script-src-attr 'none'; upgrade-insecure-requests
```

| Directive | What it blocks |
| --- | --- |
| `default-src 'self'` | Anything not covered below may only load from the same origin |
| `script-src 'self'` | Inline scripts and scripts from other sites, so an injected `<script>` tag does not run. There is no `'unsafe-inline'` or `'unsafe-eval'` |
| `script-src-attr 'none'` | Inline event handlers such as `onerror="..."` |
| `style-src 'self'` | Inline styles and style sheets from other sites |
| `img-src 'self' data:` | Images from other sites, which could be used to leak data in a URL |
| `connect-src 'self'` | `fetch` and other script requests to any other server, which makes it harder for injected code to send stolen data away |
| `font-src 'self'` | Fonts from other sites |
| `object-src 'none'` | Plugins and embedded objects |
| `base-uri 'self'` | An injected `<base>` tag that would redirect every relative link |
| `form-action 'self'` | Forms that submit to another site |
| `frame-ancestors 'none'` | Other sites placing HustleHub+ in a frame (clickjacking). This directive makes `X-Frame-Options` obsolete in modern browsers (OWASP, 2026b) |
| `upgrade-insecure-requests` | Any `http://` request from the page, which is upgraded to HTTPS |

Such a strict policy works because Vite bundles all JavaScript and CSS into files served from the same origin, the frontend loads nothing from a CDN, and Express serves the built app itself. The policy therefore needs no exceptions. Roth et al. (2021) note that the vast majority of policies in the wild can be bypassed, and found that inline scripts and inline event handlers were the usual roadblocks, often "solved" by adding `'unsafe-inline'` instead of refactoring. Keeping the React code free of inline scripts and handlers avoids that trap.

Helmet also sends:

| Header | Value | Purpose |
| --- | --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` | HTTPS only, for a year |
| `X-Content-Type-Options` | `nosniff` | Stops the browser guessing a different file type |
| `Referrer-Policy` | `no-referrer` | URLs are not passed on to other sites |
| `Cross-Origin-Opener-Policy` | `same-origin` | Other windows cannot keep a handle on the page |
| `Cross-Origin-Resource-Policy` | `same-origin` | Other sites cannot embed the API's responses |
| `X-Frame-Options` | `SAMEORIGIN` | Clickjacking protection for older browsers |
| `X-DNS-Prefetch-Control`, `X-Permitted-Cross-Domain-Policies`, `X-Download-Options`, `Origin-Agent-Cluster` | Restrictive values | Smaller attack surface in older browsers and plugins |
| `X-XSS-Protection` | `0` | Turns off the old browser XSS filter, which caused problems of its own |

Helmet also removes the `X-Powered-By` header, so responses do not announce that the server runs Express. The Vite development server does not send these headers, so the CSP is checked on the built app at `https://localhost:5000`.

### CORS

Browsers only allow pages from other origins to call the API if the API says so. The allowed origins come from `CORS_ORIGIN` and are never copied from the request, so a page on another website cannot read the API's replies through a user's browser. A request from any other origin is refused with `403 CORS_ORIGIN_NOT_ALLOWED`. Browsers send an `Origin` header even on same-origin `POST` requests, which is why both `https://localhost:5173` (Vite) and `https://localhost:5000` (the built app) are in the list. Requests without an `Origin` header, such as those from Postman or curl, are allowed so the API can be tested.

### Error Handling

Errors that are thrown or passed on with `next(error)` all end in `middleware/errorHandler.js`. Guards and controllers that refuse a request directly use the same `success` and `message` fields, so the React app can handle every failure the same way, and nothing internal leaks out.

| Situation | Status | Code |
| --- | :---: | --- |
| Body is not valid JSON | `400` | `INVALID_JSON` |
| Body larger than 100 KB | `413` | `PAYLOAD_TOO_LARGE` |
| Malformed MongoDB ID, for example `/api/v1/bookings/abc` | `400` | `INVALID_ID` |
| Mongoose schema rule broken | `422` | `VALIDATION_FAILED`, with a general message per field |
| Duplicate value in a unique index | `409` | `EMAIL_TAKEN`, `USERNAME_TAKEN` or another `<FIELD>_TAKEN` |
| Error raised on purpose with a 4xx status (for example CORS, ownership) | Its own status | Its own code |
| Unknown API route | `404` | `NOT_FOUND` |
| Anything unexpected | `500` | `INTERNAL_ERROR`, "An unexpected error occurred." |

Unexpected errors are logged on the server with their stack trace, method and URL, while the client only receives the general message. Mongoose's own messages can contain the value that was sent, so they are replaced with general wording before they leave the server. The `500` reply never includes a stack trace, a file path or a configuration value.

### Secrets and Configuration

* `.env` files and certificate files (`*.pem`) are listed in `.gitignore` and are never committed. `backend/.env.example` documents every setting without any real value.
* The MongoDB connection string and the admin password are shared privately within the group and exist only in each member's `backend/.env`.
* The admin account is created by `scripts/seedAdmin.js` when the server starts, from `ADMIN_USERNAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. It is created only once, an existing account is never changed, and the registration route can never create an admin.
* The Postman collection holds no real credentials. The only stored password is a throwaway one for the test accounts that the collection creates for itself. The admin's details are passed to Newman at run time with `--env-var`, `combine-parts.js` drops every other token, password or secret variable, and the HTML report is generated with `--reporter-htmlextra-skipSensitiveData`.

### Frontend Security

* All API calls go through `src/api/client.js`, which adds the token, reads replies safely even when they are empty or not JSON, and turns errors into messages that are safe to display.
* The interface never shows tokens, password hashes, stack traces or raw server errors. Server failures show a general message, and on the registration and gig forms validation problems appear next to the field they belong to.
* The role used for navigation and page access always comes from the server: from the login reply, and from `GET /auth/me` after a page refresh. It is never read from anything the browser stored or decoded.
* The login and gig forms check the obvious mistakes before sending (empty fields, numbers out of range) so users get quick feedback, but the server's validation is always the one that counts.
* Route guards and hidden links make the app easier to use. They are not security controls, and the API repeats every check.

### Threats, Mitigations and Remaining Risk

| Threat | OWASP category | Mitigation in HustleHub+ | Remaining risk |
| --- | --- | --- | --- |
| A user opens or changes another user's gig, booking or payment by changing an ID | A01:2025 Broken Access Control; API1:2023 Broken Object Level Authorization | Owner checks in the controllers, lists filtered by the token's user, cross-user Postman tests | Every new endpoint needs the same checks |
| A client uses a freelancer or admin function | A01:2025; API5:2023 Broken Function Level Authorization | `authorize(...roles)` with the role loaded from the database | Low |
| A client changes the price or the owner in the request | API3:2023 Broken Object Property Level Authorization | Price and owner taken from the database, allow-listed fields | Low |
| Password guessing and credential stuffing | A07:2025 Authentication Failures | Authentication rate limit, password policy, and the same `401` for unknown emails with a dummy bcrypt comparison to reduce the timing difference | An attacker spread over many IP addresses is slowed but not stopped |
| A stolen or leaked token | A07:2025 | One-hour expiry, revocation through `tokenVersion`, HTTPS only, no `localStorage` | A stolen token works until it expires or the user logs out |
| NoSQL operator injection | A05:2025 Injection | `express-mongo-sanitize`, strict type checks, Mongoose casting | Low |
| Stored XSS through gig text | A05:2025 Injection | `sanitizeText`, `xss-clean`, React's escaping, strict CSP | Low; `xss-clean` is no longer maintained (see Known Limitations) |
| Clickjacking | A02:2025 Security Misconfiguration | `frame-ancestors 'none'` and `X-Frame-Options` | Low |
| Interception of passwords or tokens | A04:2025 Cryptographic Failures | HTTPS, HSTS, `upgrade-insecure-requests`, encrypted connection to Atlas | The local certificate is self-signed |
| Booking spam and oversized requests | API4:2023 Unrestricted Resource Consumption | Booking and general rate limits, 100 KB body limit, page size of at most 50 | Limits are kept in memory |
| Error messages revealing internals | A10:2025 Mishandling of Exceptional Conditions | Central error handler, no stack traces or submitted values | Low |
| Secrets committed to GitHub | A02:2025 Security Misconfiguration | `.env` and `*.pem` ignored, example file without values, Postman without credentials | Depends on every member following the rule |
| Vulnerable or abandoned packages | A03:2025 Software Supply Chain Failures | `npm audit` (no advisories in production packages), lock files committed | Every npm package is code the group did not write. Zahan et al. (2022) show that weak links such as install scripts and maintainers on expired email domains can affect packages with no reported vulnerability |
| No record of security events | A09:2025 Security Logging and Alerting Failures | Every request is logged with method, URL, status and time | Login attempts, bookings and payments are not logged separately yet; this is planned for Part 3 |

---

## Part 3 Docker and Logging

Atlegang's Part 3 work adds a fresh container deployment and structured cloud-ready logging. The root `docker-compose.yml` starts MongoDB, the Express backend and an unprivileged nginx frontend. Only nginx publishes host ports: HTTP `8080` redirects to HTTPS `8443`; the backend and database remain reachable only on the private Compose network. Nginx mounts the local certificate read-only, applies the same CSP and security headers as Express, and proxies `/api` to the backend.

`backend/utils/logger.js` replaces Morgan and the synchronous file logger with Pino and pino-http. Every request receives an `X-Request-Id`. Named events cover the gig, booking, transaction, access-control, rate-limit, administration and unexpected-error paths. Request bodies, query strings, passwords, tokens, cookies and Authorization headers are excluded, while Pino redaction provides an additional safety net. When `AXIOM_TOKEN`, `AXIOM_DATASET` and the regional `AXIOM_EDGE` are configured, the same JSON records are forwarded to Axiom as well as stdout.

The complete setup, event catalogue, Axiom procedure, screenshots checklist, security-review rows and handoff notes are in [Atlegang Part 3 Docker and Logging](documents/ATLEGANG_PART3.md).

---

## Running the Application

### Prerequisites

* **Node.js 20.19 or later and npm.** The MongoDB packages (Mongoose 9 and its driver) need Node.js 20.19 or later, and Vite 8 accepts 20.19 or later in the 20 line, or 22.12 or later. Node.js 21 is not supported.
* **Git**, and **OpenSSL** for the local certificate. On Windows, Git includes OpenSSL at `C:\Program Files\Git\usr\bin\openssl.exe`.
* **A MongoDB connection string.** The group uses a free MongoDB Atlas cluster, and the connection string is shared privately. The computer's IP address must be allowed under **Network Access** in Atlas. A local MongoDB Community Server also works, with a value such as `mongodb://127.0.0.1:27017/hustlehub`.
* **Postman** (optional) to run the API tests in a window instead of with Newman.

### 1. Get the Code

```bash
git clone https://github.com/EMGPRS/insy7314-2026-insy7314-poe-classroom-staplesarlo.git
cd insy7314-2026-insy7314-poe-classroom-staplesarlo
```

### 2. Configure the Backend

Install the backend packages and create a local `.env` file from the example.

Windows Command Prompt:

```bat
cd backend
npm install
copy .env.example .env
```

macOS, Linux or Git Bash:

```bash
cd backend
npm install
cp .env.example .env
```

Then open `backend/.env` and fill in the values below. Only three of them have to be supplied: `MONGODB_URI`, `JWT_SECRET` and `ADMIN_PASSWORD`. The rest can keep the values from `.env.example`. The file is ignored by Git, so the values stay on the computer and never reach GitHub.

| Variable | Purpose | Value |
| --- | --- | --- |
| `PORT` | API port | `5000` |
| `NODE_ENV` | `development` or `production` | `development` |
| `CORS_ORIGIN` | Allowed browser origins, comma-separated | Keep the example value. It must include `https://localhost:5173` and `https://localhost:5000` |
| `MONGODB_URI` | MongoDB connection string | **Supply it.** An Atlas or local MongoDB string (the group's is shared privately; never commit it). Put the database name after the host, as in `...mongodb.net/hustlehub?retryWrites=true`, or MongoDB uses a database called `test` |
| `JWT_SECRET` | Token signing secret, at least 32 characters | **Supply it.** Generate one with the command below |
| `JWT_EXPIRES_IN` | Token lifetime | `1h` |
| `JWT_ISSUER` and `JWT_AUDIENCE` | Token claims | `hustlehub-plus` and `hustlehub-plus-api` |
| `BCRYPT_SALT_ROUNDS` | bcrypt cost, 10 to 15 | `12` |
| `RATE_LIMIT_WINDOW_MS` and `RATE_LIMIT_MAX_REQUESTS` | General limit | `900000` and `100` |
| `AUTH_RATE_LIMIT_WINDOW_MS` and `AUTH_RATE_LIMIT_MAX_REQUESTS` | Login and registration limit | `900000` and `20` |
| `BOOKING_RATE_LIMIT_WINDOW_MS` and `BOOKING_RATE_LIMIT_MAX_REQUESTS` | Booking limit | `900000` and `10` |
| `ADMIN_USERNAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` | Administrator account created when the server starts | `admin`, `admin@hustlehub.local` and **a strong password you supply** (the group shares one) |
| `LOG_LEVEL` | Reserved for the logging planned in Part 3 (not read by the code yet) | `info` |

Generate a JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> **Note:** dotenv treats `#` as the start of a comment, so a value such as `Pass#2026` is read as `Pass`. Avoid `#` in values, or wrap the value in double quotes.

### 3. Create the Local Certificate

From the `backend` folder:

```bash
npm run generate-cert
```

This creates `key.pem` and `cert.pem` in `backend/config/ssl/`. Git ignores both files.

### 4. Start the Backend

In a first terminal, still in the `backend` folder:

```bash
npm run dev
```

The first start prints something like this (the host and database names come from the connection string):

```text
MongoDB connected: <your cluster's host name>
Database: hustlehub
Admin account created
   Username: admin
   Email:    admin@hustlehub.local
Secure server running at https://localhost:5000
Environment: development
Health Check: https://localhost:5000/api/health
Auth Routes: https://localhost:5000/api/v1/auth
```

Later starts print `Admin account already exists` instead. If the line says `HTTP server running at http://localhost:5000 (DEV MODE)`, the certificate is missing: stop the server with Ctrl+C, run step 3 and start it again.

To check that the API is running, open `https://localhost:5000/api/health` in a browser and accept the certificate warning once. The reply is JSON that includes `"status": "OK"` and `"message": "HustleHub+ API is running"`.

### 5. Start the Frontend

In a second terminal, from the repository folder:

```bash
cd frontend
npm install
npm run dev
```

Vite prints `Local: https://localhost:5173/`. Open that address. The development server uses the backend's certificate and forwards every `/api` request to `https://localhost:5000`, so the backend must be running.

### 6. Run the Built App Under the CSP

```bash
cd frontend
npm run build
```

The build goes into `frontend/dist`. Restart the backend if it was running before the first build, then open `https://localhost:5000`. Express now serves the React app from the same origin as the API, with all the Helmet headers and the Content Security Policy. Use this setup to check the headers in the browser's developer tools.

### The Administrator Account

The administrator is created when the backend starts, from `ADMIN_USERNAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD`. If an account with that username or email already exists, nothing is changed. Because the group shares one database, the first member to start the server creates the account, and everyone logs in as admin with the same email and password. `npm run seed:admin` creates the account without starting the server.

### Other Scripts

| Folder | Command | What it does |
| --- | --- | --- |
| `backend` | `npm start` | Starts the API without automatic restarts |
| `backend` | `npm test` | Runs the Jest tests with a coverage report |
| `backend` | `npm run lint` | Checks the code with ESLint |
| `backend` | `npm run format` | Formats the code with Prettier |
| `backend` | `npm run security` | Runs `npm audit` |
| `backend` | `npm run seed:admin` | Creates the admin account without starting the server |
| `backend` | `npm run test:db` | Tests the MongoDB connection string from `.env` on its own, with the password masked |
| `backend` | `npm run verify:persistence` | Connects to the configured MongoDB database and prints safe collection counts plus the five newest saved bookings |
| `frontend` | `npm test` | Runs the Vitest tests once |
| `frontend` | `npm run test:watch` | Runs the tests again whenever a file changes |
| `frontend` | `npm run test:coverage` | Runs the tests with a coverage report |
| `frontend` | `npm run build` | Builds the app into `frontend/dist` |

### Showing That Data Is Saved in MongoDB

The API uses Mongoose models for users, gigs, bookings and transactions; it does not keep these records in arrays or browser storage. To provide direct evidence for the lecturer, first create a gig and booking through the website, then run this in a second terminal:

```powershell
cd backend
npm run verify:persistence
```

The command displays the connected MongoDB host and database name, counts for the four collections, and the five newest booking documents. It deliberately selects only booking IDs, titles, prices, statuses, user IDs and timestamps—never passwords, hashes, tokens or the connection string. In MongoDB Atlas, the same evidence can be shown under **Database → Browse Collections** by opening the configured database and the `users`, `gigs`, `bookings` and `transactions` collections.

For the demonstration video, keep Atlas Browse Collections and the website side by side. Submit a booking, refresh `bookings` to show its saved `pending` document and show that no transaction exists for it. Log in as the assigned freelancer and accept it, then refresh both collections: the same booking must now be `confirmed` and exactly one linked transaction must exist. A rejected request must be `rejected` and must not have a transaction.

---

## Testing

Testing happens at three levels: unit tests for the backend, component tests for the frontend, and a Postman collection that tests the running API end to end, executed with Newman. The flow from the brief was also checked by hand.

| Level | Tool | How to run it | What is counted | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Backend unit tests | Jest and Supertest | `npm test` in `backend` | 37 test cases in 8 suites | All pass | Replace the previous screenshot with the new test run before submission |
| Frontend component tests | Vitest and Testing Library | `npm test` in `frontend` | 43 test cases in 12 files | All pass | Replace the previous screenshot with the new test run before submission |
| API tests | Postman, run with Newman | [The Newman command](#running-the-collection-with-newman) | 81 defined requests and 174 assertions; the rate-limit request repeats | Rerun after setting up the database | Replace the previous Newman report and screenshot after the corrected run |
| Manual end-to-end check | Browser | [The steps below](#manual-end-to-end-check) | The 9 screens of the flow from the brief | Works as described | [Screenshots](#screenshots) |

A test case is one `it` or `test` block, a request is one HTTP call to the API, and an assertion is one check on a reply, so one request usually carries several assertions.

### Backend Tests (Jest)

```bash
cd backend
npm test
```

Expected result:

```text
Test Suites: 6 passed, 6 total
Tests:       28 passed, 28 total
```

The tests replace the database models with Jest mocks, so they run without MongoDB.

| Test file | Tests | What it checks |
| --- | :---: | --- |
| `authController.test.js` | 8 | `409` for a taken email and for a taken username; the password is stored hashed and never returned; the same `401` for an unknown email and a wrong password; `403` for a deactivated account; a token and safe details on success; logout raises `tokenVersion`; `/me` returns the loaded user |
| `errorHandler.test.js` | 7 | `400 INVALID_JSON`; `400 INVALID_ID` instead of `500`; `422` with field messages but no submitted values; `409` for duplicates without the value; own 4xx errors keep their status; a general `500` with the details only in the server log; hand-over to Express when a response has already started |
| `gigController.test.js` | 4 | Browsing returns only active gigs and escapes search characters; the owner comes from the token; a freelancer cannot update another freelancer's gig; delete is a soft delete |
| `gigValidation.test.js` | 4 | HTML and script tags are removed instead of stored; whitespace is tidied; the gig owner is a User reference that bookings can use; the price is stored as a number, new gigs are active by default and `deletedAt` starts empty |
| `incomeController.test.js` | 3 | Only this freelancer's completed transactions are added up, per gig and per month; zeros and empty lists when there is no income; database errors reach the error handler |
| `rateLimiter.test.js` | 2 | `429` after the configured number of login attempts; the authentication limit does not affect other endpoints |

`npm run lint` checks the backend with ESLint and reports no errors.

### Frontend Tests (Vitest and Testing Library)

```bash
cd frontend
npm test
```

Expected result:

```text
Test Files  11 passed (11)
     Tests  41 passed (41)
```

The tests render the real components in a simulated browser (jsdom), type and click the way a user would with Testing Library, and replace the API with mocks, so no server is needed.

| Test file | Tests | What it checks |
| --- | :---: | --- |
| `api/client.test.js` | 5 | The token is sent as a Bearer header and the `data` part of the reply is returned; `422` field messages are kept; a `401` signs the user out; a wrong password is not treated as an expired session; a friendly message when the server cannot be reached |
| `components/NavBar.test.jsx` | 3 | Freelancer links appear only for freelancers; clients see no freelancer or admin links; logging out forgets the token and returns to Log in |
| `components/RouteGuards.test.jsx` | 5 | Visitors who are not logged in go to Log in; a client sees "Access denied" on a freelancer page; a freelancer can open Income; freelancers cannot open the admin page; unknown addresses show "Page not found" |
| `pages/LoginPage.test.jsx` | 3 | Both fields are required before anything is sent; a successful login opens the gigs page; the server's message is shown for wrong details |
| `pages/__tests__/Login.test.jsx` | 3 | The `Login` form component renders its fields, calls `login` on submit and shows an error when login fails |
| `pages/__tests__/Register.test.jsx` | 3 | All required fields render; a successful registration moves on; a duplicate email error from the server is shown |
| `pages/__tests__/BookGig.test.jsx` | 3 | The gig's details render; booking shows the confirmation; a failed booking shows an error |
| `pages/GigPages.test.jsx` | 6 | Browse lists the gigs; search by text and category; a client sees the booking button but not Edit or Delete; the owner can delete after confirming; the gig form checks the fields before anything is sent; creating a gig opens it |
| `pages/IncomePage.test.jsx` | 3 | Total earned and earnings per gig; a clear message when there is no income yet; the server's message when the income cannot be loaded |
| `pages/TransactionsPage.test.jsx` | 3 | A client's payment shows the freelancer it went to; a freelancer's list is labelled for them and shows the client; an empty list says so |
| `utils/format.test.js` | 4 | Rand amounts with cents and thousand separators; R0.00 when an amount is missing; readable month names; dates shown the same way in every browser |

### API Tests (Postman and Newman)

The API tests live in one Postman part per feature in `postman/parts/`. `postman/combine-parts.js` merges them into `postman/HustleHubPlus.postman_collection.json`, puts the folders in a fixed order (setup first, the rate-limit test last) and leaves every token, password and secret variable out of the combined file, apart from the throwaway password of the test accounts. From the repository folder:

```bash
node postman/combine-parts.js
```

It ends with `Total requests: 79` and `No warnings.`

Each folder is split into positive tests (the request should work) and negative tests (the request must be refused), as the Part 1 feedback asked.

| Folder | Requests (positive, negative) | Assertions | What it covers |
| --- | :---: | :---: | --- |
| Setup | 10 | 20 | Registers two clients and two freelancers with new emails on every run, logs them in and saves their tokens (as collection variables and Postman globals, so they last until they expire); logs in the admin when the admin details are supplied |
| Auth | 9 (3, 6) | 18 | Register with an email, log in, `/me`; refused: taken email (`409`), taken username (`409`), weak password (`422`), registering as admin (`422`), wrong password (`401`), no token (`401`) |
| Logout | 2 (1, 1) | 4 | Log out; the old token is refused afterwards (`401`) |
| Admin | 8 (3, 5) | 16 | List and filter users, deactivate a user; refused: the deactivated user's login (`403`), an invalid role filter (`400`), a client and a freelancer (`403`), no token (`401`) |
| Gigs | 16 (8, 8) | 32 | Create, browse, search, filter, open, My gigs, update, HTML removed on save; refused: a client creating a gig, another freelancer updating or deleting it (`403`), invalid fields and IDs (`422`), no token (`401`) |
| Deleting gigs | 3 (2, 1) | 6 | Soft delete; the gig disappears from browsing; a client cannot open it any more (`404`) |
| Bookings | 17 (9, 8) | 37 | Booking creates a payment, and each role sees only its own bookings and payments; refused or ignored: a price sent by the client, a freelancer booking, another client opening the booking or the payment (`403`), no token (`401`), an invalid or missing gig ID (`422`), a gig that does not exist (`404`) |
| Cancelling | 5 (2, 3) | 10 | The client cancels and the payment becomes refunded; refused: another client and the freelancer (`403`), cancelling twice (`400`) |
| Income | 3 (1, 2) | 7 | The freelancer's summary; refused: a client (`403`) and no token (`401`) |
| Security | 5 (2, 3) | 16 | Health check over HTTPS; CSP, HSTS, `nosniff`, framing protection and no `X-Powered-By`; refused: malformed JSON (`400`), a NoSQL operator in the login body (`422`); an unknown route returns JSON `404` |
| Booking rate limit | 1 (0, 1) | 3 | Books repeatedly until the API answers `429`, then checks the message and the `RateLimit` headers |
| **Total** | **79 (31, 38)** | **169** | |

#### Running the collection in Postman

1. Start the backend.
2. Import `postman/HustleHubPlus.postman_collection.json` and `postman/HustleHubPlus.local.postman_environment.json`, and select the **HustleHub+ Local (HTTPS)** environment.
3. In **Settings > General**, turn off **SSL certificate verification**, because the local certificate is self-signed.
4. To include the admin tests, add `adminEmail` and `adminPassword` as Postman globals, typed into the current value only, so they are never synced or exported.
5. Open the collection and click **Run**.

#### Running the collection with Newman

Restart the backend first, then run this from the repository folder in Command Prompt, with the real admin password in place of `YOUR_ADMIN_PASSWORD`:

```bat
npx --yes -p newman -p newman-reporter-htmlextra newman run postman\HustleHubPlus.postman_collection.json --insecure --env-var "adminEmail=admin@hustlehub.local" --env-var "adminPassword=YOUR_ADMIN_PASSWORD" -r cli,htmlextra --reporter-htmlextra-export documents\testing-evidence\newman-report.html --reporter-htmlextra-skipSensitiveData
```

The summary table at the end of the run should show:

```text
┌─────────────────────────┬───────────────────┬───────────────────┐
│                         │          executed │            failed │
├─────────────────────────┼───────────────────┼───────────────────┤
│              iterations │                 1 │                 0 │
├─────────────────────────┼───────────────────┼───────────────────┤
│                requests │                82 │                 0 │
├─────────────────────────┼───────────────────┼───────────────────┤
│            test-scripts │                82 │                 0 │
├─────────────────────────┼───────────────────┼───────────────────┤
│      prerequest-scripts │                14 │                 0 │
├─────────────────────────┼───────────────────┼───────────────────┤
│              assertions │               169 │                 0 │
├─────────────────────────┴───────────────────┴───────────────────┤
```

* Newman executes 82 requests from the 79 in the collection because the rate-limit test repeats its request until it receives `429`.
* **Restart the backend before every full run.** The limits are kept in memory, and one run uses 18 of the 20 authentication requests and 81 of the 100 general requests allowed per 15 minutes, so a second run straight after the first would be refused with `429`.
* Without the admin details, the six admin requests are skipped and the rest of the run still works.
* `--insecure` accepts the self-signed certificate. The admin password is typed into the command only and is never saved, and `--reporter-htmlextra-skipSensitiveData` leaves request and response headers and bodies out of the report, so no token or password ends up in it. Avoid `%` and `"` in the admin password, because Command Prompt treats them specially.

The report is saved as `documents/testing-evidence/newman-report.html`. GitHub shows it as source code, so download it and open it in a browser.

![Newman run summary: 82 requests, 169 assertions, 0 failed](documents/testing-evidence/newman-summary.png)

### Manual End-to-End Check

The complete flow from the brief was also checked by hand in the browser, which produced the screenshots in the next section:

1. Register a freelancer and log in.
2. Create a gig under **My gigs > New gig**.
3. Log out, register a client, log in, search for the gig, open it, click **Book this gig** and **Confirm Booking**.
4. Check **Bookings** and **Payments** as the client.
5. Open `/freelancer/income` as the client and confirm "Access denied".
6. Log in as the freelancer and check **Income**.
7. Log in as the administrator and open **Users**.

### Test Evidence

| Evidence | Location |
| --- | --- |
| Newman HTML report | `documents/testing-evidence/newman-report.html` |
| Newman summary screenshot | `documents/testing-evidence/newman-summary.png` |
| Backend test run | `documents/testing-evidence/backend-tests.png` |
| Frontend test run | `documents/testing-evidence/frontend-tests.png` |
| Application screenshots | `documents/screenshots/p2-01-registered.png` to `p2-09-admin-users.png` |
| Part 1 evidence | `documents/testing-evidence/Testing Evidence.pdf` and `documents/screenshots/01-...` to `07-...` |

![Backend tests: 6 suites and 28 tests passed](documents/testing-evidence/backend-tests.png)

![Frontend tests: 11 files and 41 tests passed](documents/testing-evidence/frontend-tests.png)

---

## Screenshots

The screenshots follow the flow from the brief, on the running application connected to MongoDB.

### Figure 1: Registration

![The Log in page showing the message "Account created. You can log in now."](documents/screenshots/p2-01-registered.png)

*Figure 1: After registering, the new user lands on the Log in page with a confirmation. No token is issued at registration.*

### Figure 2: A Freelancer's New Gig

![The new gig page with Edit and Delete buttons](documents/screenshots/p2-02-gig-created.png)

*Figure 2: The gig as its owner sees it, with Edit and Delete. Clients see "Book this gig" instead, and the API refuses changes from anyone but the owner.*

### Figure 3: Browsing and Searching Gigs

![Browse gigs showing the search results for "Logo"](documents/screenshots/p2-03-browse.png)

*Figure 3: The client searches for "Logo". Only active gigs are returned, and the search text is length-limited and escaped on the server.*

### Figure 4: Pending Request and Freelancer Decision

**Evidence to recapture before submission:** show the client's new request with status `pending`, then the assigned freelancer's Received Bookings page with the **Accept** and **Reject** buttons. Do not reuse the old `p2-04-booking-confirmed.png`; it documents the incorrect automatic-confirmation flow that this correction replaced.

*Figure 4 should prove that the client cannot confirm the request and that the assigned freelancer makes the decision.*

### Figure 5: The Client's Bookings

![The My Bookings page](documents/screenshots/p2-05-my-bookings.png)

*Figure 5: The client sees only their own bookings and their current pending, confirmed, rejected or cancelled state. The client never receives Accept or Reject controls.*

### Figure 6: The Client's Payments

![The My payments page](documents/screenshots/p2-06-client-payments.png)

*Figure 6: After freelancer acceptance, the client sees the payment recorded for the booking, with its reference, amount and the freelancer it went to. Before acceptance there is no transaction.*

### Figure 7: Role Restriction in the Frontend

![The Access denied page](documents/screenshots/p2-07-access-denied.png)

*Figure 7: A client who opens the freelancer income page sees "Access denied". The API would refuse the same request with `403`.*

### Figure 8: The Freelancer's Income

![The My income page showing R850.00](documents/screenshots/p2-08-income.png)

*Figure 8: Total earned R850.00 from one paid booking, with the same amount per gig and per month.*

### Figure 9: Administrator User Management

![The administrator's list of users](documents/screenshots/p2-09-admin-users.png)

*Figure 9: The administrator's view of all users, with their status and Deactivate buttons.*

---

## Troubleshooting

For any database error, `npm run test:db` in `backend` tests the connection string on its own. It masks the password in its output and prints a hint for the common failures.

### `MONGODB_URI is not set in backend/.env`

The backend stops because it has no database to connect to. Add the connection string to `backend/.env` and start the server again.

### `MongoDB connection failed: bad auth`

The database username or password inside the connection string is wrong. Check the database user in Atlas under **Database Access**.

### `querySrv ECONNREFUSED` or `Server selection timed out`

The computer cannot reach Atlas. In Atlas, open **Network Access** and allow the computer's current IP address, or use a local MongoDB server instead.

### The admin cannot log in ("Invalid email or password.")

Either `ADMIN_PASSWORD` contains `#`, which dotenv treats as the start of a comment, or the admin account was created earlier with a different password. The account is created only once, so the first server start against the shared database decides the password.

### `429 Too Many Requests` during a Newman run

The rate limits from an earlier run are still counting. Stop the backend, start it again and repeat the run.

### `JWT_SECRET must contain at least 32 characters`

Make sure `backend/.env` exists and that `JWT_SECRET` holds at least 32 characters. Generate one with the command in [Configure the Backend](#2-configure-the-backend).

### `BCRYPT_SALT_ROUNDS must be an integer between 10 and 15`

This appears in the server log when a password is hashed, for example when the admin account is created. Set the value to a whole number from 10 to 15, or remove the line to use the default of 12.

### The server starts on HTTP instead of HTTPS

If the backend prints `HTTP server running at http://localhost:5000 (DEV MODE)`, or Vite shows `http://localhost:5173` instead of `https://`, the certificate has not been generated. Run `npm run generate-cert` in the `backend` folder, then restart both servers.

### The browser warns about the certificate

The local certificate is self-signed, so the warning is expected. Accept it once for `https://localhost:5000` and once for `https://localhost:5173`.

### `Origin not allowed by CORS.` (`403`)

The page was opened from an origin that is not in `CORS_ORIGIN`. Add the origin to the comma-separated list in `backend/.env` and restart the backend.

### "Something went wrong on the server. Please try again." on every page

In development this usually means the backend is not running. The Vite server then answers `502`, and its terminal shows `http proxy error` with `ECONNREFUSED 127.0.0.1:5000`. Start the backend with `npm run dev` in the `backend` folder and check that it printed `Secure server running at https://localhost:5000`. When the built app is served by Express and the backend stops, the app shows "Cannot reach the server. Check that the backend is running." instead.

### `Internal watch failed: EBUSY` (Windows)

nodemon stops when files it is watching are replaced while it runs, for example during `git pull` or when files are copied into the project. Stop both servers before changing files, then start them again.

### Postman reports an SSL error or an invalid URL

Turn off **SSL certificate verification** in Postman's settings, and select the **HustleHub+ Local (HTTPS)** environment so that `baseUrl` is `https://localhost:5000`.

### `npm install` fails while installing bcrypt

bcrypt includes native code. Make sure a supported Node.js version is installed and try `npm install --foreground-scripts`.

---

## Known Limitations

1. **Rate limits are kept in memory.** They reset whenever the server restarts and are not shared between server instances. Behind a reverse proxy every user would appear to come from the proxy's IP address unless Express's `trust proxy` setting is configured. An attacker spread over many IP addresses is slowed down but not stopped. A shared store such as Redis would be needed before running more than one instance.
2. **Booking and transaction are two separate writes.** If the transaction cannot be saved, the booking is removed again, but a crash in the moment between the two writes could still leave a booking without a payment record. Atlas supports multi-document transactions, and moving both writes into one is planned.
3. **Some text is escaped when it is saved, and `xss-clean` is no longer maintained.** npm reports `xss-clean` as "no longer supported" when it is installed. It escapes `<` before the gig sanitiser runs, so markup typed into a gig is stored as harmless but untidy text, for example `&lt;bLogo&lt;/b design`. Booking notes are escaped again by the validator, so an apostrophe or a slash in a note appears on the bookings page as an HTML entity, for example `it&#x27;s`. React's escaping, `sanitizeText` and the CSP already cover cross-site scripting, so Part 3 will remove `xss-clean` and the extra escaping of notes.
4. **No refresh tokens.** Users log in again after an hour. Logging out ends every session of that user on every device, because it raises the user's single `tokenVersion`.
5. **Tokens in `sessionStorage` can be read by an injected script.** The CSP and React's escaping make this unlikely, but an `httpOnly` cookie with CSRF protection would remove the risk.
6. **Password storage and policy.** bcrypt only uses the first 72 bytes of a password and the API sets no maximum length, so anything beyond that is ignored. The policy still uses composition rules and does not check new passwords against a list of breached passwords, which current NIST guidance asks for (Temoshok et al., 2025). Argon2id, a length-based policy and a breached-password check are planned.
7. **Email addresses are not verified.** Each email can only be registered once, but nothing proves that the person registering owns the address.
8. **Development and production headers differ.** The Vite development server does not apply the production nginx policy. CSP, HSTS and the other deployment headers must be demonstrated on the Docker application at `https://localhost:8443`.
9. **Self-signed development certificate.** Browsers and Postman do not trust the local certificate by default. Docker redirects port `8080` to HTTPS on `8443`; the warning must be accepted only for local demonstration use.
10. **Limited administration.** The administrator can deactivate and reactivate users, but cannot change roles, delete accounts or moderate gigs.
11. **Cloud monitoring requires private configuration.** Structured request and security-event logs are emitted locally, but Axiom ingestion, the dashboard and the failed-login monitor work only after the group adds its private dataset and ingest token to the ignored `.env` file.
12. **Development dependency advisories.** `npm audit` lists advisories in development-only tools (Jest, Newman and nodemon) that need major version upgrades to fix. `npm audit --omit=dev` reports none for the packages the API runs with. The upgrades are planned for the Part 3 dependency review.
13. **Income months use UTC.** A payment made just after midnight South African time on the first day of a month is counted in the previous month.
14. **`npm run clean` does not work on Windows** because it uses the Unix `rm -rf` command.
15. **The development database is open to any address.** The Atlas cluster accepts connections from any IP address (`0.0.0.0/0`) so that every group member can connect, and the database user in the connection string has administrator rights. Anyone who obtained the connection string could therefore read or change all the data. Production would allow only the server's IP address and use a database user that can only read and write the `hustlehub` database.

---
## AI Declaration 

We declare that this submission represents the collective work and understanding of the group. Each group member is responsible for their respective contributions and for ensuring that the work submitted is accurate, relevant, and aligned with the requirements of the assessment.
The group has reviewed the final submission and accepts responsibility for the content presented.

---
## References

Awad, K.U., Cardoso, L.S. and Bussador, A. 2024. NoSQL and security: An analytical study for injection prevention in NoSQL databases. In: *Proceedings of the 21st Latin American Congress on Free Software and Open Technologies (Latinoware 2024)*. Porto Alegre: Sociedade Brasileira de Computação, pp. 464-467. [Online]. Available at: <https://doi.org/10.5753/latinoware.2024.245334> [Accessed 11 October 2026].

Bucko, A., Vishi, K., Krasniqi, B. and Rexha, B. 2023. Enhancing JWT authentication and authorization in web applications based on user behavior history. *Computers*, 12(4): 78. [Online]. Available at: <https://doi.org/10.3390/computers12040078> [Accessed 11 October 2026].

OWASP. 2023. *OWASP API Security Top 10 2023.* [Online]. Available at: <https://owasp.org/API-Security/editions/2023/en/0x11-t10/> [Accessed 11 October 2026].

OWASP. 2025. *OWASP Top 10:2025.* [Online]. Available at: <https://owasp.org/Top10/2025/> [Accessed 11 October 2026].

OWASP. 2026a. *Authorization Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html> [Accessed 11 October 2026].

OWASP. 2026b. *Content Security Policy Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: <https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html> [Accessed 11 October 2026].

OWASP. 2026c. *HTML5 Security Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: <https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html> [Accessed 11 October 2026].

OWASP. 2026d. *JSON Web Token Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: <https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html> [Accessed 11 October 2026].

OWASP. 2026e. *Password Storage Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: <https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html> [Accessed 11 October 2026].

Pal, B., Islam, M., Bohuk, M.S., Sullivan, N., Valenta, L., Whalen, T., Wood, C., Ristenpart, T. and Chatterjee, R. 2022. Might I Get Pwned: A second generation compromised credential checking service. In: *Proceedings of the 31st USENIX Security Symposium (USENIX Security 22)*. Berkeley: USENIX Association, pp. 1831-1848. [Online]. Available at: <https://www.usenix.org/conference/usenixsecurity22/presentation/pal> [Accessed 11 October 2026].

Rennhard, M., Kushnir, M., Favre, O., Esposito, D. and Zahnd, V. 2022. Automating the detection of access control vulnerabilities in web applications. *SN Computer Science*, 3(5): 376. [Online]. Available at: <https://doi.org/10.1007/s42979-022-01271-1> [Accessed 11 October 2026].

Roth, S., Gröber, L., Backes, M., Krombholz, K. and Stock, B. 2021. 12 Angry Developers: A qualitative study on developers' struggles with CSP. In: *Proceedings of the 2021 ACM SIGSAC Conference on Computer and Communications Security (CCS '21)*. New York: ACM, pp. 3085-3103. [Online]. Available at: <https://doi.org/10.1145/3460120.3484780> [Accessed 11 October 2026].

Temoshok, D., Fenton, J., Choong, Y.-Y., Lefkovitz, N., Regenscheid, A., Galluzzo, R. and Richer, J. 2025. *Digital Identity Guidelines: Authentication and Authenticator Management.* NIST Special Publication 800-63B-4. Gaithersburg: National Institute of Standards and Technology. [Online]. Available at: <https://doi.org/10.6028/NIST.SP.800-63b-4> [Accessed 11 October 2026].

Zahan, N., Zimmermann, T., Godefroid, P., Murphy, B., Maddila, C. and Williams, L. 2022. What are weak links in the npm supply chain? In: *Proceedings of the 2022 IEEE/ACM 44th International Conference on Software Engineering: Software Engineering in Practice (ICSE-SEIP)*. New York: ACM, pp. 331-340. [Online]. Available at: <https://doi.org/10.1145/3510457.3513044> [Accessed 11 October 2026].
