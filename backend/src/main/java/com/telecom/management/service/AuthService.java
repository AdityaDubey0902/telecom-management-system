package com.telecom.management.service;

import com.telecom.management.dto.LoginRequest;
import com.telecom.management.dto.LoginResponse;
import com.telecom.management.dto.PasswordResetRequest;
import com.telecom.management.dto.RegisterRequest;
import com.telecom.management.model.*;
import com.telecom.management.repository.*;
import com.telecom.management.security.BCryptUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PlanRepository planRepository;

    @Autowired
    private UserPlanRepository userPlanRepository;

    @Autowired
    private BillingRepository billingRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private DataUsageRepository dataUsageRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private SettingsRepository settingsRepository;

    @Transactional
    public User register(RegisterRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new RuntimeException("Email already exists");
        }
        if (userRepository.findByPhoneNumber(request.getPhoneNumber()).isPresent()) {
            throw new RuntimeException("Phone number already exists");
        }

        // Create and save user
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(BCryptUtil.hashPassword(request.getPassword()));
        user.setEmail(request.getEmail());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        
        User savedUser = userRepository.save(user);

        // 1. Create Default Settings
        Settings settings = new Settings(savedUser, true, true, false, false);
        settingsRepository.save(settings);

        // 2. Assign default Prepaid plan (ID 1: Standard Prepaid Pack)
        Optional<Plan> defaultPlanOpt = planRepository.findById(1L);
        if (defaultPlanOpt.isPresent()) {
            Plan defaultPlan = defaultPlanOpt.get();
            Calendar cal = Calendar.getInstance();
            Date activatedAt = cal.getTime();
            cal.add(Calendar.DAY_OF_YEAR, defaultPlan.getValidityDays());
            Date expiresAt = cal.getTime();

            UserPlan userPlan = new UserPlan(savedUser, defaultPlan, expiresAt, "ACTIVE");
            userPlanRepository.save(userPlan);
        }

        // 3. Create Welcome Notifications
        Notification welcomeNotification = new Notification(
                savedUser, 
                "Welcome to Telecom!", 
                "Thank you for registering. Your account has been activated successfully with our Standard Prepaid Pack.", 
                false
        );
        notificationRepository.save(welcomeNotification);

        // 4. Create Mock Billing History
        // Month 1 (Paid)
        Calendar billCal = Calendar.getInstance();
        billCal.add(Calendar.MONTH, -1);
        Date m1End = billCal.getTime();
        billCal.add(Calendar.MONTH, -1);
        Date m1Start = billCal.getTime();
        billCal.add(Calendar.DAY_OF_YEAR, 15);
        Date m1Due = billCal.getTime();

        Billing paidBill = new Billing(savedUser, new BigDecimal("15.00"), m1Due, m1Start, m1End, "PAID");
        billingRepository.save(paidBill);

        // Create Payment and Transaction for paid bill
        Payment payment = new Payment(savedUser, paidBill, new BigDecimal("15.00"), "CREDIT_CARD", "SUCCESS");
        Payment savedPayment = paymentRepository.save(payment);

        Transaction transaction = new Transaction(savedUser, "BILL_PAYMENT", new BigDecimal("15.00"), "SUCCESS", savedPayment);
        transactionRepository.save(transaction);

        // Month 2 (Unpaid Current Bill)
        Date m2Start = m1End;
        Date m2End = new Date();
        Calendar dueCal = Calendar.getInstance();
        dueCal.add(Calendar.DAY_OF_YEAR, 10);
        Date m2Due = dueCal.getTime();

        Billing unpaidBill = new Billing(savedUser, new BigDecimal("15.00"), m2Due, m2Start, m2End, "UNPAID");
        billingRepository.save(unpaidBill);

        Notification billNotification = new Notification(
                savedUser,
                "New Bill Generated",
                "Your bill of $15.00 for the billing cycle starting " + m2Start.toString() + " has been generated. Due date: " + m2Due.toString(),
                false
        );
        notificationRepository.save(billNotification);

        // 5. Populate Data Usage History (last 7 days)
        Calendar usageCal = Calendar.getInstance();
        Random random = new Random();
        for (int i = 6; i >= 0; i--) {
            usageCal.setTime(new Date());
            usageCal.add(Calendar.DAY_OF_YEAR, -i);
            // Random usage between 100MB and 1200MB
            double dataUsed = 100 + (1100 * random.nextDouble());
            DataUsage usage = new DataUsage(savedUser, usageCal.getTime(), new BigDecimal(dataUsed).setScale(2, BigDecimal.ROUND_HALF_UP));
            dataUsageRepository.save(usage);
        }

        return savedUser;
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        if (!BCryptUtil.checkPassword(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        // Generate a simulated token (UUID string) for simplicity
        String token = "simulated-jwt-" + UUID.randomUUID().toString();
        
        return new LoginResponse(token, user);
    }

    @Transactional
    public void resetPassword(PasswordResetRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.getEmail().equalsIgnoreCase(request.getEmail())) {
            throw new RuntimeException("Username and email mismatch");
        }

        user.setPassword(BCryptUtil.hashPassword(request.getNewPassword()));
        userRepository.save(user);

        // Notification of password change
        Notification notification = new Notification(
                user,
                "Password Reset Successful",
                "Your account password was updated successfully. If you did not perform this action, please contact support immediately.",
                false
        );
        notificationRepository.save(notification);
    }
}
