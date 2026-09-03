HustleHub+
A secure backend API for a freelance marketplace, built for Part 1 of the INSY7314 / APDS7311 Portfolio of Evidence.
Part 1 covers the foundations: registration, login, JWT authentication, input validation, error handling and HTTPS. The frontend and the database come in later parts.
---
Table of Contents
About the Project
Features
Technologies Used
Project Structure
System Overview
Prerequisites
Installation
Configuration
Running the Application
API Endpoints
Authentication and Security
Validation and Error Handling
Testing
Usage
Troubleshooting
Known Limitations
Group Members
References
---
About the Project
HustleHub+ is a marketplace where freelancers advertise services and clients book them. The platform is meant to handle the money side too, recording transactions and showing freelancers what they have earned and roughly what tax they owe.
Because the system deals with user accounts and financial records, the security has to be built in rather than added later. That is what Part 1 is about. Before any of the marketplace features exist, we needed an API where accounts can be created and logged into safely, where nothing a user sends is trusted, and where the connection itself is encrypted.
The people who would eventually use the platform fall into three groups:
Clients who browse services and make bookings
Freelancers who advertise services and track their income
Administrators who manage the platform
Only clients and freelancers can be created through registration. Administrator accounts are not something the public API hands out.
---
Features
Everything listed here is implemented and working in this part.
User registration with a role of either `client` or `freelancer`
Login that returns a signed JSON Web Token
Passwords hashed with bcrypt before storage
A protected route that requires a valid token
Token verification on every protected request, including the signature, issuer, audience and expiry
Input validation on all request bodies, with per-field error messages
Centralised error handling that never returns stack traces or file paths
HTTPS using a locally generated SSL certificate
Security response headers via Helmet
CORS restricted to an allowlist of origins
Rate limiting, with a stricter limit on the login endpoint
Request logging
A Postman collection covering both valid and invalid scenarios
---
Technologies Used
Technology	Purpose
Node.js	Runtime
Express	Web framework
bcrypt	Password hashing
jsonwebtoken	Signing and verifying JWTs
express-validator	Input validation
Helmet	Security response headers
cors	Cross-origin request control
express-rate-limit	Rate limiting
morgan	HTTP request logging
dotenv	Loading environment variables
Jest and Supertest	Automated testing
ESLint and Prettier	Linting and formatting
Postman	Manual and collection-based API testing
Docker	Containerisation, set up for later parts
---
Project Structure
```
backend/
  app.js                      Express app: middleware, routes, error handler
  server.js                   HTTPS server and start-up
  generate-cert.js            generates the local SSL certificate
  setup.sh                    setup helper script
  package.json
  .env.example                template for the environment file
  .gitignore

  config/
    jwtConfig.js              JWT secret, issuer, audience and expiry

  routes/
    authRoutes.js             the three auth routes

  controllers/
    authController.js         registration and login logic

  middleware/
    validation.js             runs the validation rules and builds the 422 response
    authMiddleware.js         JWT verification for protected routes
    errorHandler.js           central error handler
    logger.js                 request and error logging
    rateLimiter.js            the two rate limiters

  validation/
    validationSchemas.js      username, password and role rules

  models/
    userModel.js              in-memory user store

  tests/
    rateLimiter.test.js       Jest tests for the login rate limit

devops/
  Dockerfile
  docker-compose.yml

documents/
  architecture.md             system architecture diagram
  testing-evidence/           screenshots and testing report

postman/
  HustleHubPlus.postman_collection.json
  HustleHubPlus.local.postman_environment.json
```
---
System Overview
The backend is layered, and every request goes through the layers in the same order.
`server.js` starts the HTTPS server and loads the certificate.
`app.js` applies the middleware: Helmet, CORS, logging, body parsing and rate limiting.
`routes/authRoutes.js` maps the URLs to controller functions.
`middleware/validation.js` checks the request body on register and login, and stops the request if anything is wrong.
`middleware/authMiddleware.js` verifies the token on protected routes.
`controllers/authController.js` does the actual registration and login work.
`utils/` and `models/` handle hashing, token signing and storage.
Anything that fails ends up at `middleware/errorHandler.js`, which is the only place that decides what an error response looks like.
Registration and login take a different path from protected routes. Register and login have a body to validate, so they go through the validation middleware. The protected route has no body, so it goes through token verification instead.
The full diagram, including the trusted and untrusted zones, is in `documents/architecture.md`.
---
Prerequisites
Node.js 18 or later and npm 8 or later (set in the `engines` field of `package.json`)
OpenSSL, needed to generate the local certificate. On Windows it comes with Git, at `C:\Program Files\Git\usr\bin\openssl.exe`.
Postman, if you want to run the test collection
No database is needed for Part 1. Users are stored in memory.
---
Installation
```bash
git clone https://github.com/EMGPRS/insy7314-2026-insy7314-poe-classroom-staplesarlo.git
cd insy7314-2026-insy7314-poe-classroom-staplesarlo/backend
npm install
```
---
Configuration
Copy the example file and fill in your own values:
```bash
cp .env.example .env
```
On Windows Command Prompt:
```bat
copy .env.example .env
```
`.env` is git-ignored, so it never gets committed. `.env.example` is committed instead so that anyone cloning the project can see which variables are needed without seeing any real values.
Variable	What it does
`PORT`	Port the server listens on
`NODE_ENV`	`development` or `production`
`CORS_ORIGIN`	Comma-separated list of origins allowed to call the API from a browser
`JWT_SECRET`	Key used to sign and verify tokens
`JWT_EXPIRES_IN`	How long a token stays valid
`JWT_ISSUER`	Issuer claim written into and checked on the token
`JWT_AUDIENCE`	Audience claim written into and checked on the token
`BCRYPT_SALT_ROUNDS`	bcrypt cost factor, allowed range 10 to 15
`RATE_LIMIT_WINDOW_MS`	Window for the general rate limit
`RATE_LIMIT_MAX_REQUESTS`	Requests allowed per window across `/api`
`AUTH_RATE_LIMIT_WINDOW_MS`	Window for the login rate limit
`AUTH_RATE_LIMIT_MAX_REQUESTS`	Login attempts allowed per window
`LOG_LEVEL`	Logging level
Generating a JWT secret
`JWT_SECRET` is blank in `.env.example` and must be at least 32 characters, otherwise the app refuses to start. Generate your own:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Use your own value. Do not reuse anyone else's, and do not paste it anywhere it could end up in a screenshot or a commit.
Generating the SSL certificate
```bash
npm run generate-cert
```
This creates `cert.pem` and `key.pem` in `backend/config/ssl/`. Both are git-ignored, so every developer generates their own. A private key should never be committed.
---
Running the Application
Development, with automatic restarts:
```bash
npm run dev
```
Production style:
```bash
npm start
```
When it starts you should see:
```
Secure server running at https://localhost:5000
Environment: development
Health Check: https://localhost:5000/api/health
Auth Routes: https://localhost:5000/api/v1/auth
```
The certificate is self-signed, so clients will not trust it automatically. Use `curl -k`, and in Postman turn off Settings → General → SSL certificate verification. This is only needed locally.
Other scripts in `package.json`:
```bash
npm test          # Jest tests with coverage
npm run lint      # ESLint
npm run format    # Prettier
npm run security  # npm audit
```
---
API Endpoints
Base URL: `https://localhost:5000`
`GET /api/health`
Service status. No authentication.
Returns `200` with the status, environment, version and a list of the available endpoint groups.
`POST /api/v1/auth/register`
Creates an account. No authentication.
```json
{
  "username": "leago_t",
  "password": "Kx9!vLpQ2mZt",
  "role": "freelancer"
}
```
`role` is optional and defaults to `client`.
Status	Response
`201`	`{ "message": "User registered successfully" }`
`409`	`{ "message": "Username already exists" }`
`422`	Validation failed, see the format below
No token is returned here. Creating an account and being logged in are separate steps.
`POST /api/v1/auth/login`
Authenticates a user and returns a token. No authentication needed to call it.
```json
{
  "username": "leago_t",
  "password": "Kx9!vLpQ2mZt"
}
```
Status	Response
`200`	`{ "token": "<jwt>" }`
`401`	`{ "message": "Invalid credentials" }`
`422`	Username or password missing
`GET /api/v1/auth/protected`
Example of a route that needs a valid token.
```
Authorization: Bearer <jwt>
```
Status	Response
`200`	`{ "message": "Hello <username>, you accessed a protected route!" }`
`401`	Token missing, malformed, expired, tampered with, or sent under the wrong scheme
Any URL that does not match a route returns `404` as JSON rather than an HTML page.
---
Authentication and Security
HTTPS
The API runs over TLS with a certificate generated locally by `generate-cert.js`. Without it, usernames, passwords and tokens would go across the network in plain text, and none of the rest of this would help much, since anyone reading the traffic could just take the password as it goes past.
The certificate and key are git-ignored. In production these would be replaced by a certificate from a trusted authority, and the application code would not change.
Password hashing
Passwords are hashed with bcrypt before they are stored. Only the hash is kept, and the password itself is never written anywhere or included in a response.
We used bcrypt instead of a general-purpose hash such as SHA-256 because it is slow on purpose and salts every password. That matters if the stored hashes are ever leaked. A fast hash can be attacked at billions of guesses per second, whereas bcrypt's work factor is adjustable and can be raised as hardware gets faster (Provos & Mazières, 1999). The salt means the attacker has to redo the work for every account rather than once for all of them.
The cost factor comes from `BCRYPT_SALT_ROUNDS` and defaults to 12. It is checked on start-up and only accepts values between 10 and 15, so a bad configuration stops the app instead of quietly weakening every hash.
Login compares the submitted password against the stored hash. Nothing is decrypted, because a hash cannot be reversed.
JSON Web Tokens
Login returns a signed JWT and protected routes expect it in the `Authorization` header using the `Bearer` scheme.
Tokens are signed with HS256, and HS256 is also pinned when verifying. This is deliberate. The JWT specification allows an algorithm of `none` (IETF, 2015), so a verifier that trusts whatever the token says it was signed with can be handed an unsigned token that an attacker made themselves. Pinning the algorithm you expect is the recommended way to avoid that (IETF, 2020).
The payload holds the user ID, username and role, plus an issuer, an audience and an expiry. All three of those are checked on every protected request:
Expiry matters because a signed token cannot be cancelled before it runs out. The expiry is the only thing limiting how long a stolen token is useful.
Issuer and audience mean a token made by a different system, or meant for a different service, is rejected here.
The signature is verified rather than just decoded, so a token with an edited payload comes back as invalid rather than expired.
`JWT_SECRET` lives in `.env` and `config/jwtConfig.js` refuses to load if it is under 32 characters, so the app cannot start with a weak or missing key.
Rate limiting
There are two limits:
100 requests per 15 minutes across everything under `/api`
20 requests per 15 minutes on `/api/v1/auth/login`
The login limiter is mounted before the auth routes so that failed attempts are counted too. If it ran after the controller it would only count successful logins, which would be pointless as brute-force protection. `tests/rateLimiter.test.js` checks that this is actually wired up.
Security headers and CORS
Helmet sets the security response headers. The Content Security Policy defaults every source to `'self'`, with images also allowed from `data:`, and HSTS is set for a year with `includeSubDomains` and `preload`.
CORS is built from `CORS_ORIGIN` and checks the request origin against that list. Requests with no origin, such as curl and Postman, are allowed through. A browser origin that is not on the list is refused.
Request bodies are capped at 10 MB so an oversized payload is rejected before it gets parsed.
What this does and does not protect against
Injection and authentication failures are both on the OWASP Top 10 (OWASP, 2021), and the validation layer is where we deal with them. Rejecting objects where strings are expected stops the usual NoSQL injection trick, and returning the same response for a wrong password and an account that does not exist stops the login endpoint being used to find out which usernames are registered.
We have not implemented output encoding or HTML sanitisation, because there is no frontend rendering user content yet. Role-based access control is also not implemented in Part 1: the role is stored in the token, but no route checks it.
---
Validation and Error Handling
Validation
Every request body is validated before the controller runs. The rules are in `validation/validationSchemas.js` and `middleware/validation.js` runs them.
Registration
Field	Rules
`username`	Required, must be text, 3 to 30 characters, only letters, numbers, full stops, underscores and hyphens
`password`	Required, must be text, at least 12 characters, and must contain a lower-case letter, an upper-case letter, a number and a special character
`role`	Optional. If given, must be `client` or `freelancer`
Login
Field	Rules
`username`	Required, must be text
`password`	Required, must be text
A few of these choices are worth explaining.
Type is checked before anything else. Each rule confirms the field is a string before checking its length or pattern. Sending `{"$ne": null}` instead of a username is a standard way of trying to bypass authentication, and the type check rejects it before it could reach a query.
Usernames use an allowlist, not a blocklist. We list the characters that are allowed rather than the ones that are not, because a blocklist only blocks the attacks you thought of.
Login validation is looser on purpose. It only checks that a username and password were sent. Running the full password policy at login would tell someone the exact rules before they had logged in, and would reject attempts for the wrong reason.
Rules stop at the first structural failure. If a field is missing entirely, the response says it is required instead of also listing four complexity rules that nothing could satisfy.
Error responses
Validation failures return `422` and always look the same:
```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": [
    { "field": "password", "message": "Password must be at least 12 characters long." },
    { "field": "password", "message": "Password must contain at least one upper-case letter." }
  ]
}
```
One entry per broken rule, each naming its field. We do not send the submitted value back, because for a password field that value is the password.
`middleware/errorHandler.js` handles everything else:
Situation	Status	Response
Body is not valid JSON	`400`	`Request body is not valid JSON.`
Body is over the size limit	`413`	`Request body is too large.`
Error with its own status code	that code	The error's message
Anything unexpected	`500`	`An unexpected error occurred.`
Unexpected errors are logged on the server with the stack trace and the request details. The client only gets the status and a short message. Stack traces are useful to an attacker because they show which libraries and versions are in use and expose the folder layout, so they stay on the server.
A malformed body returns `400` rather than `500` because the client sent something invalid. Reporting a client mistake as a server fault would be misleading.
---
Testing
Postman collection
The collection in `postman/` has 23 requests in six folders with 95 assertions. It covers the requests that should succeed and a set that should be rejected.
Folder	Requests	Assertions
1. Service and HTTPS	2	11
2. Registration, success	3	11
3. Registration, invalid input	7	27
4. Login and token issue	5	23
5. JWT-protected route	4	15
6. Error handling	2	8
Total	23	95
Latest full run: 95 assertions, 95 passed, 0 failed, 0 errors.
Two assertions repeat across almost every request, checking that no password appears in the response and that no stack trace or file path is disclosed. That means information leakage is checked on every response, including error responses.
Some of the cases the collection covers:
Registering with `role: "admin"` is rejected
A NoSQL operator sent as a username is rejected at both registration and login, and no token is issued
A script payload in a username is rejected and is not echoed back
A token with an edited payload is reported invalid, which shows the signature is being checked
An unknown account returns the same response as a wrong password
A malformed JSON body returns `400`, not `500`
To run it:
Start the API with `npm run dev`
Import both files from `postman/`
Turn off SSL certificate verification in Postman's settings, since the certificate is self-signed
Select the HustleHub+ Local (HTTPS) environment
Run the collection
Jest tests
`backend/tests/rateLimiter.test.js` contains two tests, run with:
```bash
npm test
```
They check that the login rate limit returns `429` after the configured number of attempts, and that the same limit does not apply to unrelated endpoints.
Test evidence
Screenshots of the API responses, the full Postman run and the matching server logs are in `documents/testing-evidence/Testing Evidence.pdf`.
---
Usage
Once the server is running, a normal flow looks like this.
1. Register an account.
```bash
curl -k -X POST https://localhost:5000/api/v1/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"leago_t\",\"password\":\"Kx9!vLpQ2mZt\",\"role\":\"freelancer\"}"
```
2. Log in and get a token.
```bash
curl -k -X POST https://localhost:5000/api/v1/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"leago_t\",\"password\":\"Kx9!vLpQ2mZt\"}"
```
Copy the `token` value out of the response.
3. Call the protected route with it.
```bash
curl -k https://localhost:5000/api/v1/auth/protected ^
  -H "Authorization: Bearer <paste the token here>"
```
The `^` line continuation is for Windows Command Prompt. On macOS or Linux use `\` instead.
Postman is easier for anything beyond a quick check, since the collection already has all of this set up.
---
Troubleshooting
`JWT_SECRET must contain at least 32 characters.`
There is no `.env` file, or `JWT_SECRET` in it is blank or too short. Copy `.env.example` to `.env` and generate a secret using the command in the Configuration section.
`Error: ENOENT ... cert.pem`
The certificate has not been generated. Run `npm run generate-cert` from the `backend` folder.
Postman requests all fail with a certificate error
SSL certificate verification is still on. Turn it off in Settings → General. The certificate is self-signed, so Postman will not trust it.
Every Postman request returns 404
No environment is selected, so `{{baseUrl}}` resolves to nothing. Pick HustleHub+ Local (HTTPS) from the dropdown in the top right.
`openssl` is not recognised
OpenSSL is not on your PATH. On Windows it ships with Git at `C:\Program Files\Git\usr\bin\openssl.exe`.
`npm install` fails while building bcrypt
bcrypt is a native module and has to compile during install. Make sure you are on Node 18 or later, and try `npm install --foreground-scripts` so the build step is allowed to run.
---
Known Limitations
These are all deliberate for Part 1, but worth stating plainly.
Data is not persisted. Users are held in an in-memory array, so everything is lost when the server restarts. A database is introduced in Part 2.
No role-based access control. The role is stored in the token but no route checks it. That is a Part 2 requirement.
The certificate is self-signed, so clients have to be told to accept it. Fine locally, not suitable for production.
Only the auth routes exist. Gigs, bookings and transactions are later parts.
`npm run clean` uses a Unix command (`rm -rf`) and will not work in Windows Command Prompt.
---
Group Members
Name	Student Number
Atlegang Seboge	ST10443510
Khumo Machoga	ST10396677
Mamaphale Tema	ST10443515
Arlo Staples	ST10404431
---
References
IETF (Internet Engineering Task Force). 2015. RFC 7519: JSON Web Token (JWT). [Online]. Available at: https://datatracker.ietf.org/doc/html/rfc7519 [Accessed 3 September 2026].
IETF (Internet Engineering Task Force). 2020. RFC 8725: JSON Web Token Best Current Practices. [Online]. Available at: https://datatracker.ietf.org/doc/html/rfc8725 [Accessed 3 September 2026].
OWASP. 2021. OWASP Top 10:2021. [Online]. Available at: https://owasp.org/Top10/ [Accessed 3 September 2026].
Provos, N. & Mazières, D. 1999. A Future-Adaptable Password Scheme. In: Proceedings of the 1999 USENIX Annual Technical Conference. Berkeley: USENIX Association, pp. 81-91.