import nodemailer from "nodemailer";
import { env } from "../config/env";

const transporter = nodemailer.createTransport({
  host: env.smtpHost,
  port: env.smtpPort,

  auth: {
    user: env.smtpUser,
    pass: env.smtpPass,
  },
});

export const testEmailConnection = async () => {
  await transporter.verify();
};

export const sendEmail = async (to: string, name: string) => {
  await transporter.sendMail({
    from: `"TaskFlow" <${env.smtpUser}>`,
    to,
    subject: "Welcome to TaskFlow",
    html: `
      <div>
        <h2>Welcome to TaskFlow, ${name}!</h2>
        <p>Your account has been created.</p>
        
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (to: string, resetLink: string) => {
  await transporter.sendMail({
    from: `"TaskFlow" <${env.smtpUser}>`,
    to: to,
    subject: "Reset Your TaskFlow Password",

    html: `
      <div style="font-family: Arial; padding: 20px;">
        <h2>Password Reset Request</h2>

        <p>We received a request to reset your password.</p>

        <p>Click the button below to reset your password:</p>

        <a
          href="${resetLink}"
          style="
            display: inline-block;
            padding: 12px 20px;
            background-color: #2563eb;
            color: white;
            text-decoration: none;
            border-radius: 5px;
          "
        >
          Reset Password
        </a>

        <p>This link will expire in 10 minutes.</p>

        <p>If you did not request this, ignore this email.</p>
      </div>
    `,
  });
};
