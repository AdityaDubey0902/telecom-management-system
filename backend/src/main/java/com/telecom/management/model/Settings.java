package com.telecom.management.model;

import javax.persistence.*;

@Entity
@Table(name = "settings")
public class Settings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "email_notifications")
    private Boolean emailNotifications = true;

    @Column(name = "sms_notifications")
    private Boolean smsNotifications = true;

    @Column(name = "two_factor_auth")
    private Boolean twoFactorAuth = false;

    @Column(name = "auto_renewal")
    private Boolean autoRenewal = false;

    // Constructors
    public Settings() {}

    public Settings(User user, Boolean emailNotifications, Boolean smsNotifications, Boolean twoFactorAuth, Boolean autoRenewal) {
        this.user = user;
        this.emailNotifications = emailNotifications;
        this.smsNotifications = smsNotifications;
        this.twoFactorAuth = twoFactorAuth;
        this.autoRenewal = autoRenewal;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Boolean getEmailNotifications() { return emailNotifications; }
    public void setEmailNotifications(Boolean emailNotifications) { this.emailNotifications = emailNotifications; }

    public Boolean getSmsNotifications() { return smsNotifications; }
    public void setSmsNotifications(Boolean smsNotifications) { this.smsNotifications = smsNotifications; }

    public Boolean getTwoFactorAuth() { return twoFactorAuth; }
    public void setTwoFactorAuth(Boolean twoFactorAuth) { this.twoFactorAuth = twoFactorAuth; }

    public Boolean getAutoRenewal() { return autoRenewal; }
    public void setAutoRenewal(Boolean autoRenewal) { this.autoRenewal = autoRenewal; }
}
