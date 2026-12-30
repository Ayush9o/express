import nodemailer from "nodemailer";
import { env } from "../config/env";

const transport = nodemailer.createTransport({
  host: env.smtpHost,
  port: env.smtpPort,
  auth: { user: env.smtpUser, pass: env.smtpPass },
});

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail(message: EmailMessage): Promise<void> {
  await transport.sendMail({ from: env.mailFrom, ...message });
}

export async function verifyEmailConnection(): Promise<void> {
  await transport.verify();
}
