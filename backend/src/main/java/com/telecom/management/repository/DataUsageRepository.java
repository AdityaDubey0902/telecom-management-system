package com.telecom.management.repository;

import com.telecom.management.model.DataUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DataUsageRepository extends JpaRepository<DataUsage, Long> {
    List<DataUsage> findByUserIdOrderByUsageDateAsc(Long userId);
}
