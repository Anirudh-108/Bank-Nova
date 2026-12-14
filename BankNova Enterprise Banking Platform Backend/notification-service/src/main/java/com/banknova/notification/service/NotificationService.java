package com.banknova.notification.service;

import com.banknova.common.events.TransferLifecycleEvent;
import com.banknova.common.response.ApiErrorCodes;
import com.banknova.common.security.AuthenticatedUser;
import com.banknova.notification.dto.AuditEventResponse;
import com.banknova.notification.dto.NotificationResponse;
import com.banknova.notification.entity.AuditEvent;
import com.banknova.notification.entity.Notification;
import com.banknova.notification.exception.BusinessException;
import com.banknova.notification.repository.AuditEventRepository;
import com.banknova.notification.repository.NotificationRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final AuditEventRepository auditEventRepository;
    private final ObjectMapper objectMapper;

    @Transactional(readOnly = true)
    public List<NotificationResponse> listForUser(AuthenticatedUser user) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getUserId()).stream()
                .map(this::toNotificationResponse)
                .toList();
    }

    @Transactional
    public NotificationResponse markRead(Long notificationId, AuthenticatedUser user) {
        Notification notification = notificationRepository.findByIdAndUserId(notificationId, user.getUserId())
                .orElseThrow(() -> new BusinessException(
                        "Notification not found",
                        HttpStatus.NOT_FOUND,
                        ApiErrorCodes.NOT_FOUND
                ));
        notification.setRead(true);
        return toNotificationResponse(notificationRepository.save(notification));
    }

    @Transactional(readOnly = true)
    public List<AuditEventResponse> listRecentAuditEvents() {
        return auditEventRepository.findTop50ByOrderByCreatedAtDesc().stream()
                .map(this::toAuditEventResponse)
                .toList();
    }

    @Transactional
    public void handleTransferLifecycle(TransferLifecycleEvent event) {
        if (event == null) {
            return;
        }

        Long userId = event.getInitiatedByUserId();
        if (userId != null) {
            NotificationCopy copy = buildNotificationCopy(event);
            Notification notification = Notification.builder()
                    .userId(userId)
                    .title(copy.title())
                    .message(copy.message())
                    .type("TRANSFER")
                    .referenceId(event.getTransferId())
                    .read(false)
                    .build();
            notificationRepository.save(notification);
            log.debug("Created notification for userId={} transferId={} status={}",
                    userId, event.getTransferId(), event.getStatus());
        } else {
            log.warn("TransferLifecycleEvent missing initiatedByUserId for transferId={}", event.getTransferId());
        }

        AuditEvent auditEvent = AuditEvent.builder()
                .eventType("TRANSFER_" + (event.getStatus() != null ? event.getStatus() : "UNKNOWN"))
                .actorUserId(userId)
                .resourceType("TRANSFER")
                .resourceId(event.getTransferId())
                .payload(toJson(event))
                .build();
        auditEventRepository.save(auditEvent);
    }

    private NotificationCopy buildNotificationCopy(TransferLifecycleEvent event) {
        String status = event.getStatus() != null ? event.getStatus() : "UNKNOWN";
        String amount = event.getAmount() != null ? event.getAmount().toPlainString() : "?";
        String currency = event.getCurrency() != null ? event.getCurrency() : "";
        String toAccount = event.getToAccountNumber() != null ? event.getToAccountNumber() : "destination";

        return switch (status) {
            case "COMPLETED" -> new NotificationCopy(
                    "Transfer completed",
                    "Your transfer of " + amount + " " + currency + " to " + toAccount + " completed successfully."
            );
            case "FAILED" -> new NotificationCopy(
                    "Transfer failed",
                    event.getFailureReason() != null && !event.getFailureReason().isBlank()
                            ? "Your transfer failed: " + event.getFailureReason()
                            : "Your transfer of " + amount + " " + currency + " to " + toAccount + " failed."
            );
            case "COMPENSATED" -> new NotificationCopy(
                    "Transfer reversed",
                    "Your transfer of " + amount + " " + currency + " was reversed (compensated)."
            );
            case "COMPENSATING" -> new NotificationCopy(
                    "Transfer reversing",
                    "Your transfer is being reversed after a failure."
            );
            case "COMPENSATION_FAILED" -> new NotificationCopy(
                    "Transfer reversal failed",
                    "Automatic reversal of your transfer failed. Please contact support. Reference: "
                            + event.getTransferId()
            );
            case "INITIATED", "DEBIT_PENDING", "DEBITED", "CREDIT_PENDING" -> new NotificationCopy(
                    "Transfer in progress",
                    "Your transfer of " + amount + " " + currency + " to " + toAccount
                            + " is in progress (status: " + status + ")."
            );
            default -> new NotificationCopy(
                    "Transfer update",
                    "Transfer " + event.getTransferId() + " status is now " + status + "."
            );
        };
    }

    private String toJson(TransferLifecycleEvent event) {
        try {
            return objectMapper.writeValueAsString(event);
        } catch (JsonProcessingException e) {
            return "{\"transferId\":\"" + event.getTransferId() + "\",\"status\":\"" + event.getStatus() + "\"}";
        }
    }

    private NotificationResponse toNotificationResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .referenceId(notification.getReferenceId())
                .read(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }

    private AuditEventResponse toAuditEventResponse(AuditEvent auditEvent) {
        return AuditEventResponse.builder()
                .id(auditEvent.getId())
                .eventType(auditEvent.getEventType())
                .actorUserId(auditEvent.getActorUserId())
                .resourceType(auditEvent.getResourceType())
                .resourceId(auditEvent.getResourceId())
                .payload(auditEvent.getPayload())
                .createdAt(auditEvent.getCreatedAt())
                .build();
    }

    private record NotificationCopy(String title, String message) {
    }
}
