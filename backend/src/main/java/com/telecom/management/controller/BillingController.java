package com.telecom.management.controller;

import com.telecom.management.model.Billing;
import com.telecom.management.service.BillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.util.List;

@RestController
@RequestMapping("/api")
public class BillingController {

    @Autowired
    private BillingService billingService;

    @GetMapping("/users/{userId}/bills")
    public ResponseEntity<List<Billing>> getUserBills(@PathVariable Long userId) {
        return ResponseEntity.ok(billingService.getUserBills(userId));
    }

    @GetMapping("/bills/{billId}")
    public ResponseEntity<?> getBillById(@PathVariable Long billId) {
        try {
            Billing bill = billingService.getBillById(billId);
            return ResponseEntity.ok(bill);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/bills/{billId}/statement")
    public ResponseEntity<InputStreamResource> downloadStatement(@PathVariable Long billId) {
        ByteArrayInputStream bis = billingService.getBillingStatementPdf(billId);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=statement-bill-" + billId + ".pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(bis));
    }
}
