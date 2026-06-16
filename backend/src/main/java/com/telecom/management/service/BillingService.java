package com.telecom.management.service;

import com.telecom.management.model.Billing;
import com.telecom.management.repository.BillingRepository;
import com.telecom.management.util.PdfGenerator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.util.List;

@Service
public class BillingService {

    @Autowired
    private BillingRepository billingRepository;

    public List<Billing> getUserBills(Long userId) {
        return billingRepository.findByUserId(userId);
    }

    public Billing getBillById(Long billId) {
        return billingRepository.findById(billId)
                .orElseThrow(() -> new RuntimeException("Bill not found"));
    }

    public ByteArrayInputStream getBillingStatementPdf(Long billId) {
        Billing bill = getBillById(billId);
        return PdfGenerator.generateBillingPdf(bill);
    }
}
