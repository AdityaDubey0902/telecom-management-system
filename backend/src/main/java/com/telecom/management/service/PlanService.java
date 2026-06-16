package com.telecom.management.service;

import com.telecom.management.model.Plan;
import com.telecom.management.model.User;
import com.telecom.management.model.UserPlan;
import com.telecom.management.model.Notification;
import com.telecom.management.repository.PlanRepository;
import com.telecom.management.repository.UserRepository;
import com.telecom.management.repository.UserPlanRepository;
import com.telecom.management.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Calendar;
import java.util.Date;
import java.util.List;
import java.util.Optional;

@Service
public class PlanService {

    @Autowired
    private PlanRepository planRepository;

    @Autowired
    private UserPlanRepository userPlanRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    public List<Plan> getAllPlans() {
        return planRepository.findAll();
    }

    public List<Plan> getPlansByType(String type) {
        return planRepository.findByType(type.toUpperCase());
    }

    public Optional<UserPlan> getActiveUserPlan(Long userId) {
        return userPlanRepository.findByUserIdAndStatus(userId, "ACTIVE");
    }

    @Transactional
    public UserPlan upgradeUserPlan(Long userId, Long planId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Plan newPlan = planRepository.findById(planId)
                .orElseThrow(() -> new RuntimeException("Plan not found"));

        // Deactivate any currently active plans
        Optional<UserPlan> currentActiveOpt = userPlanRepository.findByUserIdAndStatus(userId, "ACTIVE");
        if (currentActiveOpt.isPresent()) {
            UserPlan currentActive = currentActiveOpt.get();
            currentActive.setStatus("INACTIVE");
            userPlanRepository.save(currentActive);
        }

        // Calculate expiration date
        Calendar cal = Calendar.getInstance();
        Date activatedAt = cal.getTime();
        cal.add(Calendar.DAY_OF_YEAR, newPlan.getValidityDays());
        Date expiresAt = cal.getTime();

        // Create new user plan
        UserPlan userPlan = new UserPlan(user, newPlan, expiresAt, "ACTIVE");
        UserPlan savedUserPlan = userPlanRepository.save(userPlan);

        // Notify user
        Notification notification = new Notification(
                user,
                "Plan Changed Successfully",
                "Your plan has been upgraded/changed to '" + newPlan.getName() + "'. It will be valid until " + expiresAt.toString() + ".",
                false
        );
        notificationRepository.save(notification);

        return savedUserPlan;
    }
}
