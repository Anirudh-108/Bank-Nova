package com.banknova.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Value;

import java.time.Instant;

@Value
@Builder
@Schema(description = "In-app notification for the authenticated user")
public class NotificationResponse {

    Long id;
    String title;
    String message;
    String type;
    String referenceId;
    boolean read;
    Instant createdAt;
}
