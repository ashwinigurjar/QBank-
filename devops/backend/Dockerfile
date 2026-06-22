# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 — Build the Spring Boot fat JAR with Maven
# ─────────────────────────────────────────────────────────────────────────────
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build

WORKDIR /build

# Copy dependency manifests first for layer caching
COPY pom.xml ./
RUN mvn dependency:go-offline -q

# Copy the full source tree and build (skip tests — tests run in CI)
COPY src ./src
RUN mvn package -DskipTests -q

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 — Minimal JRE runtime image
# ─────────────────────────────────────────────────────────────────────────────
FROM eclipse-temurin:21.0.5_11-jre-alpine AS runtime

# Install curl for healthcheck
RUN apk add --no-cache curl

WORKDIR /app

# Non-root user for security — create dirs and set ownership before USER switch
RUN addgroup -S qbank && adduser -S qbank -G qbank && \
    mkdir -p /app/logs && \
    chown -R qbank:qbank /app

USER qbank

# Copy the fat JAR from build stage
COPY --chown=qbank:qbank --from=build /build/target/*.jar app.jar

EXPOSE 8080

# JVM tuning: enable virtual threads, set memory limits
ENV JAVA_OPTS="-XX:+UseContainerSupport \
               -XX:MaxRAMPercentage=70.0 \
               -XX:+UseG1GC \
               -Djava.security.egd=file:/dev/./urandom \
               -Dspring.profiles.active=docker"

# Use Flyway db push (Spring Boot runs Flyway on startup via auto-configuration)
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
