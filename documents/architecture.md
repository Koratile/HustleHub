# HustleHub+ System Architecture

## Architecture Diagram

```mermaid
graph TB
    subgraph "Untrusted Zone - Client Layer"
        Browser[Web Browser<br/>React Frontend]
        Postman[Postman API Client]
    end

    subgraph "Trusted Zone - Server Layer"
        
        subgraph "Network Security"
            HTTPS[HTTPS/TLS 1.3<br/>SSL Certificates]
            SecurityHeaders[Security Headers<br/>Helmet.js]
        end

        subgraph "API Gateway & Middleware Layer"
            Express[Express Server]
            subgraph "Security Middleware"
                RateLimit[Rate Limiter<br/>express-rate-limit]
                CORS[CORS Configuration]
                Logger[Request Logger<br/>Morgan + Custom Logger]
            end
            subgraph "Validation Layer"
                Validator[Input Validation<br/>express-validator]
                Normalisation[Input Normalisation<br/>trim, lowercase]
            end
        end

        subgraph "Authentication & Authorization"
            JWTMiddleware[JWT Authentication<br/>verifyToken - Part 1]
            RoleCheck[Role Authorization<br/>authorizeRoles - Part 2]
            PasswordHash[Password Hashing<br/>bcrypt]
            TokenGen[JWT Generation<br/>jsonwebtoken]
        end

        subgraph "Business Logic Layer"
            Controllers[Controllers]
            AuthController[Auth Controller<br/>register/login/me]
            Services[Services]
            UserService[User Service<br/>CRUD Operations]
        end

        subgraph "Data Layer"
            InMemory[(In-Memory Data Store<br/>Kamo's users array)]
            futureDB[(Future: MongoDB<br/>Part 2)]
        end

        subgraph "Security Monitoring"
            ErrorHandler[Error Handler<br/>Secure Error Mgmt]
            AuditLogs[Audit Logs]
            HealthCheck[Health Check Endpoint]
        end
    end

    %% Data flow with clear boundaries
    Browser -->|HTTPS Boundary| HTTPS
    Postman -->|HTTPS Boundary| HTTPS
    
    %% Internal flow
    HTTPS --> SecurityHeaders
    SecurityHeaders --> Express
    Express --> RateLimit
    RateLimit --> CORS
    CORS --> Logger
    Logger --> Validator
    Validator --> Normalisation
    Normalisation --> JWTMiddleware
    
    JWTMiddleware --> RoleCheck
    RoleCheck -.->|Part 2| AuthController
    AuthController --> PasswordHash
    AuthController --> TokenGen
    AuthController --> UserService
    UserService --> InMemory
    UserService --> futureDB
    
    JWTMiddleware --> ErrorHandler
    AuthController --> ErrorHandler
    ErrorHandler --> AuditLogs
    ErrorHandler --> HealthCheck

    %% Styling
    classDef untrusted fill:#ffcccc,stroke:#cc0000,color:#000,stroke-width:2px
    classDef trusted fill:#d4edda,stroke:#155724,color:#000,stroke-width:2px
    classDef security fill:#ff6b6b,color:#fff
    classDef auth fill:#4ecdc4,color:#fff
    classDef data fill:#45b7d1,color:#fff
    classDef business fill:#96ceb4,color:#000
    classDef future fill:#ffd93d,color:#000,stroke:#ff6b6b,stroke-width:2px,stroke-dasharray: 5 5
    
    class Browser,Postman untrusted
    class HTTPS,SecurityHeaders,Express,RateLimit,CORS,Logger,Validator,Normalisation,ErrorHandler security
    class JWTMiddleware,PasswordHash,TokenGen auth
    class InMemory,futureDB data
    class Controllers,Services,AuthController,UserService business
    class RoleCheck,futureDB future