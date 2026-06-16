package com.telecom.management.model;

import javax.persistence.*;
import java.math.BigDecimal;
import java.util.Date;

@Entity
@Table(name = "billing")
public class Billing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "bill_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal billAmount;

    @Temporal(TemporalType.DATE)
    @Column(name = "due_date", nullable = false)
    private Date dueDate;

    @Temporal(TemporalType.DATE)
    @Column(name = "billing_period_start", nullable = false)
    private Date billingPeriodStart;

    @Temporal(TemporalType.DATE)
    @Column(name = "billing_period_end", nullable = false)
    private Date billingPeriodEnd;

    @Column(length = 20)
    private String status = "UNPAID"; // 'PAID', 'UNPAID', 'OVERDUE'

    // Constructors
    public Billing() {}

    public Billing(User user, BigDecimal billAmount, Date dueDate, Date billingPeriodStart, Date billingPeriodEnd, String status) {
        this.user = user;
        this.billAmount = billAmount;
        this.dueDate = dueDate;
        this.billingPeriodStart = billingPeriodStart;
        this.billingPeriodEnd = billingPeriodEnd;
        this.status = status;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public BigDecimal getBillAmount() { return billAmount; }
    public void setBillAmount(BigDecimal billAmount) { this.billAmount = billAmount; }

    public Date getDueDate() { return dueDate; }
    public void setDueDate(Date dueDate) { this.dueDate = dueDate; }

    public Date getBillingPeriodStart() { return billingPeriodStart; }
    public void setBillingPeriodStart(Date billingPeriodStart) { this.billingPeriodStart = billingPeriodStart; }

    public Date getBillingPeriodEnd() { return billingPeriodEnd; }
    public void setBillingPeriodEnd(Date billingPeriodEnd) { this.billingPeriodEnd = billingPeriodEnd; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
