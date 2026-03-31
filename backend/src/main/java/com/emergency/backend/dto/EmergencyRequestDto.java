package com.emergency.backend.dto;

import com.emergency.backend.entity.RequestStatus;
import com.emergency.backend.entity.RequestType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EmergencyRequestDto {
    private Long id;
    private Long userId;
    private String userName;
    private RequestType type;
    private String location;
    private RequestStatus status;
    private LocalDateTime timestamp;
}
