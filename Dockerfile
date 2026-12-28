# ---- Build stage ----
FROM node:20-alpine AS build
ARG APP_VERSION=dev
ARG BASE_PATH=/
ENV APP_VERSION=$APP_VERSION BASE_PATH=$BASE_PATH
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# ---- Runtime stage ----
# Current stable nginx, plus Alpine security updates applied at build time
# so the image scan (Trivy) finds no fixable critical or high vulnerabilities.
FROM nginx:stable-alpine
ARG BASE_PATH=/
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Served under a sub-path (e.g. /paisatrack/)? Map it onto the files so it works whether
# or not the reverse proxy in front strips the prefix.
RUN if [ "$BASE_PATH" != "/" ]; then \
      p="${BASE_PATH%/}"; \
      sed -i "s|# BASE_PATH_REWRITE|absolute_redirect off;\n  location = $p { return 301 $p/; }\n  rewrite ^$p/(.*)\$ /\$1 last;|" /etc/nginx/conf.d/default.conf; \
    fi
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
# 127.0.0.1, not localhost: in Alpine, localhost resolves to ::1 first
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
CMD ["nginx", "-g", "daemon off;"]
