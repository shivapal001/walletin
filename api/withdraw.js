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
  const { amount, method, upiId, bankAccount, ifsc, userId } = body;
  const amt = Number(amount);

  if (!amt || amt < 100) {
    return res.status(400).json({ error: 'Minimum withdrawal is ₹100' });
  }

  return res.status(200).json({ status: 'ok', message: 'Withdrawal request received on server.' });
};
