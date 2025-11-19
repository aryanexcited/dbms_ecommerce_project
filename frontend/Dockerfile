FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Copy source code
COPY . .

EXPOSE 3001

# Command will be overridden by docker-compose
CMD ["npm", "run", "dev"]