package com.banknova.notification.repository;

import com.banknova.notification.entity.AuditEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditEventRepository extends JpaRepository<AuditEvent, Long> {

    List<AuditEvent> findTop50ByOrderByCreatedAtDesc();
}
