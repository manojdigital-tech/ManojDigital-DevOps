import express from 'express';
import mongoose from 'mongoose';

const {
  PORT = 3000,
  MONGO_HOST = 'mongodb',
  MONGO_PORT = '27017',
  MONGO_DB = 'appdb',
  MONGO_INITDB_ROOT_USERNAME: MONGO_USER,
  MONGO_INITDB_ROOT_PASSWORD: MONGO_PASS
} = process.env;

const app = express();
app.use(express.json());

// Connection string using Secrets + ConfigMap
const mongoUri = `mongodb://${MONGO_USER}:${MONGO_PASS}@${MONGO_HOST}:${MONGO_PORT}/${MONGO_DB}?authSource=admin`;

const itemSchema = new mongoose.Schema({
  name: String,
  createdAt: { type: Date, default: Date.now }
});
const Item = mongoose.model('Item', itemSchema);

async function connectMongo() {
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB');
  } catch (err) {
    console.error('Mongo connection error:', err.message);
    process.exit(1);
  }
}

app.get('/', (_req, res) => {
  res.send(`
    <h2>Welcome to the Node.js + MongoDB Kubernetes Demo</h2>
    <p>Try <a href="/items">/items</a> or use POST to add items.</p>
  `);
});


app.get('/health', async (_req, res) => {
  const state = mongoose.connection.readyState; // 1 = connected
  res.json({ status: state === 1 ? 'ok' : 'degraded', mongoReadyState: state });
});

app.get('/items', async (_req, res) => {
  const items = await Item.find().sort({ createdAt: -1 }).limit(50);
  res.json(items);
});

app.post('/items', async (req, res) => {
  const { name } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name required' });
  const item = await Item.create({ name });
  res.status(201).json(item);
});

app.listen(PORT, async () => {
  await connectMongo();
  console.log(`Node app listening on port ${PORT}`);
});
