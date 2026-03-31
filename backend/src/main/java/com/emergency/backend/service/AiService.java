package com.emergency.backend.service;

import com.emergency.backend.dto.AiAnalyzeRequest;
import com.emergency.backend.dto.AiAnalyzeResponse;
import com.emergency.backend.entity.RequestType;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.JsonNode;
import java.util.Map;
import java.util.List;

@Service
public class AiService {

    @Value("${ai.huggingface.api.key}")
    private String hfApiKey;

    private static final String HF_API_URL = "https://api-inference.huggingface.co/models/meta-llama/Llama-3.1-8B-Instruct/v1/chat/completions";
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public AiService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    public AiAnalyzeResponse analyzeEmergency(AiAnalyzeRequest request) {
        if (hfApiKey == null || hfApiKey.isEmpty() || hfApiKey.equals("YOUR_HF_API_KEY")) {
            // Mock response if no API key is set
            return new AiAnalyzeResponse(RequestType.AMBULANCE, "UNKNOWN", "Cannot connect to AI: Please configure HuggingFace API key.");
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(hfApiKey);

            String prompt = "You are an expert emergency dispatcher. Read the following emergency description and classify it into an emergency type (AMBULANCE, FIRE, POLICE). " +
                "Evaluate the severity (LOW, MEDIUM, HIGH, CRITICAL). Provide a single sentence of immediate, actionable safety advice for the victim." +
                "\n\nRespond ONLY with a valid JSON object in this exact format, with no markdown formatting or extra text:\n" +
                "{\"type\": \"AMBULANCE|FIRE|POLICE\", \"severity\": \"LOW|MEDIUM|HIGH|CRITICAL\", \"advice\": \"<your advice>\"}\n\n" +
                "Description: " + request.getDescription();

            Map<String, Object> body = Map.of(
                "model", "meta-llama/Llama-3.1-8B-Instruct",
                "messages", List.of(
                    Map.of("role", "user", "content", prompt)
                ),
                "temperature", 0.1,
                "max_tokens", 200
            );

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            String response = restTemplate.postForObject(HF_API_URL, entity, String.class);
            JsonNode rootNode = objectMapper.readTree(response);
            String aiResult = rootNode.path("choices").path(0).path("message").path("content").asText();
            
            // Clean markdown json if returned
            if(aiResult.startsWith("```json")) {
                aiResult = aiResult.substring(7);
                if(aiResult.endsWith("```")) aiResult = aiResult.substring(0, aiResult.length() - 3);
            }
            
            return objectMapper.readValue(aiResult, AiAnalyzeResponse.class);

        } catch (Exception e) {
            e.printStackTrace();
            return new AiAnalyzeResponse(RequestType.AMBULANCE, "UNKNOWN", "AI Analysis failed: " + e.getMessage());
        }
    }
}
