# User Onboarding & Approval Platform Architecture

## Overview
The system is split into three stateless services plus managed data services:

| Layer | Responsibility | Tech Stack |
| --- | --- | --- |
| Presentation (`frontend/`) | React SPA for end users and administrators. Talks to backend API via HTTPS using JWT bearer tokens. | React 18, Vite, TypeScript |
| API (`backend/`) | ASP.NET Core 8 Web API exposing authentication, registration, and admin approval endpoints. Persists to Azure SQL Database and emits workflow events. | .NET 8, EF Core, SQLClient, JWT auth |
| Workflow (`workflow/`) | Background worker that consumes onboarding events from a message queue to trigger notifications/integrations without coupling API request latency. | Node.js worker + RabbitMQ |

Supporting services:
- **Azure SQL Database** holds `Users`, `ApprovalEvents`, and audit data. Connection secrets provided via environment variables/KeyVault.
- **RabbitMQ** (or Azure Service Bus in production) decouples long-running approval workflows from API traffic for horizontal scaling.

All components are containerized with Docker and orchestrated via `docker-compose.yml` for local development. Each container only reads required secrets via environment variables, keeping images immutable and stateless. Horizontal scaling is achieved by running multiple API and workflow containers behind a load balancer or queue consumer group.

## Data Model
`Users` table:
- `Id` (GUID, PK)
- `Name` (nvarchar(200))
- `Email` (nvarchar(256), unique)
- `PasswordHash`
- `Status` (Pending/Approved/Rejected)
- `CreatedAt` (datetimeoffset)
- `Role` (Admin/User)

`ApprovalEvents` table records every admin decision with timestamp, admin id, and outcome for auditing.

## API Contract (initial)
- `POST /api/auth/register` &rarr; registers a new user (Status=Pending, Role=User)
- `POST /api/auth/login` &rarr; returns JWT (pending users can login to view status but cannot access protected resources)
- `GET /api/users/me` &rarr; returns profile/status
- `GET /api/admin/pending` &rarr; Admin-only list of Pending users
- `POST /api/admin/approve/{id}` &rarr; Approve user (transitions Pending&rarr;Approved)
- `POST /api/admin/reject/{id}` &rarr; Reject user (Pending&rarr;Rejected)

Invalid transitions (e.g., approving already approved) are blocked with HTTP 409.

## Security
- Passwords hashed with ASP.NET Core Identity `PasswordHasher`
- JWT tokens signed with symmetric key stored in env var `JWT__Key`
- Admin endpoints guarded by `[Authorize(Roles = "Admin")]`
- SQL credentials and RabbitMQ URLs read from environment variables; no secrets in source control.

## Workflow Events
When a user transitions status, the API publishes a message (user id, old status, new status, timestamp) to the queue. Workflow worker consumes these events to send emails or integrate with other systems. This keeps the API stateless and responsive.

## Next Steps
1. Scaffold .NET 8 Web API under `backend/`
2. Implement EF Core context and migrations for Azure SQL
3. Build workflow worker skeleton
4. Create React frontend with admin/user dashboards
5. Add Dockerfiles and top-level compose for local orchestration
6. Expand README with setup/testing instructions
