package com.telecom.management.model;

import javax.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "plans")
public class Plan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 20)
    private String type; // 'PREPAID' or 'POSTPAID'

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "validity_days", nullable = false)
    private Integer validityDays;

    @Column(name = "data_gb", nullable = false, precision = 10, scale = 2)
    private BigDecimal dataGb;

    @Column(nullable = false, length = 50)
    private String talktime;

    @Column(nullable = false)
    private Integer sms;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Constructors
    public Plan() {}

    public Plan(String name, String type, BigDecimal price, Integer validityDays, BigDecimal dataGb, String talktime, Integer sms, String description) {
        this.name = name;
        this.type = type;
        this.price = price;
        this.validityDays = validityDays;
        this.dataGb = dataGb;
        this.talktime = talktime;
        this.sms = sms;
        this.description = description;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public Integer getValidityDays() { return validityDays; }
    public void setValidityDays(Integer validityDays) { this.validityDays = validityDays; }

    public BigDecimal getDataGb() { return dataGb; }
    public void setDataGb(BigDecimal dataGb) { this.dataGb = dataGb; }

    public String getTalktime() { return talktime; }
    public void setTalktime(String talktime) { this.talktime = talktime; }

    public Integer getSms() { return sms; }
    public void setSms(Integer sms) { this.sms = sms; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
