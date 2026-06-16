package com.telecom.management.repository;

import com.telecom.management.model.UserPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPlanRepository extends JpaRepository<UserPlan, Long> {
    List<UserPlan> findByUserId(Long userId);
    Optional<UserPlan> findByUserIdAndStatus(Long userId, String status);
}
