# ---- Build stage ----
FROM node:20-slim AS build
WORKDIR /app

# Install build dependencies needed by native modules (sharp, workerd)
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 make g++ && \
    rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- Production stage ----
FROM node:20-slim AS production
WORKDIR /app

RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser \
    && chown appuser:appgroup /app

# wrangler dev writes local state (.wrangler/) and its config/logs under $HOME,
# so the app directory must be writable by the runtime user.
ENV HOME=/app \
    WRANGLER_SEND_METRICS=false

COPY --from=build --chown=appuser:appgroup /app/package.json /app/package-lock.json ./
COPY --from=build --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=build --chown=appuser:appgroup /app/dist ./dist
COPY --from=build --chown=appuser:appgroup /app/worker ./worker
COPY --from=build --chown=appuser:appgroup /app/wrangler.jsonc ./

USER appuser

EXPOSE 8787

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:8787/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]

# --ip 0.0.0.0: wrangler dev binds to localhost by default, which is
# unreachable through a published container port.
CMD ["npx", "wrangler", "dev", "--ip", "0.0.0.0", "--port", "8787"]
