package com.telecom.management.service;

import com.telecom.management.model.Settings;
import com.telecom.management.repository.SettingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class SettingsService {

    @Autowired
    private SettingsRepository settingsRepository;

    public Settings getUserSettings(Long userId) {
        return settingsRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Settings not found for user"));
    }

    public Settings updateUserSettings(Long userId, Settings settingsDetails) {
        Settings settings = getUserSettings(userId);
        
        settings.setEmailNotifications(settingsDetails.getEmailNotifications());
        settings.setSmsNotifications(settingsDetails.getSmsNotifications());
        settings.setTwoFactorAuth(settingsDetails.getTwoFactorAuth());
        settings.setAutoRenewal(settingsDetails.getAutoRenewal());

        return settingsRepository.save(settings);
    }
}
