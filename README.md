# HustleHub+

A secure backend API for a freelance marketplace, developed for Part 1 of the INSY7314 Portfolio of Evidence.

Part 1 focuses on the security foundations of the system, including user registration, login, JWT authentication, input validation, error handling and HTTPS. The frontend, database and additional marketplace functionality will be developed in later parts.

---

## Group Members

| Name            | Student Number |
| --------------- | -------------- |
| Atlegang Seboge | ST10443510     |
| Khumo Machoga   | ST10396677     |
| Mamaphale Tema  | ST10443515     |
| Arlo Staples    | ST10404431     |

---


## Table of Contents

* [About the Project](#about-the-project)
* [Video Demonstration](#video-demonstration)
* [Features](#features)
* [Technologies Used](#technologies-used)
* [Project Structure](#project-structure)
* [System Architecture](#system-architecture)
* [Prerequisites](#prerequisites)
* [Installation](#installation)
* [Configuration](#configuration)
* [Running the Application](#running-the-application)
* [API Endpoints](#api-endpoints)
* [Part 2 Gigs](#part-2-gigs)
* [Authentication and Security](#authentication-and-security)
* [Validation and Error Handling](#validation-and-error-handling)
* [Testing](#testing)
* [Screenshots of API Responses](#screenshots-of-api-responses)
* [Usage](#usage)
* [Troubleshooting](#troubleshooting)
* [Known Limitations](#known-limitations)
* [References](#references)

---

## About the Project

HustleHub+ is a freelance marketplace where freelancers can advertise their services and clients can book those services. The planned platform will also handle financial information, including transactions, freelancer earnings and estimated tax information.

Part 1 focuses on building the secure backend foundation that the rest of the system can build on. This includes creating user accounts, authenticating users, protecting routes and making sure that invalid or unexpected input is handled safely.

The system is intended to support three main types of users:

* **Clients** – browse services and make bookings.
* **Freelancers** – advertise services and track their income.
* **Administrators** – manage the platform.

Only `client` and `freelancer` accounts can currently be created through the registration endpoint. Administrator accounts are not created through the public registration API.

---

## Video Demonstration

A video demonstration of the HustleHub+ backend is available on YouTube:

**HustleHub+ Backend Demonstration**

[Watch the HustleHub+ demonstration on YouTube](https://www.youtube.com/watch?v=tyIrBvnCqpY)

The demonstration shows the implemented backend functionality, including:

* Starting the backend application.
* The HTTPS server running successfully.
* User registration.
* User login.
* JWT generation.
* Accessing the protected route with a valid JWT.
* Rejection of unauthenticated requests.
* Input validation and error responses.
* API testing using Postman.
* Relevant security features implemented in Part 1.

---

## Features

The following functionality is implemented in Part 1:

* User registration with either a `client` or `freelancer` role.
* User login with a signed JSON Web Token (JWT).
* Password hashing using bcrypt.
* A protected API route requiring a valid JWT.
* JWT verification including the signature, issuer, audience and expiry.
* Request-body validation with field-specific error messages.
* Centralised error handling.
* JSON error responses without stack traces or server file paths.
* HTTPS using a locally generated SSL certificate.
* Security response headers using Helmet.
* CORS restricted to configured origins.
* General API rate limiting.
* A stricter rate limit for login attempts.
* Request and error logging.
* Postman testing covering both valid and invalid requests.
* Automated Jest testing for the login rate limiter.

---

## Technologies Used

| Technology         | Purpose                                |
| ------------------ | -------------------------------------- |
| Node.js            | JavaScript runtime                     |
| Express            | Backend web framework                  |
| bcrypt             | Password hashing                       |
| jsonwebtoken       | JWT creation and verification          |
| express-validator  | Request validation                     |
| Helmet             | Security response headers              |
| cors               | Cross-origin request control           |
| express-rate-limit | API rate limiting                      |
| morgan             | HTTP request logging                   |
| dotenv             | Environment variable management        |
| Jest               | Automated testing                      |
| Supertest          | HTTP endpoint testing                  |
| Newman             | Command-line Postman execution         |
| ESLint             | Code linting                           |
| Prettier           | Code formatting                        |
| Postman            | API testing                            |
| Docker             | Containerisation setup for later parts |

---

## Project Structure

```text
backend/
├── app.js
├── server.js
├── generate-cert.js
├── setup.sh
├── package.json
├── .env.example
├── .eslintrc.json
├── .gitignore
│
├── config/
│   └── jwtConfig.js
│
├── routes/
│   └── authRoutes.js
│
├── controllers/
│   └── authController.js
│
├── middleware/
│   ├── authMiddleware.js
│   ├── errorHandler.js
│   ├── logger.js
│   ├── rateLimiter.js
│   └── validation.js
│
├── validation/
│   └── validationSchemas.js
│
├── models/
│   └── userModel.js
│
└── tests/
    └── rateLimiter.test.js

devops/
├── Dockerfile
└── docker-compose.yml

documents/
├── architecture.md
└── testing-evidence/
    └── Testing Evidence.pdf

postman/
├── HustleHubPlus.postman_collection.json
└── HustleHubPlus.local.postman_environment.json
```

The `devops/` folder also holds the GitHub Classroom configuration and the CI workflow definition. The Docker files are preparation for Part 3 and are not used by Part 1.

---

## System Architecture

HustleHub+ is built on the MERN stack. Part 1 delivers the **E** and **N** layers — Express running on Node.js — together with an in-memory data store that will be replaced by **M** (MongoDB) in Part 2, and the **R** layer (React) that will consume this API from the browser in Part 2.

### Component Responsibilities

| File | Responsibility |
| --- | --- |
| `server.js` | Loads the SSL certificate and starts the HTTPS listener |
| `app.js` | Assembles the middleware chain and mounts the routes |
| `middleware/rateLimiter.js` | General and login-specific request throttling |
| `middleware/logger.js` | Request logging for the audit trail |
| `routes/authRoutes.js` | Maps API paths to guards and controller functions |
| `middleware/validation.js` | Validates request bodies before the controller runs |
| `validation/validationSchemas.js` | Defines the individual field rules |
| `middleware/authMiddleware.js` | Verifies the JWT on protected routes |
| `controllers/authController.js` | Registration, login and protected-route logic |
| `utils/password.js` | bcrypt hashing and verification |
| `utils/token.js` | JWT signing and verification |
| `config/jwtConfig.js` | Loads and checks the JWT configuration at start-up |
| `models/userModel.js` | In-memory user store |
| `middleware/errorHandler.js` | Central error handling and safe error responses |

### Architecture Diagram

The diagram below shows the components, the security controls and the boundary between the untrusted client zone and the trusted server zone. Dashed edges are planned for later parts and are not implemented in Part 1.

```mermaid
graph TB
    subgraph zClient["Untrusted Zone - Client Layer"]
        Browser[Web Browser<br/>React SPA - Part 2]
        ApiClient[Postman / curl<br/>API Client]
    end

    subgraph zServer["Trusted Zone - Node.js and Express Backend"]

        subgraph zTransport["Transport Security"]
            TLS[HTTPS / TLS<br/>Local SSL Certificate<br/>server.js]
        end

        subgraph zMiddleware["Global Middleware - app.js, in order"]
            Helmet[Helmet<br/>Security Headers, CSP, HSTS]
            Cors[CORS Allowlist<br/>CORS_ORIGIN]
            Logging[Request Logging<br/>morgan + logger.js]
            BodyParser[JSON Body Parser<br/>10 MB limit]
            RateGeneral[General Rate Limit<br/>100 per 15 min on /api]
            RateLogin[Login Rate Limit<br/>20 per 15 min on /login]
        end

        subgraph zRoutes["Routing - authRoutes.js"]
            RegisterRoute[POST /api/v1/auth/register]
            LoginRoute[POST /api/v1/auth/login]
            ProtectedRoute[GET /api/v1/auth/protected]
        end

        subgraph zGuards["Request Guards"]
            Validate[Input Validation<br/>validation.js + validationSchemas.js]
            JwtVerify[JWT Verification<br/>authMiddleware.js]
            Authorize[Role Authorisation<br/>authorize - Part 2]
        end

        subgraph zLogic["Business Logic"]
            Controller[Auth Controller<br/>register / login / protected]
        end

        subgraph zUtils["Security Utilities"]
            Hashing[Password Hashing<br/>bcrypt - utils/password.js]
            Tokens[JWT Signing HS256<br/>utils/token.js]
        end

        subgraph zData["Data Layer"]
            Store[(In-Memory User Store<br/>models/userModel.js)]
            Mongo[(MongoDB + Mongoose<br/>Part 2)]
        end

        subgraph zErrors["Error Handling"]
            ErrorHandler[Central Error Handler<br/>errorHandler.js]
        end
    end

    Browser -->|HTTPS - Trust Boundary| TLS
    ApiClient -->|HTTPS - Trust Boundary| TLS

    TLS --> Helmet
    Helmet --> Cors
    Cors --> Logging
    Logging --> BodyParser
    BodyParser --> RateGeneral
    RateGeneral --> RateLogin

    RateLogin --> RegisterRoute
    RateLogin --> LoginRoute
    RateLogin --> ProtectedRoute

    RegisterRoute --> Validate
    LoginRoute --> Validate
    ProtectedRoute --> JwtVerify
    JwtVerify -.->|Part 2| Authorize

    Validate --> Controller
    JwtVerify --> Controller

    Controller --> Hashing
    Controller --> Tokens
    Controller --> Store
    Store -.->|Part 2| Mongo

    Validate -.->|422| ErrorHandler
    JwtVerify -.->|401| ErrorHandler
    Controller -.->|errors| ErrorHandler

    classDef untrusted fill:#fbdcdc,stroke:#a32b2b,color:#000,stroke-width:2px
    classDef transport fill:#cfdcea,stroke:#0f4c75,color:#000,stroke-width:2px
    classDef middleware fill:#d9ecdf,stroke:#276749,color:#000,stroke-width:2px
    classDef guard fill:#cdeceb,stroke:#0b7a70,color:#000,stroke-width:2px
    classDef logic fill:#e2dcf2,stroke:#4a3f9c,color:#000,stroke-width:2px
    classDef data fill:#dde5ed,stroke:#46566b,color:#000,stroke-width:2px
    classDef errors fill:#f2dcdc,stroke:#8f3134,color:#000,stroke-width:2px
    classDef future fill:#ececec,stroke:#8a8a8a,color:#000,stroke-width:2px,stroke-dasharray: 5 5

    class Browser,ApiClient untrusted
    class TLS transport
    class Helmet,Cors,Logging,BodyParser,RateGeneral,RateLogin middleware
    class Validate,JwtVerify guard
    class Controller logic
    class Hashing,Tokens guard
    class Store data
    class ErrorHandler errors
    class Authorize,Mongo future

    style zClient fill:#ffffff,stroke:#a32b2b,stroke-width:2px
    style zServer fill:#ffffff,stroke:#0f4c75,stroke-width:2px
    style zTransport fill:#f7f9fb,stroke:#b9c4cf
    style zMiddleware fill:#f7f9fb,stroke:#b9c4cf
    style zRoutes fill:#f7f9fb,stroke:#b9c4cf
    style zGuards fill:#f7f9fb,stroke:#b9c4cf
    style zLogic fill:#f7f9fb,stroke:#b9c4cf
    style zUtils fill:#f7f9fb,stroke:#b9c4cf
    style zData fill:#f7f9fb,stroke:#b9c4cf
    style zErrors fill:#f7f9fb,stroke:#b9c4cf
```

The same diagram is also kept in `documents/architecture.md`.

### Request Flow

Every request crosses the trust boundary over HTTPS and then passes through the global middleware chain in the order defined in `app.js`: Helmet, CORS, logging, body parsing, the general rate limit, and finally the login rate limit for requests to the login path only. The login limiter is deliberately mounted before the auth routes so that failed attempts are counted, not only successful ones.

After the middleware chain, the three routes diverge:

* **Registration** is validated, then the controller checks for a duplicate username, hashes the password with bcrypt and stores the new user. No token is issued.
* **Login** is validated, then the controller looks up the user, compares the supplied password against the stored hash and signs a JWT on success.
* **The protected route** does not run validation. It runs JWT verification first, and the controller is only reached once the token has been accepted.

Registration and login are deliberately **not** behind JWT verification, since a user cannot hold a token before authenticating. Role-based authorisation sits between JWT verification and the controller in the design, but is not implemented in Part 1.

Errors raised anywhere in the pipeline are handed to the central error handler, which decides the status code and returns a safe message. Nothing else in the application writes an error response directly.

---

## Prerequisites

Before running the project, make sure the following are installed:

* **Node.js 18 or later**
* **npm 8 or later**
* **OpenSSL** for generating the local SSL certificate
* **Postman** if you want to run the supplied API test collection

The Node.js and npm requirements are also defined in the `engines` section of `package.json`.

On Windows, OpenSSL is available with Git at:

```text
C:\Program Files\Git\usr\bin\openssl.exe
```

No database is required for Part 1 because users are stored in memory.

---

## Installation

Clone the repository and install the backend dependencies:

```bash
git clone https://github.com/EMGPRS/insy7314-2026-insy7314-poe-classroom-staplesarlo.git
cd insy7314-2026-insy7314-poe-classroom-staplesarlo/backend
npm install
```

---

## Configuration

Create a local `.env` file from the supplied example.

### macOS / Linux / Git Bash

```bash
cp .env.example .env
```

### Windows Command Prompt

```bat
copy .env.example .env
```

The `.env` file is ignored by Git so that local configuration and secrets are not committed to the repository. The `.env.example` file is included to show which variables are required.

| Variable                       | Purpose                             |
| ------------------------------ | ----------------------------------- |
| `PORT`                         | Port used by the server             |
| `NODE_ENV`                     | Application environment             |
| `CORS_ORIGIN`                  | Allowed browser origins             |
| `JWT_SECRET`                   | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN`               | JWT validity period                 |
| `JWT_ISSUER`                   | JWT issuer claim                    |
| `JWT_AUDIENCE`                 | JWT audience claim                  |
| `BCRYPT_SALT_ROUNDS`           | bcrypt cost factor                  |
| `RATE_LIMIT_WINDOW_MS`         | General rate-limit window           |
| `RATE_LIMIT_MAX_REQUESTS`      | General requests allowed per window |
| `AUTH_RATE_LIMIT_WINDOW_MS`    | Login rate-limit window             |
| `AUTH_RATE_LIMIT_MAX_REQUESTS` | Login attempts allowed per window   |
| `LOG_LEVEL`                    | Application logging level           |

### JWT Secret

`JWT_SECRET` must contain at least 32 characters. The application refuses to start if this is not met, so a weak secret cannot be used by accident.

A random value can be generated with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Use a different secret for your own environment and do not commit it to Git.

### bcrypt Work Factor

`BCRYPT_SALT_ROUNDS` must be an integer between 10 and 15. The value is read and checked when the application starts, so a misconfigured work factor stops the server immediately rather than failing on the first registration request.

### SSL Certificate

Generate the local SSL certificate with:

```bash
npm run generate-cert
```

This creates the certificate files in:

```text
backend/config/ssl/
```

The certificate and private key are ignored by Git and should not be committed.

---

## Running the Application

For development, use:

```bash
npm run dev
```

To run the application normally:

```bash
npm start
```

When the server starts successfully, it should display information similar to:

```text
Secure server running at https://localhost:5000
Environment: development
Health Check: https://localhost:5000/api/health
Auth Routes: https://localhost:5000/api/v1/auth
```

If the output says `HTTP server running` instead of `Secure server running`, the SSL certificate has not been generated. Run `npm run generate-cert` and start the server again.

Because the local certificate is self-signed, tools such as Postman and curl will not automatically trust it.

For curl, use:

```bash
curl -k
```

In Postman, SSL certificate verification needs to be disabled for local testing.

### Other Available Scripts

```bash
npm test
npm run lint
npm run format
npm run security
```

These run the automated tests, ESLint, Prettier and the npm security audit respectively.

---

## API Endpoints

**Base URL:**

```text
https://localhost:5000
```

### Health Check

**GET** `/api/health`

Checks whether the API is running.

Authentication is not required.

---

### Register

**POST** `/api/v1/auth/register`

Creates a new client or freelancer account.

Example request:

```json
{
  "username": "leago_t",
  "password": "Kx9!vLpQ2mZt",
  "role": "freelancer"
}
```

The `role` field is optional and defaults to `client`.

| Status | Meaning                      |
| ------ | ---------------------------- |
| `201`  | User registered successfully |
| `409`  | Username already exists      |
| `422`  | Validation failed            |

Usernames are compared without regard to case, so `Leago_T` and `leago_t` cannot both be registered.

A JWT is not returned during registration. Login is a separate step.

---

### Login

**POST** `/api/v1/auth/login`

Authenticates an existing user and returns a JWT.

Example request:

```json
{
  "username": "leago_t",
  "password": "Kx9!vLpQ2mZt"
}
```

| Status | Meaning                             |
| ------ | ----------------------------------- |
| `200`  | Login successful and token returned |
| `401`  | Invalid credentials                 |
| `422`  | Username or password is missing     |

Successful login returns:

```json
{
  "token": "<jwt>"
}
```

---

### Protected Route

**GET** `/api/v1/auth/protected`

This route requires a valid JWT.

Send the token using:

```text
Authorization: Bearer <jwt>
```

| Status | Meaning                                                                             |
| ------ | ----------------------------------------------------------------------------------- |
| `200`  | Token accepted                                                                      |
| `401`  | Token missing, malformed, expired, invalid or using the wrong authentication scheme |

Unknown URLs return a JSON `404` response rather than an HTML error page.

---

## Part 2 Gigs

Part 2 adds the marketplace's gig catalogue. Every gigs endpoint requires a valid JWT. Clients,
freelancers and administrators may browse active gigs, while only freelancers may create gigs.
Update and delete operations load the gig from MongoDB and compare its `freelancer` field with the
authenticated user's token ID. The API never accepts an owner ID from the request body, so changing
an ID in the browser cannot transfer or modify another freelancer's gig.

Deleting a gig sets `isActive` to `false` instead of removing the MongoDB document. Inactive gigs
are excluded from browse and search results, but historical bookings and transaction records can
continue referencing the original gig. The deletion time is recorded in `deletedAt`, providing an
audit trail without breaking the relationship from a booking to its original gig.

### Booking integration contract

The booking service reads the gig's `_id`, `freelancer`, `title`, `category`, `price` and
`isActive` fields. The Gig schema stores `freelancer` as a MongoDB `ObjectId` referencing `User`,
and stores `price` as a number. A booking can therefore copy the trusted database price and owner
rather than accepting either value from the browser. New bookings are refused when `isActive` is
false, while existing Booking and Transaction documents retain their reference after soft deletion.
Automated schema tests protect this contract from accidental changes.

### Gig role permissions

| Action | Client | Freelancer | Administrator |
| --- | :---: | :---: | :---: |
| Browse and search active gigs | Yes | Yes | Yes |
| View active gig details | Yes | Yes | Yes |
| Create a gig | No | Yes | No |
| Edit a gig they own | No | Yes | No |
| Delete a gig they own | No | Yes | No |
| Edit or delete another freelancer's gig | No | No | No |
| Book an active gig | Yes | No | No |

The React frontend provides the following routes:

| Page | Route | Access |
| --- | --- | --- |
| Browse gigs | `/gigs` | Any authenticated role |
| Gig details | `/gigs/:id` | Any authenticated role |
| My gigs | `/freelancer/gigs` | Freelancer only |
| Create gig | `/freelancer/gigs/new` | Freelancer only |
| Edit gig | `/freelancer/gigs/:id/edit` | Owning freelancer only |

### Gig API endpoints

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| `GET` | `/api/v1/gigs` | Browse, search, filter and paginate active gigs | Authenticated |
| `GET` | `/api/v1/gigs/mine` | List the authenticated freelancer's active and deleted gigs | Freelancer |
| `GET` | `/api/v1/gigs/:id` | View a gig | Authenticated |
| `POST` | `/api/v1/gigs` | Create a gig using the token ID as owner | Freelancer |
| `PATCH` | `/api/v1/gigs/:id` | Update an owned active gig | Owning freelancer |
| `DELETE` | `/api/v1/gigs/:id` | Soft-delete an owned gig | Owning freelancer |

Gig input is allow-listed and validated before the controller runs. Titles are limited to 3-100
characters, descriptions to 20-2000 characters, prices to R1-R1,000,000 and delivery times to
1-365 whole days. Categories come from a fixed allow-list. HTML and script markup is removed both
before validation and by the Mongoose schema setter before storage. Search text is length-limited
and escaped before it is placed in a regular expression, preventing user input from changing the
meaning or cost of the database search.

Backend tests cover active-only browsing, escaped search input, trusted ownership assignment,
cross-owner update rejection, soft deletion and sanitisation. Frontend tests cover rendering browse
results, submitting searches, client booking navigation and freelancer gig creation. The Postman
folder `postman/parts/gigs.postman_collection.json` contains positive and negative API flows.

---

## Authentication and Security

### HTTPS

The API uses HTTPS with a locally generated TLS certificate.

HTTPS matters here because every request to this API carries either a password or a bearer token. Without transport encryption both would travel in plain text and could be read or modified by anyone on the network path, which would defeat the password hashing and the token signing entirely. Helmet is also configured to send HSTS, so a browser that has once reached the site over HTTPS will refuse to fall back to plain HTTP.

The certificate and private key are excluded from the Git repository. The local certificate is intended for development and testing. A trusted certificate issued by a certificate authority would be used when deploying the application to production.

### Password Hashing

Passwords are hashed using bcrypt before being stored. The original password is never written to the user store, never logged and never returned by the API.

bcrypt was chosen rather than a general-purpose hash such as SHA-256 because it is deliberately slow and salted per password. The cost factor is configurable through `BCRYPT_SALT_ROUNDS` and defaults to 12, which keeps a single hash slow enough to make large-scale offline guessing expensive while remaining fast enough for a login request.

OWASP recommends using dedicated password hashing algorithms rather than storing passwords in plaintext and notes that bcrypt should use an appropriate work factor when it is used (OWASP, 2026b).

### JSON Web Tokens

After a successful login, the API creates a signed JSON Web Token.

Protected requests must include the token using the Bearer authentication scheme:

```text
Authorization: Bearer <jwt>
```

The application uses HS256 for signing, and the accepted algorithm is pinned explicitly during verification as well. Pinning the algorithm on verification is what prevents an algorithm-confusion attack, where a forged token declares `none` or a different algorithm in its header and is accepted by a verifier that trusts the header.

The JWT contains:

* User ID, as the `sub` claim (a UUID)
* Username
* User role
* Issuer
* Audience
* Issued-at and expiry timestamps

The signature, issuer, audience and expiry are all checked when a protected request is received. Checking the issuer and audience means a token minted for a different service cannot be replayed against this one, even if it happens to be signed with the same secret.

The JWT secret is stored in environment configuration rather than being hard-coded, and the application refuses to start if it is shorter than 32 characters.

Token lifetime is controlled by `JWT_EXPIRES_IN`. The supplied `.env.example` sets seven days so that the demonstration and the test collection can be run without repeatedly re-authenticating. A short lifetime such as `1h`, combined with a refresh mechanism, is what would be used in deployment; this is recorded under Known Limitations.

The implementation follows current JWT security guidance around signing algorithms, key management and validation of important claims (OWASP, 2026a).

### Rate Limiting

Two rate limits are configured:

* **100 requests per 15 minutes** across `/api`
* **20 login attempts per 15 minutes** on `/api/v1/auth/login`

The login limiter is applied before the authentication controller so that unsuccessful login attempts are included in the limit. Counting only successful requests would leave password guessing unthrottled, which is the case the limiter exists to stop.

The login rate limiter is also tested through:

```text
tests/rateLimiter.test.js
```

### Security Headers and CORS

Helmet is used to add security-related HTTP response headers, including a Content Security Policy restricted to same-origin sources and HSTS.

CORS is configured using the `CORS_ORIGIN` environment variable. Browser origins are checked against the configured allowlist rather than reflected back, so an arbitrary site cannot make credentialed requests to the API on behalf of a logged-in user.

Requests without an origin, such as requests from curl or Postman, are permitted for local testing.

Request bodies are limited to 10 MB so that an oversized payload is rejected before it is parsed.

### Input and Authentication Security

Input validation prevents unexpected data from reaching the application logic. The validation layer checks data types, allowed values and field requirements before requests reach the controllers, so the controller can assume it is working with well-formed values.

The security controls in this project address areas such as authentication failures, injection, security misconfiguration and cryptographic protection identified in the OWASP Top 10:2025 (OWASP, 2025).

The login endpoint returns the same status code and the same response body for an unknown username as it does for an incorrect password, so the response itself does not reveal whether an account exists. Response timing still differs between the two cases, and this is recorded under Known Limitations.

The `role` field is restricted to an allow-list of `client` and `freelancer`. `admin` is deliberately excluded, so an attacker cannot escalate privileges simply by adding a role to the registration body.

The project does not currently implement frontend output encoding or HTML sanitisation because user-generated content is not being rendered by a frontend in Part 1.

Role-based access control is also not implemented yet. The user's role is included in the JWT, but protected routes do not currently use the role to make authorisation decisions.

---

## Validation and Error Handling

### Validation

Request bodies are validated before the controller is executed.

The validation rules are defined in:

```text
backend/validation/validationSchemas.js
```

and applied by:

```text
backend/middleware/validation.js
```

### Registration Validation

| Field      | Rules                                                                                               |
| ---------- | --------------------------------------------------------------------------------------------------- |
| `username` | Required, text, 3–30 characters, letters/numbers/full stops/underscores/hyphens only                |
| `password` | Required, text, minimum 12 characters, including lowercase, uppercase, number and special character |
| `role`     | Optional; must be `client` or `freelancer` when supplied                                            |

The username character set is an allow-list rather than a block-list. Anything that is not explicitly permitted is rejected, which is what causes script-style and NoSQL-operator payloads to fail before they reach any application logic.

### Login Validation

| Field      | Rules                     |
| ---------- | ------------------------- |
| `username` | Required and must be text |
| `password` | Required and must be text |

The registration password policy is deliberately not repeated during login. Applying the full policy at login would tell an attacker the exact composition rules without needing an account. Login only checks that usable values were supplied before authentication takes place.

The password is also never trimmed, since silently altering a submitted password would make some valid passwords impossible to use.

### Validation Error Response

Validation failures return HTTP `422`.

Example:

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    {
      "field": "password",
      "message": "Password must be at least 12 characters long."
    },
    {
      "field": "password",
      "message": "Password must contain at least one upper-case letter."
    }
  ]
}
```

The API identifies the field and the failed rule but does not return the submitted value. The validation library includes the submitted value in its raw error output, and for a password field that value is the password itself, so only the field name and the message are passed on to the client.

### Error Handling

Errors are handled centrally by:

```text
backend/middleware/errorHandler.js
```

| Situation               |             Status | Response                       |
| ----------------------- | -----------------: | ------------------------------ |
| Invalid JSON            |              `400` | Request body is not valid JSON |
| Request body too large  |              `413` | Request body is too large      |
| Known application error | Appropriate status | Error message                  |
| Unexpected error        |              `500` | Generic error message          |

Malformed JSON is detected explicitly so that a body-parser failure returns a controlled `400` rather than falling through to a generic `500` with internal details attached.

Asynchronous failures inside the controllers are passed to this handler explicitly, because Express 4 does not forward rejected promises to error middleware on its own. Without that, an error inside registration or login would escape the handler entirely.

Unexpected errors are logged on the server, including their stack traces, while the client receives a short generic message. This keeps the information needed for debugging on the server and prevents internal file paths and implementation details from being exposed through the API.

---

## Testing

### Postman

The Postman collection is located in:

```text
postman/HustleHubPlus.postman_collection.json
```

It contains **23 requests and 95 assertions** covering successful requests, invalid input, authentication, protected routes and error handling.

| Test Area                    | Requests | Assertions |
| ---------------------------- | -------: | ---------: |
| Service and HTTPS            |        2 |         11 |
| Registration – success       |        3 |         11 |
| Registration – invalid input |        7 |         27 |
| Login and token issue        |        5 |         23 |
| JWT-protected route          |        4 |         15 |
| Error handling               |        2 |          8 |
| **Total**                    |   **23** |     **95** |

The latest recorded full collection run produced:

* **95 assertions**
* **95 passed**
* **0 failed**
* **0 errors**

The collection includes both successful and rejected requests.

Examples include:

* Invalid roles and attempted privilege escalation to `admin`.
* NoSQL-style operator input.
* Script-style input in the username field.
* Forged JWT payloads carrying the original signature.
* Invalid credentials.
* Malformed JSON.
* Missing authentication.
* Invalid authentication schemes.
* Unknown routes.

The collection also checks that sensitive information such as passwords and server stack traces are not returned in API responses.

Each run generates unique usernames, so the collection can be executed repeatedly against a running server without restarting it.

Rate limiting is not exercised by the collection. Tripping the login limiter would cause every subsequent request in the same run to fail for the remainder of the window, which would make the collection unreliable to re-run. Rate limiting is covered by the Jest test described below instead.

### Running the Postman Collection

1. Start the API:

```bash
npm run dev
```

2. Import the collection from the `postman/` folder.
3. Import the supplied Postman environment.
4. Disable SSL certificate verification in Postman for the local self-signed certificate.
5. Select the **HustleHub+ Local (HTTPS)** environment.
6. Run the collection.

### Running the Collection from the Command Line

The same collection can be executed without the Postman interface using Newman. From the repository root, with the API already running:

```bat
npx newman run postman\HustleHubPlus.postman_collection.json -e postman\HustleHubPlus.local.postman_environment.json --insecure
```

The `--insecure` flag is required because the development certificate is self-signed. A successful run reports 23 requests and 95 assertions with zero failures.

### Jest

Automated tests are located in:

```text
backend/tests/rateLimiter.test.js
```

Run them using:

```bash
npm test
```

The tests check that the login rate limit returns `429` after the configured number of attempts and that the login-specific limit does not incorrectly apply to unrelated endpoints.

### Test Evidence

Testing screenshots, API responses, the Postman test run and relevant server logs are available in:

```text
documents/testing-evidence/Testing Evidence.pdf
```

---

## Screenshots of API Responses

The figures below show the API responding to both valid and invalid requests. Each was captured
against the running server described in the Running the Application section. The full set of
twenty-four captioned figures is in `documents/testing-evidence/Testing Evidence.pdf`.

### Figure 1 — The server running over HTTPS

![The API starting on HTTPS with the local certificate loaded](documents/screenshots/01-https-server-running.png)

*Figure 1: The certificate and private key are present in `backend/config/ssl`, and the server starts on TLS, reporting "Secure server running at https://localhost:5000". The health and auth endpoints are listed under `https` rather than `http`.*

### Figure 2 — Registration, rejection and login

![A curl session showing registration, rejected requests and a successful login](documents/screenshots/02-registration-and-login.png)

*Figure 2: The full sequence. The health endpoint reports that the service is running, a valid registration returns `201`, the role `admin` is refused, a weak password returns four separate policy messages, and login returns a signed JWT.*

### Figure 3 — The JWT-protected route

![The protected route returning a greeting with a token and 401 without one](documents/screenshots/03-protected-route.png)

*Figure 3: The protected route returns a greeting using the username taken from the token. The same request without an `Authorization` header returns `401` and the error code `AUTHENTICATION_REQUIRED`.*

### Figure 4 — Validation rejections

![Postman results showing weak password, privilege escalation and script injection all rejected](documents/screenshots/04-validation-rejections.png)

*Figure 4: Three rejected registrations. The weak password returns all of its complexity failures together, the role `admin` is refused so administrator accounts cannot be created through registration, and a script payload in the username is rejected and is not echoed back in the response.*

### Figure 5 — The full Postman collection run

![The Postman run summary reporting 95 assertions passed and 0 failed](documents/screenshots/05-postman-run-summary.png)

*Figure 5: The run summary and the first results: 95 assertions, all passed, in 4.478 seconds. Registration returns `201` for a freelancer and for a client, and no token is issued at registration, so creating an account does not by itself authenticate the user.*

### Figure 6 — Error handling

![Postman results showing a JSON 404 for an unknown route and a 400 for a malformed body](documents/screenshots/06-error-handling.png)

*Figure 6: An unknown route returns `404` as JSON rather than an HTML error page, so the content type stays consistent for clients. A malformed JSON body returns `400 Bad Request` rather than `500`, which would report a client mistake as a server fault.*

### Figure 7 — The server-side request log

![The server log showing the status codes recorded for each request](documents/screenshots/07-server-request-log.png)

*Figure 7: The same traffic as the server recorded it: `201` responses for the valid registrations, `409` for the duplicate username, then the sequence of `422` validation rejections. The status codes written by the server match the ones the Postman client received.*

---

## Usage

Once the server is running, the basic authentication flow is:

### 1. Register

Windows Command Prompt:

```bat
curl -k -X POST https://localhost:5000/api/v1/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"leago_t\",\"password\":\"Kx9!vLpQ2mZt\",\"role\":\"freelancer\"}"
```

### 2. Login

```bat
curl -k -X POST https://localhost:5000/api/v1/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"leago_t\",\"password\":\"Kx9!vLpQ2mZt\"}"
```

Copy the `token` value from the response.

### 3. Access the Protected Route

```bat
curl -k https://localhost:5000/api/v1/auth/protected ^
  -H "Authorization: Bearer <paste-the-token-here>"
```

The `^` character is used for line continuation in Windows Command Prompt. On macOS or Linux, use `\` instead.

Postman can also be used for these requests. The supplied collection already contains the required requests and test cases.

---

## Troubleshooting

### `JWT_SECRET must contain at least 32 characters`

Make sure a `.env` file exists and that `JWT_SECRET` contains a value of at least 32 characters.

If necessary, copy `.env.example` to `.env` and generate a new secret using the command in the Configuration section.

### `BCRYPT_SALT_ROUNDS must be an integer between 10 and 15`

The work factor in `.env` is outside the accepted range. Set it to a whole number between 10 and 15, or remove the line to use the default of 12.

### `Error: ENOENT ... cert.pem`

The local SSL certificate has not been generated.

From the `backend` directory, run:

```bash
npm run generate-cert
```

### The Server Starts on HTTP Instead of HTTPS

If the console reports `HTTP server running`, the certificate files were not found and the server fell back to plain HTTP for development. Generate the certificate and restart.

### Postman Reports a Certificate Error

The application uses a self-signed certificate for local development.

In Postman, go to:

**Settings → General → SSL certificate verification**

and disable certificate verification for local testing.

### Postman or Newman Reports an Invalid URL

The environment supplies the `baseUrl` used by every request in the collection. If the selected environment has an empty `baseUrl`, requests resolve to a path with no host and all of them fail.

Confirm that the **HustleHub+ Local (HTTPS)** environment is selected and that its `baseUrl` reads `https://localhost:5000`.

### Postman Requests Return `404`

Make sure the correct Postman environment is selected.

Select:

**HustleHub+ Local (HTTPS)**

### `openssl` Is Not Recognised

OpenSSL may not be available on the system PATH.

On Windows, Git includes OpenSSL at:

```text
C:\Program Files\Git\usr\bin\openssl.exe
```

### `npm install` Fails While Installing bcrypt

bcrypt uses native components during installation. Make sure Node.js 18 or later is installed and try:

```bash
npm install --foreground-scripts
```

---

## Known Limitations

The following limitations apply to Part 1:

* **No persistent database:** Users are stored in memory, so they are lost when the server restarts.
* **No role-based access control:** User roles are stored in the JWT but are not currently used to restrict individual routes.
* **Self-signed certificate:** The local certificate is suitable for development and testing but would be replaced with a certificate issued by a trusted authority in production.
* **HTTPS falls back to HTTP in development:** If no certificate is present, the server starts on plain HTTP so that the application can still be run locally. The console states clearly which mode is active. A deployed configuration sets `NODE_ENV=production`, where a missing certificate stops the server instead.
* **Long token lifetime in the example configuration:** `.env.example` sets `JWT_EXPIRES_IN` to seven days for demonstration convenience. There is no refresh or revocation mechanism, so a leaked token stays valid for its full lifetime. A short lifetime with refresh tokens is planned for Part 2.
* **Login response timing:** The response body and status code are identical for an unknown username and an incorrect password, but the two paths take different amounts of time, because the password comparison only runs when a matching account is found. This leaves a timing signal that could be used to confirm whether a username exists. A constant-time login path is planned for Part 2.
* **Known dependency advisories:** `npm audit` reports three moderate advisories in `qs`, inherited transitively through Express 4's `body-parser`. No non-breaking fix is available within the Express 4 line, so the advisories are accepted for Part 1 and will be resolved by the dependency review planned for Part 3.
* **Authentication functionality only:** Gigs, bookings and transaction functionality are part of later development.
* **Windows compatibility:** `npm run clean` uses the Unix `rm -rf` command and will not work directly in Windows Command Prompt.

---

## References

OWASP. 2025. *OWASP Top 10:2025.* [Online]. Available at: https://owasp.org/Top10/2025/ [Accessed 3 September 2026].

OWASP. 2026a. *JSON Web Token Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html [Accessed 3 September 2026].

OWASP. 2026b. *Password Storage Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html [Accessed 3 September 2026].
