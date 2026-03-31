package com.emergency.backend.repository;

import com.emergency.backend.entity.EmergencyRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EmergencyRequestRepository extends JpaRepository<EmergencyRequest, Long> {
    List<EmergencyRequest> findByUserIdOrderByTimestampDesc(Long userId);
    List<EmergencyRequest> findAllByOrderByTimestampDesc();
}
