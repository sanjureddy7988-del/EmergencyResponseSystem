package com.emergency.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.validation.constraints.NotBlank;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AiAnalyzeRequest {
    @NotBlank(message = "Emergency description cannot be blank")
    private String description;
}
