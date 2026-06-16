package com.telecom.management.controller;

import com.telecom.management.model.DataUsage;
import com.telecom.management.service.UsageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/usage")
public class UsageController {

    @Autowired
    private UsageService usageService;

    @GetMapping
    public ResponseEntity<List<DataUsage>> getUserDataUsage(@PathVariable Long userId) {
        return ResponseEntity.ok(usageService.getUserDataUsage(userId));
    }
}
