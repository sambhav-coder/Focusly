// Public browser configuration only. Never expose a Supabase service-role key.
module.exports = function handler(_req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = 200;
  res.end(JSON.stringify({
    supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://nbpgtppheqnlrwltqrlu.supabase.co',
    supabaseAnonKey: process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_3Yr1Tnrx-Z1_NgWJTLnhtg_HjfwCxoI'
  }));
};
