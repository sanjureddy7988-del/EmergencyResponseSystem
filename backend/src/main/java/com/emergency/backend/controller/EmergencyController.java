package com.emergency.backend.controller;

import com.emergency.backend.dto.EmergencyRequestDto;
import com.emergency.backend.service.EmergencyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/emergency")
public class EmergencyController {

    @Autowired
    private EmergencyService emergencyService;

    @PostMapping
    public ResponseEntity<?> createRequest(@RequestBody Map<String, String> payload) {
        try {
            Long userId = Long.parseLong(payload.get("userId"));
            String type = payload.get("type");
            String location = payload.get("location");
            EmergencyRequestDto dto = emergencyService.createRequest(userId, type, location);
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<EmergencyRequestDto>> getUserRequests(@PathVariable Long userId) {
        return ResponseEntity.ok(emergencyService.getUserRequests(userId));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<EmergencyRequestDto>> getAllRequests() {
        return ResponseEntity.ok(emergencyService.getAllRequests());
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        try {
            String status = payload.get("status");
            EmergencyRequestDto dto = emergencyService.updateRequestStatus(id, status);
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
