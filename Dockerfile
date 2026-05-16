# 1. Use an official Node.js runtime as the base image
FROM node:20

# 2. Set the working directory inside the cloud container
WORKDIR /app

# 3. Copy package files and install your node modules
COPY package*.json ./
RUN npm install

# 4. Copy the rest of your chatbot files (index.html, server.js, etc.)
COPY . .

# 5. Hugging Face expects apps to run on port 7860
EXPOSE 7860
ENV PORT=7860

# 6. The command to start your Express server
CMD ["node", "server.js"]