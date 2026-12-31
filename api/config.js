// Public browser configuration only. Never expose a Supabase service-role key.
module.exports = function handler(_req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = 200;
  res.end(JSON.stringify({
    supabaseUrl: process.env.SUPABASE_URL || 'https://zqumzjoajaeohdfmomjr.supabase.co',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_moMhEqyTVIfhBnUxxn3b9A_KZzB3_xT'
  }));
};
