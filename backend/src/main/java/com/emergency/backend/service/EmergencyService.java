package com.emergency.backend.service;

import com.emergency.backend.dto.EmergencyRequestDto;
import com.emergency.backend.entity.EmergencyRequest;
import com.emergency.backend.entity.RequestStatus;
import com.emergency.backend.entity.RequestType;
import com.emergency.backend.entity.User;
import com.emergency.backend.repository.EmergencyRequestRepository;
import com.emergency.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmergencyService {

    @Autowired
    private EmergencyRequestRepository emergencyRepository;

    @Autowired
    private UserRepository userRepository;

    public EmergencyRequestDto createRequest(Long userId, String typeStr, String location) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        RequestType type;
        try {
            type = RequestType.valueOf(typeStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid emergency type");
        }

        EmergencyRequest request = new EmergencyRequest();
        request.setUser(user);
        request.setType(type);
        request.setLocation(location);
        request.setStatus(RequestStatus.PENDING);

        request = emergencyRepository.save(request);

        return mapToDto(request);
    }

    public List<EmergencyRequestDto> getUserRequests(Long userId) {
        return emergencyRepository.findByUserIdOrderByTimestampDesc(userId)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<EmergencyRequestDto> getAllRequests() {
        return emergencyRepository.findAllByOrderByTimestampDesc()
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public EmergencyRequestDto updateRequestStatus(Long id, String statusStr) {
        EmergencyRequest request = emergencyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        RequestStatus status;
        try {
            status = RequestStatus.valueOf(statusStr.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid status");
        }

        request.setStatus(status);
        request = emergencyRepository.save(request);

        return mapToDto(request);
    }

    private EmergencyRequestDto mapToDto(EmergencyRequest req) {
        return new EmergencyRequestDto(
                req.getId(),
                req.getUser().getId(),
                req.getUser().getName(),
                req.getType(),
                req.getLocation(),
                req.getStatus(),
                req.getTimestamp()
        );
    }
}
