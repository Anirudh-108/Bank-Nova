# Multi-stage Dockerfile for any BankNova Spring Boot microservice
# Usage: docker build --build-arg SERVICE_NAME=auth-service -t banknova/auth-service .

FROM maven:3.9-eclipse-temurin-17 AS build
ARG SERVICE_NAME
WORKDIR /workspace

# Copy parent and module POMs first for better layer caching
COPY pom.xml .
COPY common-lib/pom.xml common-lib/
COPY auth-service/pom.xml auth-service/
COPY account-service/pom.xml account-service/
COPY transaction-service/pom.xml transaction-service/
COPY notification-service/pom.xml notification-service/
COPY loan-service/pom.xml loan-service/
COPY ai-assistant-service/pom.xml ai-assistant-service/
COPY api-gateway/pom.xml api-gateway/

RUN mvn -B -pl ${SERVICE_NAME} -am dependency:go-offline

# Copy source code and package the target service
COPY common-lib/src common-lib/src
COPY ${SERVICE_NAME}/src ${SERVICE_NAME}/src

RUN mvn -B -pl ${SERVICE_NAME} -am package -DskipTests \
    && cp ${SERVICE_NAME}/target/*.jar /workspace/app.jar

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

RUN addgroup -S banknova && adduser -S banknova -G banknova
COPY --from=build /workspace/app.jar /app/app.jar
RUN chown -R banknova:banknova /app

USER banknova
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
