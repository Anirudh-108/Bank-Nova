package com.banknova.notification.controller;

import com.banknova.common.response.ApiResponse;
import com.banknova.common.security.AuthenticatedUser;
import com.banknova.notification.dto.NotificationResponse;
import com.banknova.notification.service.NotificationService;
import com.banknova.notification.web.ApiResponseSupport;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "In-app notifications for the authenticated user")
@SecurityRequirement(name = "Bearer Authentication")
public class NotificationController {

    private final NotificationService notificationService;

    @Operation(summary = "List my notifications", description = "Returns notifications for the authenticated user, newest first.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> listNotifications(
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        List<NotificationResponse> notifications = notificationService.listForUser(user);
        return ApiResponseSupport.ok(notifications, "Notifications retrieved successfully", httpRequest);
    }

    @Operation(summary = "Mark notification as read", description = "Marks a notification as read. Owner only.")
    @PostMapping("/{id}/read")
    public ResponseEntity<ApiResponse<NotificationResponse>> markRead(
            @PathVariable Long id,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        NotificationResponse response = notificationService.markRead(id, user);
        return ApiResponseSupport.ok(response, "Notification marked as read", httpRequest);
    }
}
