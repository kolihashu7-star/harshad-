const fs = require('fs');
const data = {
  "name": "whatsapp-auto-reply-chatbot",
  "version": "1.0.0",
  "description": "WhatsApp Auto Reply Chatbot",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "axios": "^1.6.0",
    "body-parser": "^1.20.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2"
  }
};
fs.writeFileSync('package.json', JSON.stringify(data, null, 2));
console.log('package.json created successfully');
