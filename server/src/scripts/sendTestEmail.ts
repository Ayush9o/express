import { sendEmail, verifyEmailConnection } from "../service/email.service";

async function main() {
  await verifyEmailConnection();
  console.log("SMTP Login is working...");

  await sendEmail({
    to: "sanoj@gmail.com",
    subject: " This is test Email",
    html: "<h1>It works!</h1><p>Your first email from Node.</p>",
    text: "It works! Your first email from Node.",
  });

  console.log(" Email Sent")
}

main().catch((err) => {
  console.error("Email failed:", err);
  process.exit(1);
});
