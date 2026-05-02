// utils/emailService.js
import nodemailer from 'nodemailer';

/**
 * Uses Gmail SMTP settings from the .env file.
 */
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendVerificationEmail(email, name, token) {
  try {
    const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${token}`;

    const info = await transporter.sendMail({
      from:    `"SocioMart" <${process.env.EMAIL_USER}>`,
      to:      email,
      subject: "Verify your SocioMart account",
      html: `
        <div style="font-family: sans-serif; padding: 30px; color: #333; max-width: 600px; margin: auto; border: 1px solid #f0f0f0; border-radius: 10px;">
          <h2 style="color: #14b8a6;">Welcome to SocioMart, ${name}!</h2>
          <p>Thank you for joining our community. To get started, please verify your email address by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verifyUrl}" style="display: inline-block; padding: 14px 28px; background: #14b8a6; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px -1px rgba(20, 184, 166, 0.2);">Verify My Account</a>
          </div>
          <p style="font-size: 12px; color: #666;">If the button doesn't work, copy and paste this link into your browser:<br/> 
          <a href="${verifyUrl}" style="color: #14b8a6;">${verifyUrl}</a></p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;"/>
          <p style="font-size: 12px; color: #999; text-align: center;">This is an automated email. Please do not reply.</p>
        </div>
      `,
    });

    console.log("✅ Real verification email sent to: %s", email);
    return true;
  } catch (err) {
    console.error("❌ Gmail Error:", err);
    return false;
  }
}