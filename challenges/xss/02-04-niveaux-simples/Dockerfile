FROM node:22-alpine
WORKDIR /app
COPY app/package.json app/server.js ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
