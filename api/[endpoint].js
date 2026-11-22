const handleProxy = require('./_proxy');

module.exports = async (req, res) => {
  const endpoint = req.query.endpoint || (req.url && req.url.split('?')[0].replace(/^\/api\//, ''));
  if (!endpoint) {
    return res.status(400).json({ error: 'Endpoint missing' });
  }
  return handleProxy(endpoint, req, res);
};
