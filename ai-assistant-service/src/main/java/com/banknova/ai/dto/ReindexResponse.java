package com.banknova.ai.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class ReindexResponse {

    private int sourcesProcessed;
    private int chunksUpserted;
    private String message;
}
