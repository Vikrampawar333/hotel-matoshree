import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// API Endpoints
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'HospitalityOS Core',
    version: '2.4.0',
    timestamp: new Date().toISOString()
  });
});

// AI Concierge Chat webhook endpoint
app.post('/api/ai/concierge', (req, res) => {
  const { message, roomNumber, guestName } = req.body;
  const msgLower = (message || '').toLowerCase();

  let reply = '';
  let actionType = 'none';
  let actionPayload = null;

  if (msgLower.includes('towel') || msgLower.includes('pillow') || msgLower.includes('clean')) {
    actionType = 'housekeeping_dispatch';
    actionPayload = { roomNumber, priority: 'urgent', item: message };
    reply = `Housekeeping dispatched to Room #${roomNumber}. Maria Santos will deliver within 10 minutes.`;
  } else if (msgLower.includes('order') || msgLower.includes('pizza') || msgLower.includes('steak')) {
    actionType = 'pos_kds_order';
    actionPayload = { roomNumber, guestName, orderText: message };
    reply = `In-room dining order placed for Room #${roomNumber} and charged to folio. Kitchen prep started.`;
  } else {
    reply = `Thank you for contacting Grand Horizon Concierge. Standard checkout is 11:00 AM, and breakfast is served 6:30 AM - 10:30 AM on the Terrace.`;
  }

  res.json({
    reply,
    actionType,
    actionPayload,
    status: 'success'
  });
});

// Serve frontend build if exists
app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'), (err) => {
    if (err) {
      res.send('HospitalityOS API Server running on port ' + PORT);
    }
  });
});

app.listen(PORT, () => {
  console.log(`[HospitalityOS] Server listening on http://localhost:${PORT}`);
});

