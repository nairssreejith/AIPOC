# Adani Onboarding Platform

Full-stack onboarding prototype featuring an ASP.NET Core 8 backend and a React (Vite + TypeScript) frontend. The API manages user registration, admin approvals, and JWT-based authentication, while the frontend provides admin workflows and self-service status tracking.

## Requirements

- .NET 8 SDK
- Node.js 20+ and npm 10+
- Docker Desktop 4.24+ (for container workflows)

## Local development

### Backend API
```powershell
cd backend
$env:ASPNETCORE_URLS = "http://0.0.0.0:5099"
dotnet run
```
The API exposes Swagger UI at `http://localhost:5099/swagger` and a health check at `http://localhost:5099/healthz`.

### Frontend (Vite dev server)
```powershell
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 5173
```
Set `VITE_API_BASE_URL` in `.env.development` if you need a non-default API origin.

## Secrets & environment variables

No credentials live in the repository. Before running the backend you must provide:

- `Jwt__Key` – 64+ character signing key.
- `ConnectionStrings__DefaultConnection` (or `DATABASE_CONNECTION`) – real SQL connection string when not using the in-memory provider.
- `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` (or `AdminSeed:Email` / `AdminSeed:Password`) – credentials for the initial admin, when seeding.

For local development, use the .NET Secret Manager so nothing is committed:

```powershell
cd backend
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "<generate-a-long-random-string>"
dotnet user-secrets set "ADMIN_SEED_PASSWORD" "<admin-password>"
# Optional: dotnet user-secrets set "ConnectionStrings:DefaultConnection" "<sql-connection-string>"
```

When running containers, pass the same values via `docker run -e` or populate them in `docker-compose.yml` / an `.env` file.

## Container images

### Backend image
```powershell
cd backend
docker build -t onboarding-backend:latest .
docker run --rm -p 5099:8080 `
  -e ASPNETCORE_ENVIRONMENT=Development `
  -e ASPNETCORE_URLS=http://0.0.0.0:8080 `
  -e DATABASE_PROVIDER=InMemory `
  onboarding-backend:latest
```
Override the `Jwt__*` and database variables in `docker run` (or via secrets) when targeting production.

### Frontend image
```powershell
cd frontend
docker build -t onboarding-frontend:latest --build-arg VITE_API_BASE_URL=http://localhost:5099/api .
docker run --rm -p 5173:80 onboarding-frontend:latest
```
`VITE_API_BASE_URL` is baked into the static bundle at build time; pass the backend URL that the containerized frontend should call.

## Orchestrated workflow (backend first, then frontend)

A root-level `docker-compose.yml` coordinates both services so the backend container becomes healthy before the frontend starts.

```powershell
docker compose up --build
```
- Backend becomes available on `http://localhost:5099` and advertises its health at `/healthz`.
- Frontend (served by Nginx) is exposed on `http://localhost:5173` and proxies API traffic to the backend’s internal hostname.
- Update environment variables or build args inside `docker-compose.yml` to target SQL Server, adjust JWT settings, or change published ports.

Stop the stack with:
```powershell
docker compose down
```

## Health & troubleshooting

- `GET /healthz` confirms backend readiness (used by `docker compose`).
- Check container logs via `docker compose logs backend` / `frontend` if either service fails to start.
- Use `npm run build` and `dotnet build` locally before creating images to catch compile-time errors early.
