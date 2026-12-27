package com.secondbay.auth;

import jakarta.mail.Authenticator;
import jakarta.mail.Message;
import jakarta.mail.MessagingException;
import jakarta.mail.PasswordAuthentication;
import jakarta.mail.Session;
import jakarta.mail.Transport;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Properties;

public final class Mailer {
    private Mailer() {}

    public static void sendRegistrationConfirmation(String toEmail, String displayName,
                                                     String loginUrl)
            throws MessagingException {
        String username = requiredSetting("SMTP_USER");
        String password = requiredSetting("SMTP_PASSWORD");
        String host = settingOrDefault("SMTP_HOST", "smtp.gmail.com");
        String port = settingOrDefault("SMTP_PORT", "587");
        String from = settingOrDefault("SMTP_FROM", username);

        Properties properties = new Properties();
        properties.setProperty("mail.smtp.host", host);
        properties.setProperty("mail.smtp.port", port);
        properties.setProperty("mail.smtp.auth", "true");
        properties.setProperty("mail.smtp.starttls.enable", "true");
        properties.setProperty("mail.smtp.starttls.required", "true");
        properties.setProperty("mail.smtp.ssl.checkserveridentity", "true");
        properties.setProperty("mail.smtp.connectiontimeout", "10000");
        properties.setProperty("mail.smtp.timeout", "10000");
        properties.setProperty("mail.smtp.writetimeout", "10000");

        Session session = Session.getInstance(properties, new Authenticator() {
            @Override
            protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(username, password);
            }
        });

        MimeMessage message = new MimeMessage(session);
        message.setFrom(new InternetAddress(from));
        message.setRecipient(Message.RecipientType.TO, new InternetAddress(toEmail));
        message.setSubject("SecondBay 登録完了のお知らせ", StandardCharsets.UTF_8.name());
        message.setSentDate(new Date());
        message.setText(
            displayName + " 様\n\n"
                + "SecondBayへのご登録ありがとうございます。\n"
                + "アカウントの登録が完了しました。\n\n"
                + "ログインはこちら:\n"
                + loginUrl + "\n\n"
                + "このメールに心当たりがない場合は、このまま破棄してください。",
            StandardCharsets.UTF_8.name());
        Transport.send(message);
    }

    private static String requiredSetting(String name) throws MessagingException {
        String value = System.getenv(name);
        if (value == null || value.isBlank()) {
            throw new MessagingException(name + " is not configured");
        }
        return value;
    }

    private static String settingOrDefault(String name, String defaultValue) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? defaultValue : value;
    }
}
