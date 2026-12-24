# Stage 1: Build aplikasi statis dengan Node.js
FROM node:22-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: Serve hasil build dengan Nginx non-root di port 8080
FROM nginx:alpine AS runtime

# Terapkan security patch terbaru untuk semua paket OS Alpine (zlib, pcre2, busybox, dll.)
RUN apk update && apk upgrade --no-cache

# Hapus konfigurasi default dan pasang konfigurasi custom
RUN rm -rf /etc/nginx/conf.d/*
COPY docker/nginx.conf /etc/nginx/nginx.conf

# Salin hasil build statis dengan kepemilikan user nginx bawaan alpine
COPY --chown=nginx:nginx --from=builder /app/dist /usr/share/nginx/html

# Pastikan direktori runtime/cache bisa diakses user non-root (nginx)
RUN mkdir -p /var/cache/nginx /var/run /tmp \
    && chown -R nginx:nginx /var/cache/nginx /var/run /usr/share/nginx/html /etc/nginx/nginx.conf

USER nginx

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1:8080/health || exit 1

CMD ["nginx", "-g", "daemon off;"]