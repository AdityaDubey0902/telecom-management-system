package com.telecom.management.model;

import javax.persistence.*;
import java.math.BigDecimal;
import java.util.Date;

@Entity
@Table(name = "transactions")
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 50)
    private String type; // 'BILL_PAYMENT', 'PLAN_PURCHASE', 'TOP_UP'

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false, length = 20)
    private String status; // 'SUCCESS', 'FAILED'

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "transaction_date", insertable = false, updatable = false)
    private Date transactionDate;

    @ManyToOne
    @JoinColumn(name = "payment_id")
    private Payment payment;

    // Constructors
    public Transaction() {}

    public Transaction(User user, String type, BigDecimal amount, String status, Payment payment) {
        this.user = user;
        this.type = type;
        this.amount = amount;
        this.status = status;
        this.payment = payment;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Date getTransactionDate() { return transactionDate; }
    public void setTransactionDate(Date transactionDate) { this.transactionDate = transactionDate; }

    public Payment getPayment() { return payment; }
    public void setPayment(Payment payment) { this.payment = payment; }
}
