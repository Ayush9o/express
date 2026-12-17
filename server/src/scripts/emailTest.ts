import { env } from "../config/env";
import { testEmailConnection, sendEmail } from "../services/email.service";

const main = async () => {
  await testEmailConnection();

  if (!env.smtpUser) {
    throw new Error("SMTP user is not configured");
  }

  await sendEmail(env.smtpUser, "Rahul");

  console.log("Email sent successfully!");
};

main();
