FROM node:18-slim

WORKDIR /usr/src/app

# Install PostgreSQL client (for pg_isready) and install node deps
RUN apt-get update && apt-get install -y postgresql-client --no-install-recommends && rm -rf /var/lib/apt/lists/* 

COPY package.json package-lock.json ./
RUN npm ci --omit=dev --silent

COPY . .

# Ensure entrypoint is executable
RUN chmod +x ./docker-entrypoint.sh || true

EXPOSE 3000

ENTRYPOINT ["sh","/usr/src/app/docker-entrypoint.sh"]
