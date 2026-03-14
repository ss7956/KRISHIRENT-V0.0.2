# ============================================
# Stage 1: Build
# ============================================
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy parent POM first for dependency caching
COPY pom.xml ./pom.xml
COPY discovery-server/pom.xml ./discovery-server/pom.xml

# Download dependencies (cached layer)
RUN mvn dependency:go-offline -pl discovery-server -am -B

# Copy source code
COPY discovery-server/src ./discovery-server/src

# Build the service
RUN mvn package -pl discovery-server -am -DskipTests -B

# ============================================
# Stage 2: Run
# ============================================
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

COPY --from=build /app/discovery-server/target/*.jar app.jar

EXPOSE 8761

ENTRYPOINT ["java", "-jar", "app.jar"]
