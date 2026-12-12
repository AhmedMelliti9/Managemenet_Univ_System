# syntax=docker/dockerfile:1

# ---------- Build stage ----------
FROM node:22-alpine AS build
WORKDIR /app

# The browser talks to the same origin; nginx proxies /api to the backend.
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

COPY university-management-frontend/package.json university-management-frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY university-management-frontend/ ./
RUN npm run build

# ---------- Runtime stage ----------
FROM nginx:1.27-alpine AS runtime

COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 5173
