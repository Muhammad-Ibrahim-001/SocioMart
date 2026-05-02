// utils/emailService.js
import nodemailer from 'nodemailer';
 
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,   // Gmail App Password
  },
});
 
export async function sendVerificationEmail(toEmail, fullName, token) {
  const verifyUrl = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/verify?token=${token}`;
 
  await transporter.sendMail({
    from:    `"SocioMart" <${process.env.EMAIL_USER}>`,
    to:      toEmail,
    subject: 'Verify your SocioMart account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: auto; padding: 32px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 24px;">
          <div style="display: inline-block; background: #14b8a6; padding: 12px 20px; border-radius: 8px;">
            <span style="color: white; font-size: 22px; font-weight: bold;">SocioMart</span>
          </div>
        </div>
 
        <h2 style="color: #111827;">Hi ${fullName}, welcome! 👋</h2>
        <p style="color: #6b7280;">Thanks for signing up. Please verify your email address to activate your account.</p>
 
        <div style="text-align: center; margin: 32px 0;">
          <a href="${verifyUrl}"
             style="background: #14b8a6; color: white; padding: 14px 32px; border-radius: 8px;
                    text-decoration: none; font-size: 16px; font-weight: bold;">
            Verify My Email
          </a>
        </div>
 
        <p style="color: #9ca3af; font-size: 13px;">This link expires in <strong>24 hours</strong>.</p>
        <p style="color: #9ca3af; font-size: 13px;">If you didn't create an account, you can safely ignore this email.</p>
 
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
        <p style="color: #d1d5db; font-size: 12px; text-align: center;">SocioMart · Your Society Marketplace</p>
      </div>
    `,
  });
}