FROM node:20-alpine
WORKDIR /app

# >>> Add these two lines <<<
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
# ^ ensures next.config.js sees it during `npm run build`

COPY package.json ./
RUN npm install
COPY . .
RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["npm", "start"]
