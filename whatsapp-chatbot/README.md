# WhatsApp Auto Reply Chatbot

A Node.js chatbot that automatically replies to WhatsApp messages using the Meta WhatsApp Business Platform API.

## 📁 Folder Structure

```
whatsapp-chatbot/
├── package.json          # Dependencies
├── server.js             # Main server file
├── .env.example          # Environment variables template
└── README.md             # This file
```

## 🚀 Installation

1. Navigate to the chatbot folder:
```bash
cd whatsapp-chatbot
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
copy .env.example .env
```

4. Edit `.env` file and add your credentials:
```
ACCESS_TOKEN=your_facebook_access_token
PHONE_NUMBER_ID=your_phone_number_id
VERIFY_TOKEN=your_custom_verify_token
```

## 🔧 Meta Developer Dashboard Setup

1. Go to [Meta Developer Dashboard](https://developers.facebook.com/)
2. Create a new App (Business type)
3. Add "WhatsApp" product to your app
4. Get your **Access Token** and **Phone Number ID**
5. Configure Webhook:
   - Callback URL: `https://your-render-url.onrender.com/webhook` (or your ngrok URL)
   - Verify Token: Use the same token you set in `.env`
6. Subscribe to `messages` webhook field

## ▶️ Run the Server

```bash
npm start
```

Server will start on `http://localhost:3000`

## 📱 Testing with ngrok (Local Development)

1. Install ngrok:
```bash
npm install -g ngrok
```

2. Start your server:
```bash
npm start
```

3. In another terminal, create ngrok tunnel:
```bash
ngrok http 3000
```

4. Use the ngrok URL in Meta dashboard for webhook

## 💬 Auto Reply Logic

| User Message | Bot Response |
|-------------|--------------|
| hi, hello, hey | "Hello 👋 Welcome to our service. How can we help you?" |
| price, cost, pricing | "Our product price is ₹500." |
| support, help | "Our support team will contact you shortly." |
| (any other) | "Please type: hi / price / support." |

## 📤 API Endpoint to Send Message

You can also send messages programmatically:

```bash
POST /send-message
Content-Type: application/json

{
  "phoneNumber": "919999999999",
  "message": "Hello from API!"
}
```

## 🔗 WhatsApp Graph API Reference

- Base URL: `https://graph.facebook.com/v17.0/`
- Send Message: `POST /{PHONE_NUMBER_ID}/messages`
- Documentation: https://developers.facebook.com/docs/whatsapp

## ⚠️ Important Notes

1. **Access Token**: Short-lived tokens expire in ~24 hours. For production, implement token refresh.
2. **Phone Number**: Must be verified WhatsApp Business API phone number.
3. **Sandbox Mode**: Use test numbers provided by Meta for development.
4. **Webhooks**: Meta requires a publicly accessible URL (use ngrok for testing).

## 📄 License

ISC
</parameter>
</create_file>
