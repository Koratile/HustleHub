# HustleHub+ System Architecture

This document holds the architecture diagram for HustleHub+. The same diagram is embedded in the
project `README.md`, which is where the written explanation of the system lives.

HustleHub+ is built on the MERN stack. Part 1 delivers the **E** and **N** layers — Express running
on Node.js — together with an in-memory data store that will be replaced by **M** (MongoDB) in
Part 2, and the **R** layer (React) that will consume this API from the browser in Part 2.

Dashed edges and grey nodes are planned for later parts and are not implemented in Part 1.

## Architecture Diagram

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

## Trust Boundary

The boundary sits at the TLS listener in `server.js`. Everything above it — browsers, Postman, curl —
is untrusted and may send arbitrary input. Everything below it runs inside the application and is
only reached after transport encryption, security headers, origin checks and rate limiting have been
applied.

## Request Flow

Every request crosses the boundary over HTTPS and passes through the global middleware chain in the
order defined in `app.js`: Helmet, CORS, logging, body parsing, the general rate limit, and finally
the login rate limit for requests to the login path only. The login limiter is mounted before the
auth routes so that failed attempts are counted, not only successful ones.

After the middleware chain, the three routes diverge:

* **Registration** is validated, then the controller checks for a duplicate username, hashes the
  password with bcrypt and stores the new user. No token is issued.
* **Login** is validated, then the controller looks up the user, compares the supplied password
  against the stored hash and signs a JWT on success.
* **The protected route** does not run validation. It runs JWT verification first, and the
  controller is only reached once the token has been accepted.

Registration and login are deliberately **not** behind JWT verification, since a user cannot hold a
token before authenticating. Role authorisation sits between JWT verification and the controller in
the design, but is not implemented in Part 1.

Errors raised anywhere in the pipeline are handed to the central error handler, which decides the
status code and returns a safe message. Nothing else in the application writes an error response
directly.
