FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

ARG API_URL
RUN API_URL="${API_URL}" npm run configure:aws

FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/tvot/browser/ /usr/share/nginx/html/

EXPOSE 80
