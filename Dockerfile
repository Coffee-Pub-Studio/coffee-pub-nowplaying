FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY server.js ./
COPY public ./public
ENV PORT=8097
EXPOSE 8097
CMD ["node", "server.js"]
