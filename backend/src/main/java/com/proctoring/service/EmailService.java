package com.proctoring.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

  private static final Logger log = LoggerFactory.getLogger(EmailService.class);

  private final JavaMailSender mailSender;

  @Value("${spring.mail.username}")
  private String fromEmail;

  public EmailService(JavaMailSender mailSender) {
    this.mailSender = mailSender;
  }

  @Async
  public void sendTestInvitation(String toEmail, String candidateName,
      String assessmentTitle, String testToken,
      String frontendUrl) {
    try {
      log.info("Preparing to send invitation to {} from {}", toEmail, fromEmail);
      MimeMessage message = mailSender.createMimeMessage();
      MimeMessageHelper helper = new MimeMessageHelper(message, true);

      helper.setFrom(fromEmail, "AI Proctoring Platform");
      helper.setTo(toEmail);
      helper.setSubject("You're Invited: " + assessmentTitle + " - Assessment");

      String testLink = frontendUrl + "/exam/" + testToken;
      log.debug("Built test link: {}", testLink);
      String htmlContent = buildInvitationEmail(candidateName, assessmentTitle, testLink);

      helper.setText(htmlContent, true);
      log.info("Attempting to send message...");
      mailSender.send(message);
      log.info("Invitation successfully sent to {}", toEmail);
    } catch (Exception e) {
      log.error("CRITICAL: Failed to send email to {}. Exception: {}, Message: {}", toEmail, e.getClass().getName(),
          e.getMessage());
      e.printStackTrace();
    }
  }

  @Async
  public void sendResultNotification(String toEmail, String candidateName,
      int totalScore, String verdict) {
    try {
      MimeMessage message = mailSender.createMimeMessage();
      MimeMessageHelper helper = new MimeMessageHelper(message, true);

      helper.setFrom(fromEmail);
      helper.setTo(toEmail);
      helper.setSubject("Assessment Result - " + verdict);

      String htmlContent = buildResultEmail(candidateName, totalScore, verdict);
      helper.setText(htmlContent, true);
      mailSender.send(message);
    } catch (MessagingException e) {
      log.error("Failed to send result email to {}: {}", toEmail, e.getMessage());
    }
  }

  private String buildInvitationEmail(String name, String title, String link) {
    return """
        <html>
        <body style="font-family: Arial, sans-serif; background: #f4f6f9; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Assessment Invitation</h1>
            </div>
            <div style="padding: 30px;">
              <h2 style="color: #333;">Hello, %s!</h2>
              <p style="color: #666; font-size: 16px;">You have been invited to take the following assessment:</p>
              <div style="background: #f0f4ff; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px;">
                <h3 style="color: #667eea; margin: 0;">%s</h3>
              </div>
              <p style="color: #666;">Click the button below to start your assessment. Make sure you are in a quiet environment with a stable internet connection.</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="%s" style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: bold;">Start Assessment</a>
              </div>
              <p style="color: #999; font-size: 14px;">If the button doesn't work, copy this link: <a href="%s">%s</a></p>
              <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
              <p style="color: #999; font-size: 12px;">This link is unique to you. Do not share it with anyone.</p>
            </div>
          </div>
        </body>
        </html>
        """
        .formatted(name, title, link, link, link);
  }

  private String buildResultEmail(String name, int score, String verdict) {
    String color = "SELECTED".equals(verdict) ? "#22c55e" : "#ef4444";
    return """
        <html>
        <body style="font-family: Arial, sans-serif; background: #f4f6f9; padding: 20px;">
          <div style="max-width: 600px; margin: auto; background: white; border-radius: 12px; overflow: hidden;">
            <div style="background: linear-gradient(135deg, #667eea, #764ba2); padding: 30px; text-align: center;">
              <h1 style="color: white; margin: 0;">Assessment Result</h1>
            </div>
            <div style="padding: 30px; text-align: center;">
              <h2>Hello, %s!</h2>
              <p>Your assessment has been evaluated.</p>
              <div style="margin-top: 30px; margin-bottom: 30px;">
                <div style="display: inline-block; background: %s; color: white; padding: 10px 24px; border-radius: 50px; font-size: 18px; font-weight: bold;">%s</div>
              </div>
              <p style="color: #666; margin-top: 20px;">Thank you for participating. Our team will contact you for next steps.</p>
            </div>
          </div>
        </body>
        </html>
        """
        .formatted(name, color, verdict);
  }
}
