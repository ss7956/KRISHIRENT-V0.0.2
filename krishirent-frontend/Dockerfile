# ============================================
# Stage 1: Build Angular App
# ============================================
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files first for dependency caching
COPY krishirent-frontend/package*.json ./

# Install dependencies
RUN npm ci

# Copy the rest of the source code
COPY krishirent-frontend/ ./

# Build for production
RUN npm run build

# ============================================
# Stage 2: Serve with Nginx
# ============================================
FROM nginx:alpine

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx config
COPY krishirent-frontend/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built Angular app from build stage
# Angular 19 with application builder outputs to dist/<project-name>/browser
COPY --from=build /app/dist/krishirent-frontend/browser /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
