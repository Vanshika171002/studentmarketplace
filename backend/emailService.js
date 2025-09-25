import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail', // You can use other services like 'Outlook', 'SendGrid', etc.
  auth: {
    user: 'vanshika17singhal@gmail.com', // Your email address
    pass: 'znjw rctt bsuk ntaj' // Your email password or an App Password for security
  }
});

const sendOTP = async (to, otp) => {
  const mailOptions = {
    from: 'vanshika218btcse22@igdtuw.ac.in',
    to,
    subject: 'Your OTP for Registration',
    html: `
      <p>Hello,</p>
      <p>Your One-Time Password (OTP) for registration is:</p>
      <h3>${otp}</h3>
      <p>This OTP is valid for 10 minutes.</p>
    `
  };
  try {
    await transporter.sendMail(mailOptions);
    console.log(`OTP email sent to ${to}`);
  } catch (error) {
    console.error(`Error sending email to ${to}:`, error);
  }
};

export { sendOTP };