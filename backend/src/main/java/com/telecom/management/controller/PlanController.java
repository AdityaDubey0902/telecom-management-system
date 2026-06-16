package com.telecom.management.controller;

import com.telecom.management.model.Plan;
import com.telecom.management.model.UserPlan;
import com.telecom.management.service.PlanService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class PlanController {

    @Autowired
    private PlanService planService;

    @GetMapping("/plans")
    public ResponseEntity<List<Plan>> getAllPlans() {
        return ResponseEntity.ok(planService.getAllPlans());
    }

    @GetMapping("/plans/type/{type}")
    public ResponseEntity<List<Plan>> getPlansByType(@PathVariable String type) {
        return ResponseEntity.ok(planService.getPlansByType(type));
    }

    @GetMapping("/users/{userId}/active-plan")
    public ResponseEntity<?> getActivePlan(@PathVariable Long userId) {
        Optional<UserPlan> activePlan = planService.getActiveUserPlan(userId);
        if (activePlan.isPresent()) {
            return ResponseEntity.ok(activePlan.get());
        }
        return ResponseEntity.ok().body("No active plan");
    }

    @PostMapping("/users/{userId}/upgrade-plan/{planId}")
    public ResponseEntity<?> upgradePlan(@PathVariable Long userId, @PathVariable Long planId) {
        try {
            UserPlan updatedPlan = planService.upgradeUserPlan(userId, planId);
            return ResponseEntity.ok(updatedPlan);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
