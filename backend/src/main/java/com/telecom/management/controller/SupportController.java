package com.telecom.management.controller;

import com.telecom.management.model.SupportTicket;
import com.telecom.management.service.SupportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class SupportController {

    @Autowired
    private SupportService supportService;

    @GetMapping("/users/{userId}/tickets")
    public ResponseEntity<List<SupportTicket>> getUserTickets(@PathVariable Long userId) {
        return ResponseEntity.ok(supportService.getUserTickets(userId));
    }

    @PostMapping("/users/{userId}/tickets")
    public ResponseEntity<?> createTicket(@PathVariable Long userId, @RequestBody SupportTicket ticket) {
        try {
            SupportTicket createdTicket = supportService.createTicket(userId, ticket);
            return ResponseEntity.ok(createdTicket);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/support/chatbot")
    public ResponseEntity<Map<String, String>> askChatbot(@RequestBody Map<String, String> request) {
        String userMessage = request.get("message");
        String botResponse = supportService.getChatbotResponse(userMessage);
        
        Map<String, String> response = new HashMap<>();
        response.put("response", botResponse);
        
        return ResponseEntity.ok(response);
    }
}
