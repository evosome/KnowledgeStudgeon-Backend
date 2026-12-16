# Multi-stage build for API Gateway + game client.
# Build context = project root (docker-compose.yml: context: .)
# Build: docker compose build gateway

# ─── Stage 1: Build Svelte SPA ───────────────────────────────────────────
FROM node:22-alpine AS game-build
WORKDIR /game
COPY game/package.json game/package-lock.json ./
RUN npm ci --prefer-offline
COPY game/ ./
RUN npm run build   # → /game/build/web

# ─── Stage 2: Build Spring Cloud Gateway ─────────────────────────────────
FROM maven:3.9-eclipse-temurin-21 AS jar-build
WORKDIR /build
COPY gateway/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY gateway/src ./src
RUN mvn -q -B package -DskipTests

# ─── Stage 3: Runtime ────────────────────────────────────────────────────
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=jar-build /build/target/*.jar app.jar
COPY --from=game-build /game/build/web /app/static/game
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]

