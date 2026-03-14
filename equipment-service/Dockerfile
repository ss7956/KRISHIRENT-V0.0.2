# ============================================
# Stage 1: Build
# ============================================
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy parent POM first for dependency caching
COPY pom.xml ./pom.xml
COPY equipment-service/pom.xml ./equipment-service/pom.xml

# Download dependencies (cached layer)
RUN mvn dependency:go-offline -pl equipment-service -am -B

# Copy source code
COPY equipment-service/src ./equipment-service/src

# Build the service
RUN mvn package -pl equipment-service -am -DskipTests -B

# ============================================
# Stage 2: Run
# ============================================
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Create data directory for H2 database persistence
RUN mkdir -p /app/data

COPY --from=build /app/equipment-service/target/*.jar app.jar

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "app.jar"]
