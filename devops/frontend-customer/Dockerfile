# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 — Node.js build
# ─────────────────────────────────────────────────────────────────────────────
FROM node:20.18.1-alpine AS build

WORKDIR /app

# Copy package files first for dependency caching
COPY package.json ./
RUN npm install

# Copy source and build
COPY . .
RUN npm run build

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 — Nginx to serve the production build
# ─────────────────────────────────────────────────────────────────────────────
FROM nginx:1.27.3-alpine AS runtime

# Remove default nginx config
RUN rm /etc/nginx/conf.d/default.conf

# Copy our custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built assets from build stage
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
