# ============================================
# Stage 1: Build
# ============================================
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy parent POM first for dependency caching
COPY pom.xml ./pom.xml
COPY api-gateway/pom.xml ./api-gateway/pom.xml

# Download dependencies (cached layer)
RUN mvn dependency:go-offline -pl api-gateway -am -B

# Copy source code
COPY api-gateway/src ./api-gateway/src

# Build the service
RUN mvn package -pl api-gateway -am -DskipTests -B

# ============================================
# Stage 2: Run
# ============================================
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

COPY --from=build /app/api-gateway/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
