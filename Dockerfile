# ---- Base Stage ----
# Use a specific Node.js version for reproducibility
FROM node:20-alpine AS base
WORKDIR /app

# ---- Dependencies Stage ----
# This stage is dedicated to installing dependencies. It's cached by Docker
# and only re-runs if package.json or the lockfile changes.
FROM base AS deps
# Install pnpm
RUN npm install -g pnpm
# Copy only the files needed to install dependencies
COPY package.json pnpm-lock.yaml ./
# Install ALL dependencies (including dev) needed for the build step
RUN pnpm install --frozen-lockfile

# ---- Builder Stage ----
# This stage builds the TypeScript code into JavaScript.
FROM deps AS builder
# Copy the rest of the source code
COPY . .
# Run the build script defined in package.json
RUN pnpm build

# ---- Production Stage ----
# This is the final, small image that will be deployed.
FROM base AS production
ENV NODE_ENV=production
# Install pnpm
RUN npm install -g pnpm
# Copy artifacts from the builder stage
COPY --from=builder /app/package.json /app/pnpm-lock.yaml ./
COPY --from=builder /app/dist ./dist
# Install ONLY production dependencies, pruning dev dependencies
RUN pnpm install --prod --frozen-lockfile

# Expose the port the app runs on
EXPOSE 3001

# The command that starts the app
CMD ["pnpm", "start"]