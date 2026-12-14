package com.banknova.ai.repository;

import com.banknova.ai.entity.DocumentIngestLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DocumentIngestLogRepository extends JpaRepository<DocumentIngestLog, Long> {

    Optional<DocumentIngestLog> findBySourceId(String sourceId);
}
