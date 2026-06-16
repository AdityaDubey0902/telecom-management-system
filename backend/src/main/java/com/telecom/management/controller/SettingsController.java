package com.telecom.management.controller;

import com.telecom.management.model.Settings;
import com.telecom.management.service.SettingsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/{userId}/settings")
public class SettingsController {

    @Autowired
    private SettingsService settingsService;

    @GetMapping
    public ResponseEntity<?> getUserSettings(@PathVariable Long userId) {
        try {
            Settings settings = settingsService.getUserSettings(userId);
            return ResponseEntity.ok(settings);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping
    public ResponseEntity<?> updateUserSettings(@PathVariable Long userId, @RequestBody Settings settingsDetails) {
        try {
            Settings updatedSettings = settingsService.updateUserSettings(userId, settingsDetails);
            return ResponseEntity.ok(updatedSettings);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
