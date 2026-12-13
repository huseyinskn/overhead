// Ziyaretçinin ülkesini döndürür (Vercel'in x-vercel-ip-country başlığından).
// Site dili seçmek için kullanılır; IP ya da başka bir bilgi saklanmaz.
module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'private, no-store');
  res.end(JSON.stringify({ country: req.headers['x-vercel-ip-country'] || null }));
};
