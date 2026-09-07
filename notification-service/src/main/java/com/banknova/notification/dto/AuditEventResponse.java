package com.banknova.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Value;

import java.time.Instant;

@Value
@Builder
@Schema(description = "Audit trail event (admin)")
public class AuditEventResponse {

    Long id;
    String eventType;
    Long actorUserId;
    String resourceType;
    String resourceId;
    String payload;
    Instant createdAt;
}
