# ใช้ Node.js แบบ Alpine ซึ่งมีขนาดเล็กและเบา เหมาะกับทั้ง x86 และ ARM (Raspberry Pi)
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]