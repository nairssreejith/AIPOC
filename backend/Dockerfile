# syntax=docker/dockerfile:1.7

ARG BUILD_CONFIGURATION=Release

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS restore
WORKDIR /src
COPY ["backend.csproj", "."]
RUN dotnet restore "backend.csproj"

FROM restore AS build
COPY . .
RUN dotnet build "backend.csproj" -c ${BUILD_CONFIGURATION} --no-restore

FROM build AS publish
RUN dotnet publish "backend.csproj" -c ${BUILD_CONFIGURATION} --no-restore -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
ARG APP_UID=64123
ARG APP_GID=64123
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

RUN addgroup --system --gid ${APP_GID} appgroup \
	&& adduser --system --ingroup appgroup --uid ${APP_UID} appuser

COPY --from=publish /app/publish .
RUN chown -R appuser:appgroup /app
USER appuser

ENTRYPOINT ["dotnet", "backend.dll"]
