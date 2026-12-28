# syntax=docker/dockerfile:1
# BLINK website, self-hosted. Needs an external PostgreSQL. Not tested yet: Docker was not available where it was written.
#
#   docker build --secret id=env,src=.env.production -t blink-web .
#   docker run -p 3000:3000 --env-file .env.production blink-web
#
# .env.production holds the variables from .env.example. Write values WITHOUT quotes, docker run passes quotes on.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# The build needs the variables: NEXT_PUBLIC_* values are written into the pages and texts come from the database.
# The file is only mounted for this one step and never becomes part of the image.
RUN --mount=type=secret,id=env,target=/app/.env.local,required=true \
    grep -q '^NEXT_PUBLIC_SITE_URL=https://' .env.local && grep -q '^DATABASE_URL=.' .env.local && BUILD_STANDALONE=1 npm run build

FROM node:24-slim
WORKDIR /app
# 0.0.0.0, never 127.0.0.1: Next.js would treat its own language rewrites as another site.
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=4s CMD node -e "fetch('http://localhost:3000/api/health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "server.js"]
