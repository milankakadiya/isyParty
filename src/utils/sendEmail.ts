import * as nodemailer from "nodemailer";
import * as dotenv from "dotenv";

interface MailOptions {
  from: string;
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

export const sendEmail = async (options: MailOptions): Promise<any> => {
  try {
    dotenv.config({ path: ".env" });
    const user = process.env.EMAIL as string;
    const pass = process.env.EMAIL_PASSWORD as string;
    const transporter = nodemailer.createTransport({
      host: "smtp.hostinger.com",
      secure: true,
      tls: {
        ciphers: "SSLv3"
      },
      requireTLS: true,
      port: 465,
      debug: true,
      auth: { user, pass }
    })

    // Send the email
    const email = await transporter.sendMail(options);
    return email;
  } catch (error) {
    console.log("Error", error);

    throw new Error("Error while sending mail.");
  }
};
