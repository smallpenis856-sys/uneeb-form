const script = 'https://script.google.com/macros/s/AKfycbyCg1t4TZpB8HstR65-39VOniIbns1t3AUdk6P2-dWW7ZlUU2nGmijLXhCW0FUfeCSbWg/exec';
module.exports = async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const body = req.body;
  if (String(body?.data?.plan) === "3500") body.data.promo = "";
  if (!['draft','submit','supportsScreenshot'].includes(body?.action) || !body.data?.draftKey) return res.status(400).json({ok:false});
  try {
    const response = await fetch(script, {method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body),signal:AbortSignal.timeout(55000)});
    if ([401,403].includes(response.status) || new URL(response.url).hostname === 'accounts.google.com') return res.status(502).json({error:'Google access blocked. Admin: check Web App permissions (Anyone).'});
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return res.status(502).json({error:'Google Web App response invalid. Admin: check deployment URL and permissions.'});
    const result = await response.json();
    return result.ok === true ? res.json({ok:true}) : res.status(422).json({error:'Google Script rejected the save. Check Apps Script Executions and Sheet permissions.'});
  } catch {
    return res.status(502).json({error:'No confirmation received from Google. Please check before retrying.'});
  }
};
