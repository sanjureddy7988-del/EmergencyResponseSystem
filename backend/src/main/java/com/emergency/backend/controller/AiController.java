package com.emergency.backend.controller;

import com.emergency.backend.dto.AiAnalyzeRequest;
import com.emergency.backend.dto.AiAnalyzeResponse;
import com.emergency.backend.service.AiService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Autowired
    private AiService aiService;

    @PostMapping("/analyze")
    public ResponseEntity<AiAnalyzeResponse> analyzeEmergency(@Valid @RequestBody AiAnalyzeRequest request) {
        AiAnalyzeResponse response = aiService.analyzeEmergency(request);
        return ResponseEntity.ok(response);
    }
}
