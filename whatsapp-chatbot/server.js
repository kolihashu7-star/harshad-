// WhatsApp Auto Reply Chatbot
// Using Express.js and Meta WhatsApp API

const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
app.use(bodyParser.json());

const PORT = 3000;

// Your WhatsApp Credentials from .env
const PHONE_NUMBER_ID = '1009369798926449';
const ACCESS_TOKEN = 'EAAbiMMLsZBDIBQ6oKoNnvf9hUZBEXpZA4xZBPntiQXCGJc0BZByD6ZCUeC7fpH9wQrPSruVLScXudS9fn9chghiYVNrWtS6xfqwA5oGoOIE3j0879At0KiPZBzLou7o7rHOjwzvJZAo5ZCLMbKAA4SP1yyY00SYUfMx6yfZCS4hGbBym1XP3oyu2sshElZA5vMKIwZDZD';
const VERIFY_TOKEN = 'my_whatsapp_verify_token_2024';

// Auto Reply Message Function
const getAutoReplyMessage = (userMessage) => {
  const message = userMessage.toLowerCase().trim();
  
  if (message === 'hi' || message === 'hello' || message === 'hey') {
    return "Hello 👋 Welcome to our service. How can we help you?";
  }
  else if (message === 'price' || message === 'cost' || message === 'pricing') {
    return "Our product price is ₹500.";
  }
  else if (message === 'support' || message === 'help') {
    return "Our support team will contact you shortly.";
  }
  else {
    return "Please type: hi / price / support.";
  }
};

// Webhook for WhatsApp - VERIFY (Meta verification)
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('✅ Webhook Verified!');
    res.status(200).send(challenge);
  } else {
    console.log('❌ Webhook Verification Failed!');
    res.sendStatus(403);
  }
});

// Webhook for WhatsApp - RECEIVE MESSAGES
app.post('/webhook', async (req, res) => {
  const body = req.body;

  // Check if this is a WhatsApp message
  if (body.object === 'whatsapp_business_account') {
    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const messageData = changes?.value?.messages?.[0];

    if (messageData) {
      const from = messageData.from;
      const userMessage = messageData.text?.body || '';

      console.log(`📩 Message received from ${from}: ${userMessage}`);

      // Get auto reply
      const reply = getAutoReplyMessage(userMessage);

      // Send reply
      try {
        await sendWhatsAppMessage(from, reply);
        console.log(`✅ Reply sent: ${reply}`);
      } catch (error) {
        console.error('❌ Error sending message:', error.message);
      }
    }

    res.status(200).send('OK');
  } else {
    res.sendStatus(404);
  }
});

// Function to send WhatsApp message
const sendWhatsAppMessage = async (to, text) => {
  const url = `https://graph.facebook.com/v17.0/${PHONE_NUMBER_ID}/messages`;
  
  const data = {
    messaging_product: 'whatsapp',
    to: to,
    text: { body: text }
  };

  const headers = {
    'Authorization': `Bearer ${ACCESS_TOKEN}`,
    'Content-Type': 'application/json'
  };

  await axios.post(url, data, { headers });
};

// Start Server
app.listen(PORT, () => {
  console.log('═══════════════════════════════════════════════════════');
  console.log('   🤖 WhatsApp Auto Reply Chatbot Running!');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`   📱 Server: http://localhost:${PORT}`);
  console.log(`   🔗 Webhook URL: http://localhost:${PORT}/webhook`);
  console.log('═══════════════════════════════════════════════════════');
  console.log('   💬 Auto Reply Ready!');
  console.log('   Type "hi" - Get welcome message');
  console.log('   Type "price" - Get price info');
  console.log('   Type "support" - Get support');
  console.log('═══════════════════════════════════════════════════════');
});