package com.telecom.management.service;

import com.telecom.management.model.User;
import com.telecom.management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class ProfileService {

    @Autowired
    private UserRepository userRepository;

    public User getProfile(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public User updateProfile(Long userId, User profileDetails) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setFirstName(profileDetails.getFirstName());
        user.setLastName(profileDetails.getLastName());
        
        // Email and phone updates (only if unique)
        if (!user.getEmail().equalsIgnoreCase(profileDetails.getEmail())) {
            if (userRepository.findByEmail(profileDetails.getEmail()).isPresent()) {
                throw new RuntimeException("Email already in use by another user");
            }
            user.setEmail(profileDetails.getEmail());
        }

        if (!user.getPhoneNumber().equals(profileDetails.getPhoneNumber())) {
            if (userRepository.findByPhoneNumber(profileDetails.getPhoneNumber()).isPresent()) {
                throw new RuntimeException("Phone number already in use by another user");
            }
            user.setPhoneNumber(profileDetails.getPhoneNumber());
        }

        return userRepository.save(user);
    }
}
