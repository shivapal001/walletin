const crypto = require('crypto');

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

module.exports = async (req, res) => {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'object' ? req.body : {};
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ valid: false, error: 'Missing fields' });
  }

  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keySecret) {
    return res.status(500).json({ valid: false, error: 'Server missing RAZORPAY_KEY_SECRET' });
  }

  const hmac = crypto.createHmac('sha256', keySecret);
  hmac.update(razorpay_order_id + '|' + razorpay_payment_id);
  const expectedSignature = hmac.digest('hex');
  const valid = expectedSignature === razorpay_signature;

  if (!valid) return res.status(400).json({ valid: false });
  return res.status(200).json({ valid: true });
};
