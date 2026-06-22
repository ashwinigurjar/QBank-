package com.qbank.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromAddress;

    @Async("virtualThreadExecutor")
    public void sendOtp(String toEmail, String otp, String type) {
        String subject = type.equals("email") ? "QBank Email Verification" : "QBank Phone Verification";
        String body = "Your verification code is: " + otp + "\nThis code expires in 10 minutes.";
        sendEmail(toEmail, subject, body);
    }

    @Async("virtualThreadExecutor")
    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        String subject = "QBank Password Reset";
        String body = "You requested a password reset. Use this token to reset your password: " + resetToken
            + "\n\nThis token expires in 30 minutes. If you did not request this, please ignore this email.";
        sendEmail(toEmail, subject, body);
    }

    @Async("virtualThreadExecutor")
    public void sendInviteEmail(String toEmail, String inviteToken, String accountName, String role) {
        String subject = "You have been invited to join " + accountName + " on QBank";
        String body = "You have been invited as " + role + " to " + accountName + " on QBank.\n"
            + "Use this token to accept the invitation: " + inviteToken
            + "\n\nThis invitation expires in 48 hours.";
        sendEmail(toEmail, subject, body);
    }

    @Async("virtualThreadExecutor")
    public void sendAdminMfaEmail(String toEmail, String otp) {
        String subject = "QBank Admin — Two-Factor Authentication Code";
        String body = "Your admin portal login verification code is:\n\n  " + otp
            + "\n\nThis code expires in 10 minutes. Do not share it with anyone.";
        sendEmail(toEmail, subject, body);
    }

    private void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromAddress);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            log.debug("Sent email to {} subject: {}", to, subject);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
    }
}
