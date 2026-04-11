const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, html, text }) => {
  if (process.env.NODE_ENV === 'development' && !process.env.EMAIL_USER) {
    console.log(`📧 [DEV EMAIL] To: ${to} | Subject: ${subject}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  return transporter.sendMail({
    from: `"Khushi Enterprise 🧼" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html: html || `<p>${text}</p>`,
  });
};

module.exports = { sendEmail };