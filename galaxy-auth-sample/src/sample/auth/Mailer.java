package sample.auth;

import jakarta.mail.Authenticator;
import jakarta.mail.Message;
import jakarta.mail.MessagingException;
import jakarta.mail.PasswordAuthentication;
import jakarta.mail.Session;
import jakarta.mail.Transport;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;

import java.util.Date;
import java.util.Properties;

/**
 * Gmail SMTP でメールを送る（Galaxy_bbs の EmailUtil から抜粋）。
 * 環境変数 SMTP_USER / SMTP_PASSWORD（Gmail のアプリパスワード）が必要。
 * 依存: jakarta.mail（Jakarta Mail 2.x）
 */
public final class Mailer {

    private Mailer() {}

    public static void send(String toEmail, String subject, String body) throws MessagingException {
        String user = System.getenv("SMTP_USER");
        String pass = System.getenv("SMTP_PASSWORD");
        if (user == null || user.isEmpty() || pass == null || pass.isEmpty()) {
            throw new MessagingException("SMTP_USER / SMTP_PASSWORD are not set");
        }

        Properties props = new Properties();
        props.put("mail.smtp.host", "smtp.gmail.com");
        props.put("mail.smtp.port", "587");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.ssl.trust", "smtp.gmail.com");

        Session session = Session.getInstance(props, new Authenticator() {
            @Override
            protected PasswordAuthentication getPasswordAuthentication() {
                return new PasswordAuthentication(user, pass);
            }
        });

        MimeMessage msg = new MimeMessage(session);
        msg.setFrom(new InternetAddress(user));
        msg.setRecipients(Message.RecipientType.TO, InternetAddress.parse(toEmail));
        msg.setSubject(subject, "UTF-8");
        msg.setSentDate(new Date());
        msg.setText(body, "UTF-8");
        Transport.send(msg);
    }
}
