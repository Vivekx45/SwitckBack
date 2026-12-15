const nodemailer = require('nodemailer');

function smtpConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_APP_PASSWORD);
}
function mailConfigured() {
  return (
    smtpConfigured() || Boolean(process.env.MAIL_ENDPOINT && process.env.MAIL_TOKEN && process.env.MAIL_FROM)
  );
}
function transport() {
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_APP_PASSWORD.replace(/\s/g, '') },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
}
async function sendCode(email, purpose, code) {
  const action = {
    register: 'create your Switchback account',
    convert: 'convert your demo account',
    reset: 'reset your password',
    change: 'change your account email',
  }[purpose];
  const message = {
    to: [email],
    subject: 'Switchback verification',
    text:
      'Use this code to ' +
      action +
      '. It expires in 5 minutes. If you did not request this, ignore the message.\n\nCode: ' +
      code,
  };
  if (smtpConfigured()) {
    const result = await transport().sendMail({ ...message, from: process.env.SMTP_USER });
    if (!result.accepted.length) throw new Error('SMTP rejected message');
    return;
  }
  const response = await fetch(process.env.MAIL_ENDPOINT, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.MAIL_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...message, from: process.env.MAIL_FROM }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error('Mail provider unavailable');
}
module.exports = { sendCode, mailConfigured, transport };
