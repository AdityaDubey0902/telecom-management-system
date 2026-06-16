package com.telecom.management.controller;

import com.telecom.management.dto.PaymentRequest;
import com.telecom.management.model.Payment;
import com.telecom.management.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/{userId}/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping
    public ResponseEntity<?> processPayment(@PathVariable Long userId, @RequestBody PaymentRequest request) {
        try {
            Payment payment = paymentService.processPayment(userId, request);
            return ResponseEntity.ok(payment);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
