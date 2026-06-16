package com.telecom.management.service;

import com.telecom.management.dto.PaymentRequest;
import com.telecom.management.model.*;
import com.telecom.management.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Calendar;
import java.util.Date;
import java.util.Optional;

@Service
public class PaymentService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BillingRepository billingRepository;

    @Autowired
    private PlanRepository planRepository;

    @Autowired
    private UserPlanRepository userPlanRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Transactional
    public Payment processPayment(Long userId, PaymentRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Billing bill = null;
        String transactionType = "TOP_UP";

        // 1. Process payment for a specific Bill
        if (request.getBillId() != null) {
            bill = billingRepository.findById(request.getBillId())
                    .orElseThrow(() -> new RuntimeException("Bill not found"));
            bill.setStatus("PAID");
            billingRepository.save(bill);
            transactionType = "BILL_PAYMENT";
        }

        // 2. Process payment for a direct Plan Purchase/Upgrade
        if (request.getPlanId() != null) {
            Plan plan = planRepository.findById(request.getPlanId())
                    .orElseThrow(() -> new RuntimeException("Plan not found"));
            
            // Deactivate existing plan
            Optional<UserPlan> activePlanOpt = userPlanRepository.findByUserIdAndStatus(userId, "ACTIVE");
            if (activePlanOpt.isPresent()) {
                UserPlan activePlan = activePlanOpt.get();
                activePlan.setStatus("INACTIVE");
                userPlanRepository.save(activePlan);
            }

            // Create new active plan
            Calendar cal = Calendar.getInstance();
            cal.add(Calendar.DAY_OF_YEAR, plan.getValidityDays());
            UserPlan newUserPlan = new UserPlan(user, plan, cal.getTime(), "ACTIVE");
            userPlanRepository.save(newUserPlan);
            
            transactionType = "PLAN_PURCHASE";
        }

        // 3. Create and Save the Payment
        Payment payment = new Payment(user, bill, request.getAmount(), request.getPaymentMethod(), "SUCCESS");
        Payment savedPayment = paymentRepository.save(payment);

        // 4. Create and Save the Transaction Log
        Transaction transaction = new Transaction(user, transactionType, request.getAmount(), "SUCCESS", savedPayment);
        transactionRepository.save(transaction);

        // 5. Send Notification
        String msg = "Payment of $" + request.getAmount().toString() + " using " + request.getPaymentMethod() + " was successful.";
        if (bill != null) {
            msg += " Your bill reference BILL-" + bill.getId() + " is now PAID.";
        }
        Notification notification = new Notification(user, "Payment Successful", msg, false);
        notificationRepository.save(notification);

        return savedPayment;
    }
}
