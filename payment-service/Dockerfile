# ============================================
# Stage 1: Build
# ============================================
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy parent POM first for dependency caching
COPY pom.xml ./pom.xml
COPY payment-service/pom.xml ./payment-service/pom.xml

# Download dependencies (cached layer)
RUN mvn dependency:go-offline -pl payment-service -am -B

# Copy source code
COPY payment-service/src ./payment-service/src

# Build the service
RUN mvn package -pl payment-service -am -DskipTests -B

# ============================================
# Stage 2: Run
# ============================================
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Create data directory for H2 database persistence
RUN mkdir -p /app/data

COPY --from=build /app/payment-service/target/*.jar app.jar

EXPOSE 8084

ENTRYPOINT ["java", "-jar", "app.jar"]
