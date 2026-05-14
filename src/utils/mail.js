import Mailgen from "mailgen";
import nodemailer from "nodemailer";
import env from "../config/env.js";

const mailGenerator = new Mailgen({
  theme: "default",
  product: {
    name: "Finance Dashboard",
    link: "http://localhost:8000",
  },
});

const transporter =
  env.smtpHost && env.smtpUsername && env.smtpPassword
    ? nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        auth: {
          user: env.smtpUsername,
          pass: env.smtpPassword,
        },
      })
    : null;

const sendEmail = async ({ email, subject, mailgenContent }) => {
  const emailHtml = mailGenerator.generate(mailgenContent);
  const emailText = mailGenerator.generatePlaintext(mailgenContent);

  if (!transporter) {
    console.log(`Email transport not configured. Skipping email to ${email}.`);
    console.log(subject);
    console.log(emailText);
    return;
  }

  await transporter.sendMail({
    from: env.mailFrom,
    to: email,
    subject,
    text: emailText,
    html: emailHtml,
  });
};

const emailVerificationMailgenContent = (name, verificationUrl) => ({
  body: {
    name,
    intro: "Welcome to Finance Dashboard. Please verify your email address.",
    action: {
      instructions: "Click the button below to verify your account:",
      button: {
        color: "#0f766e",
        text: "Verify Email",
        link: verificationUrl,
      },
    },
    outro: "If you did not create this account, you can ignore this email.",
  },
});

const forgotPasswordMailgenContent = (name, resetUrl) => ({
  body: {
    name,
    intro: "We received a request to reset your password.",
    action: {
      instructions: "Click the button below to set a new password:",
      button: {
        color: "#b45309",
        text: "Reset Password",
        link: resetUrl,
      },
    },
    outro: "If you did not request this, your account is still safe.",
  },
});

export {
  sendEmail,
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
};
