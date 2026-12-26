# Stage 1: Build React + Vite Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY index.html tailwind.config.js postcss.config.js vite.config.js ./
COPY src ./src
COPY public ./public
RUN npm run build

# Stage 2: Python FastAPI Backend serving API + built dist/
FROM python:3.11-slim
WORKDIR /app

COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt

COPY backend ./backend
COPY run_backend.py ./run_backend.py
COPY --from=frontend-builder /app/dist ./dist

ENV PYTHONUNBUFFERED=1
EXPOSE 10000

CMD ["python", "run_backend.py"]
