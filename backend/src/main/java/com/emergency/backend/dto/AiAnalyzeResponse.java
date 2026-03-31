package com.emergency.backend.dto;

import com.emergency.backend.entity.RequestType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiAnalyzeResponse {
    private RequestType type;
    private String severity;
    private String advice;
}
