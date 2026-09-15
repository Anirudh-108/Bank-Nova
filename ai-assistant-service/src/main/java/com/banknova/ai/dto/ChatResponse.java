package com.banknova.ai.dto;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class ChatResponse {

    private String answer;
    private String conversationId;
    private boolean grounded;
    private List<Citation> citations;

    @Data
    @Builder
    public static class Citation {
        private String sourceId;
        private String title;
        private String excerpt;
    }
}
