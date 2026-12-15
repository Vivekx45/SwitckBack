// Explicit opt-in. No student data is included. SMTP verification sends no mail.
async function verify() {
  if (process.argv[2] !== '--live') throw Error();
  const { transport } = require('../services/mail');
  await transport().verify();
  console.log('SMTP connection and authentication verified');
  const result = await require('../config/gemini').callGeminiJSON('Return only JSON {"ok":true}', {}, ['ok']);
  if (result.isFallback || result.ok !== true) throw Error();
  console.log('Gemini response verified');
}
verify().catch(() => {
  console.error('Live checks require --live and working SMTP and Gemini configuration');
  process.exitCode = 1;
});
