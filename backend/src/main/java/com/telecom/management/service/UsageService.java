package com.telecom.management.service;

import com.telecom.management.model.DataUsage;
import com.telecom.management.repository.DataUsageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsageService {

    @Autowired
    private DataUsageRepository dataUsageRepository;

    public List<DataUsage> getUserDataUsage(Long userId) {
        return dataUsageRepository.findByUserIdOrderByUsageDateAsc(userId);
    }
}
