import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import axios from 'axios';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'chamunda_digital';

app.use(cors());
app.use(express.json());

let db;
let client;

// Connect to MongoDB
const connectToMongoDB = async () => {
  try {
    client = new MongoClient(MONGO_URI);
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB successfully!');
    
    // Create indexes
    await db.collection('customers').createIndex({ uan: 1 }, { unique: true });
    await db.collection('customers').createIndex({ mobile: 1 });
    await db.collection('auditResults').createIndex({ customerId: 1 });
    await db.collection('whatsappMessages').createIndex({ customerId: 1 });
    
    return true;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    return false;
  }
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    mongodb: db ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// MongoDB Connection Status
app.get('/api/mongodb/status', async (req, res) => {
  try {
    if (db) {
      await db.command({ ping: 1 });
      res.json({ 
        connected: true, 
        database: DB_NAME,
        collections: await db.listCollections().toArray()
      });
    } else {
      res.json({ connected: false });
    }
  } catch (error) {
    res.status(500).json({ connected: false, error: error.message });
  }
});

// Customer Routes
app.get('/api/customers', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    const customers = await db.collection('customers').find({}).toArray();
    res.json(customers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/customers', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    const result = await db.collection('customers').insertOne(req.body);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/customers/:id', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    const result = await db.collection('customers').findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { returnDocument: 'after' }
    );
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/customers/:id', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    await db.collection('customers').deleteOne({ id: req.params.id });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Audit Results Routes
app.get('/api/audit-results', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    const results = await db.collection('auditResults').find({}).sort({ timestamp: -1 }).toArray();
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/audit-results', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    const result = await db.collection('auditResults').insertOne({
      ...req.body,
      timestamp: new Date()
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// WhatsApp Messages Routes
app.get('/api/whatsapp-messages', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    const messages = await db.collection('whatsappMessages').find({}).sort({ timestamp: -1 }).toArray();
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/whatsapp-messages', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    const result = await db.collection('whatsappMessages').insertOne({
      ...req.body,
      timestamp: new Date()
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// WhatsApp Send Message
app.post('/api/whatsapp/send', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');

    const { phone, message, customerId, customerName, type } = req.body;

    if (!phone || !message) {
      return res.status(400).json({ error: 'Phone and message required' });
    }

    const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;

    if (!PHONE_NUMBER_ID || !ACCESS_TOKEN) {
      return res.status(500).json({ error: 'WhatsApp credentials not configured' });
    }

    // Send via WhatsApp Cloud API
    const url = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;
    const payload = {
      messaging_product: 'whatsapp',
      to: phone,
      type: 'text',
      text: { body: message }
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    // Store in DB
    await db.collection('whatsappMessages').insertOne({
      customerId,
      customerName,
      phone,
      message,
      type,
      status: 'sent',
      whatsappResponse: response.data,
      timestamp: new Date()
    });

    res.json({ success: true, whatsappId: response.data.messages[0].id });
  } catch (error) {
    console.error('WhatsApp send error:', error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data?.error || error.message });
  }
});

// Admin Settings Routes
app.get('/api/settings', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    const settings = await db.collection('settings').findOne({ type: 'admin' });
    res.json(settings || {});
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/settings', async (req, res) => {
  try {
    if (!db) throw new Error('Database not connected');
    await db.collection('settings').updateOne(
      { type: 'admin' },
      { $set: { ...req.body, updatedAt: new Date() } },
      { upsert: true }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
const startServer = async () => {
  await connectToMongoDB();
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`MongoDB: ${MONGO_URI}`);
  });
};

startServer().catch(console.error);

export default app;

