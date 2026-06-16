package com.telecom.management.model;

import javax.persistence.*;
import java.math.BigDecimal;
import java.util.Date;

@Entity
@Table(name = "data_usage")
public class DataUsage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Temporal(TemporalType.DATE)
    @Column(name = "usage_date", nullable = false)
    private Date usageDate;

    @Column(name = "data_used_mb", nullable = false, precision = 10, scale = 2)
    private BigDecimal dataUsedMb;

    // Constructors
    public DataUsage() {}

    public DataUsage(User user, Date usageDate, BigDecimal dataUsedMb) {
        this.user = user;
        this.usageDate = usageDate;
        this.dataUsedMb = dataUsedMb;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public Date getUsageDate() { return usageDate; }
    public void setUsageDate(Date usageDate) { this.usageDate = usageDate; }

    public BigDecimal getDataUsedMb() { return dataUsedMb; }
    public void setDataUsedMb(BigDecimal dataUsedMb) { this.dataUsedMb = dataUsedMb; }
}
