# HustleHub+

A secure backend API for a freelance marketplace, developed for Part 1 of the INSY7314 Portfolio of Evidence.

Part 1 focuses on the backend security foundations of the system, including user registration, login, JWT authentication, input validation, error handling and HTTPS. The frontend, database and additional marketplace functionality will be developed in later parts.

---

## Table of Contents

* [About the Project](#about-the-project)
* [Video Demonstration](#video-demonstration)
* [Features](#features)
* [Technologies Used](#technologies-used)
* [Project Structure](#project-structure)
* [System Overview](#system-overview)
* [Prerequisites](#prerequisites)
* [Installation](#installation)
* [Configuration](#configuration)
* [Running the Application](#running-the-application)
* [API Endpoints](#api-endpoints)
* [Authentication and Security](#authentication-and-security)
* [Validation and Error Handling](#validation-and-error-handling)
* [Testing](#testing)
* [Usage](#usage)
* [Troubleshooting](#troubleshooting)
* [Known Limitations](#known-limitations)
* [Group Members](#group-members)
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

[Watch the HustleHub+ demonstration on YouTube](https://www.youtube.com/watch?v=tyIrBvnCqpY))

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
│   ├── validation.js
│   ├── authMiddleware.js
│   ├── errorHandler.js
│   ├── logger.js
│   └── rateLimiter.js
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

---

## System Overview

The backend follows a layered structure. Each part of the application has a specific responsibility.

* `server.js` starts the HTTPS server and loads the SSL certificate.
* `app.js` configures the main middleware and routes.
* `routes/authRoutes.js` connects API endpoints to their controller functions.
* `middleware/validation.js` validates registration and login requests before they reach the controllers.
* `middleware/authMiddleware.js` verifies JWTs on protected routes.
* `controllers/authController.js` contains the registration and login logic.
* `models/userModel.js` provides the in-memory user store.
* `middleware/errorHandler.js` provides centralised error handling.

For registration and login, the request body is validated before the controller is called. Protected routes require a valid JWT in the `Authorization` header.

The architecture diagram, including the trusted and untrusted areas of the system, is available in:

```text
documents/architecture.md
```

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

`JWT_SECRET` must contain at least 32 characters.

A random value can be generated with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Use a different secret for your own environment and do not commit it to Git.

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

## Authentication and Security

### HTTPS

The API uses HTTPS with a locally generated TLS certificate.

The certificate and private key are excluded from the Git repository. The local certificate is intended for development and testing. A trusted certificate would be used when deploying the application to a production environment.

### Password Hashing

Passwords are hashed using bcrypt before being stored. The original password is not stored or returned by the API.

The password hashing configuration uses a configurable bcrypt work factor. The current implementation uses a default value of 12.

OWASP recommends using dedicated password hashing algorithms rather than storing passwords in plaintext and notes that bcrypt should use an appropriate work factor when it is used (OWASP, 2026).

### JSON Web Tokens

After a successful login, the API creates a signed JSON Web Token.

Protected requests must include the token using the Bearer authentication scheme:

```text
Authorization: Bearer <jwt>
```

The application uses HS256 for signing and verification. The accepted signing algorithm is explicitly configured during verification.

The JWT contains:

* User ID
* Username
* User role
* Issuer
* Audience
* Expiry

The signature, issuer, audience and expiry are checked when a protected request is received.

The JWT secret is stored in environment configuration rather than being hard-coded into the application.

The implementation follows current JWT security guidance around signing algorithms, key management and validation of important claims (OWASP, 2026).

### Rate Limiting

Two rate limits are configured:

* **100 requests per 15 minutes** across `/api`
* **20 login attempts per 15 minutes** on `/api/v1/auth/login`

The login limiter is applied before the authentication controller so that unsuccessful login attempts are included in the limit.

The login rate limiter is also tested through:

```text
tests/rateLimiter.test.js
```

### Security Headers and CORS

Helmet is used to add security-related HTTP response headers.

CORS is configured using the `CORS_ORIGIN` environment variable. Browser origins are checked against the configured allowlist.

Requests without an origin, such as requests from curl or Postman, are permitted for local testing.

Request bodies are limited to 10 MB.

### Input and Authentication Security

Input validation helps prevent unexpected data from reaching the application logic. The validation layer checks data types, allowed values and field requirements before requests reach the controllers.

The security controls in this project address areas such as authentication failures, injection, security misconfiguration and cryptographic protection identified in the OWASP Top 10:2025 (OWASP, 2025).

The login endpoint also returns the same authentication failure response for an unknown username and an incorrect password. This avoids exposing whether a particular username exists.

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

### Login Validation

| Field      | Rules                     |
| ---------- | ------------------------- |
| `username` | Required and must be text |
| `password` | Required and must be text |

The registration password policy is not repeated during login. Login only checks that the required values were supplied before authentication takes place.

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

The API identifies the field and the failed rule without returning the submitted password.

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

Unexpected errors are logged on the server, including their stack traces, while the client receives a shorter response. This prevents internal file paths and implementation details from being exposed through the API.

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

* Invalid roles.
* NoSQL-style input.
* Script-style input.
* Modified JWT payloads.
* Invalid credentials.
* Malformed JSON.
* Missing authentication.
* Invalid authentication schemes.
* Expired or invalid tokens.
* Rate-limit behaviour.

The collection also checks that sensitive information such as passwords and server stack traces are not returned in API responses.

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

## Usage

Once the server is running, the basic authentication flow is:

### 1. Register

Windows Command Prompt:

```bash
curl -k -X POST https://localhost:5000/api/v1/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"leago_t\",\"password\":\"Kx9!vLpQ2mZt\",\"role\":\"freelancer\"}"
```

### 2. Login

```bash
curl -k -X POST https://localhost:5000/api/v1/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"leago_t\",\"password\":\"Kx9!vLpQ2mZt\"}"
```

Copy the `token` value from the response.

### 3. Access the Protected Route

```bash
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

### `Error: ENOENT ... cert.pem`

The local SSL certificate has not been generated.

From the `backend` directory, run:

```bash
npm run generate-cert
```

### Postman Reports a Certificate Error

The application uses a self-signed certificate for local development.

In Postman, go to:

**Settings → General → SSL certificate verification**

and disable certificate verification for local testing.

### Postman Requests Return `404`

Make sure the correct Postman environment is selected.

The supplied environment contains the `baseUrl` used by the collection.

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
* **Self-signed certificate:** The local certificate is suitable for development/testing but would be replaced with a trusted certificate in production.
* **Authentication functionality only:** Gigs, bookings and transaction functionality are part of later development.
* **Windows compatibility:** `npm run clean` uses the Unix `rm -rf` command and will not work directly in Windows Command Prompt.

---

## Group Members

| Name            | Student Number |
| --------------- | -------------- |
| Atlegang Seboge | ST10443510     |
| Khumo Machoga   | ST10396677     |
| Mamaphale Tema  | ST10443515     |
| Arlo Staples    | ST10404431     |

---

## References

OWASP. 2025. *OWASP Top 10:2025.* [Online]. Available at: https://owasp.org/Top10/2025/ [Accessed 3 September 2026].

OWASP. 2026. *JSON Web Token Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html [Accessed 3 September 2026].

OWASP. 2026. *Password Storage Cheat Sheet.* OWASP Cheat Sheet Series. [Online]. Available at: https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html [Accessed 3 September 2026].
