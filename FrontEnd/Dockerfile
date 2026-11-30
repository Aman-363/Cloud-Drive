# --- Stage 1: Build React static bundle ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Pass backend API URL at build time (Vite uses VITE_API_URL; CRA uses REACT_APP_API_URL)
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL
 
RUN npm run build

# --- Stage 2: Serve static files via lightweight Nginx ---
FROM nginx:alpine

# Remove default Nginx config and copy our SPA-ready config
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy compiled assets from Stage 1 (change 'dist' to 'build' if using Create React App)
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]