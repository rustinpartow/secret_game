FROM node:24.24.0-alpine

WORKDIR /app

# Install backend dependencies
COPY backend/package*.json ./backend/
RUN npm --prefix backend ci

# Install frontend dependencies
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend install --legacy-peer-deps

# Copy source files
COPY backend ./backend
COPY frontend ./frontend
COPY package*.json ./

# Build backend and frontend
RUN npm --prefix backend run build && CI=false npm --prefix frontend run build

ENV NODE_ENV=production
EXPOSE 3001

CMD ["node", "backend/dist/index.js"]
