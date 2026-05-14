import dotenv from "dotenv";

dotenv.config({
  path: "./.env",
});

const env = {
  port: Number(process.env.PORT || 8000),
  mongoUri: process.env.MONGO_URI,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || "1d",
  refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
  refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || "10d",
  smtpHost: process.env.MAILTRAP_SMTP_HOST,
  smtpPort: Number(process.env.MAILTRAP_SMTP_PORT || 2525),
  smtpUsername: process.env.MAILTRAP_SMTP_USERNAME,
  smtpPassword: process.env.MAILTRAP_SMTP_PASSWORD,
  mailFrom: process.env.MAIL_FROM || "Finance Dashboard <no-reply@localhost>",
  emailVerificationBaseUrl: process.env.EMAIL_VERIFICATION_BASE_URL,
  forgotPasswordBaseUrl: process.env.FORGOT_PASSWORD_BASE_URL,
};

export default env;
