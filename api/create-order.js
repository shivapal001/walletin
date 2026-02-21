const Razorpay = require('razorpay');

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) {
    return res.status(500).json({ error: 'Razorpay keys not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel Environment Variables.' });
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const body = typeof req.body === 'object' ? req.body : {};
  const amount = Number(body.amount);
  const currency = body.currency || 'INR';

  if (!amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  try {
    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt: 'rcpt_' + Date.now(),
      payment_capture: 1
    });
    if (!order || !order.id) {
      return res.status(500).json({ error: 'Invalid order response from Razorpay' });
    }
    return res.status(200).json({ orderId: order.id });
  } catch (err) {
    let msg = 'Failed to create order';
    if (err && typeof err.message === 'string') msg = err.message;
    if (err && err.error && typeof err.error === 'object' && err.error.description) msg = err.error.description;
    if (err && err.response && err.response.data && err.response.data.error && err.response.data.error.description) msg = err.response.data.error.description;
    return res.status(500).json({ error: String(msg) });
  }
};
