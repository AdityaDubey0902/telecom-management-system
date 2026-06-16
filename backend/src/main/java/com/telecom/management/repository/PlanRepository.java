package com.telecom.management.repository;

import com.telecom.management.model.Plan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PlanRepository extends JpaRepository<Plan, Long> {
    List<Plan> findByType(String type); // Prepaid or Postpaid
}
