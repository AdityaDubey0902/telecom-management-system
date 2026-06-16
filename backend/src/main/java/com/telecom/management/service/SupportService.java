package com.telecom.management.service;

import com.telecom.management.model.SupportTicket;
import com.telecom.management.model.User;
import com.telecom.management.repository.SupportTicketRepository;
import com.telecom.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupportService {

    @Autowired
    private SupportTicketRepository ticketRepository;

    @Autowired
    private UserRepository userRepository;

    public SupportTicket createTicket(Long userId, SupportTicket ticketRequest) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        SupportTicket ticket = new SupportTicket();
        ticket.setUser(user);
        ticket.setSubject(ticketRequest.getSubject());
        ticket.setDescription(ticketRequest.getDescription());
        ticket.setCategory(ticketRequest.getCategory());
        ticket.setStatus("OPEN");

        return ticketRepository.save(ticket);
    }

    public List<SupportTicket> getUserTickets(Long userId) {
        return ticketRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public String getChatbotResponse(String userMsg) {
        if (userMsg == null || userMsg.trim().isEmpty()) {
            return "Hello! How can I help you today? You can ask me about bills, payments, plans, or data usage.";
        }

        String msg = userMsg.toLowerCase().trim();

        if (msg.contains("hello") || msg.contains("hi") || msg.contains("hey")) {
            return "Hello! I am your Telecom Support Chatbot. Ask me about your bills, plan upgrades, data usage tracking, or payment simulation!";
        } else if (msg.contains("bill") || msg.contains("invoice") || msg.contains("billing") || msg.contains("statement")) {
            return "You can view your bills and download PDF statements on the Billing page. Unpaid bills can be settled directly by clicking the 'Pay Now' button.";
        } else if (msg.contains("pay") || msg.contains("payment") || msg.contains("credit") || msg.contains("debit") || msg.contains("upi")) {
            return "We support simulated payments via Credit/Debit Cards and UPI QR Code. All payment simulations are instant and update your account details immediately.";
        } else if (msg.contains("plan") || msg.contains("upgrade") || msg.contains("prepaid") || msg.contains("postpaid")) {
            return "Visit the Plans page to see all prepaid and postpaid packages. Upgrades are processed instantly. If you are prepaid, validity adds on; if postpaid, the billing cycle shifts.";
        } else if (msg.contains("data") || msg.contains("usage") || msg.contains("internet") || msg.contains("gb")) {
            return "The Data Usage page shows your daily consumption trends in a clean visual bar and chart. You can track exactly how much high-speed data you have remaining.";
        } else if (msg.contains("password") || msg.contains("reset") || msg.contains("forgot")) {
            return "If you need to change your password, you can do so in the Settings page while logged in, or click 'Forgot Password' on the Login page.";
        } else if (msg.contains("ticket") || msg.contains("support") || msg.contains("complain") || msg.contains("agent")) {
            return "If you have a complex problem, you can fill out the 'Raise a Ticket' form on this page. Our support team typically responds within 24 hours.";
        } else if (msg.contains("thank") || msg.contains("thanks") || msg.contains("bye")) {
            return "You're welcome! Feel free to ask if you need anything else. Have a great day!";
        }

        return "I'm sorry, I don't have an exact answer for that. Try asking me about 'billing', 'payments', 'plans', 'data usage', or how to 'raise a ticket'.";
    }
}
