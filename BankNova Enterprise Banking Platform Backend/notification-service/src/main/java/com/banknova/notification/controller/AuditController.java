package com.banknova.notification.controller;

import com.banknova.common.response.ApiResponse;
import com.banknova.notification.dto.AuditEventResponse;
import com.banknova.notification.service.NotificationService;
import com.banknova.notification.web.ApiResponseSupport;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/audit")
@RequiredArgsConstructor
@Tag(name = "Audit", description = "Audit trail APIs (admin)")
@SecurityRequirement(name = "Bearer Authentication")
public class AuditController {

    private final NotificationService notificationService;

    @Operation(summary = "List recent audit events", description = "Admin-only. Returns the 50 most recent audit events.")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public ResponseEntity<ApiResponse<List<AuditEventResponse>>> listAuditEvents(HttpServletRequest httpRequest) {
        List<AuditEventResponse> events = notificationService.listRecentAuditEvents();
        return ApiResponseSupport.ok(events, "Audit events retrieved successfully", httpRequest);
    }
}
