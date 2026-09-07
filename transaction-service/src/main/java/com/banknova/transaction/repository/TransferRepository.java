package com.banknova.transaction.repository;

import com.banknova.transaction.entity.Transfer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface TransferRepository extends JpaRepository<Transfer, Long> {

    Optional<Transfer> findByTransferId(String transferId);

    List<Transfer> findByInitiatedByUserIdOrderByCreatedAtDesc(Long userId);

    List<Transfer> findByFromAccountNumberOrToAccountNumberAndCreatedAtBetweenOrderByCreatedAtDesc(
            String fromAccountNumber,
            String toAccountNumber,
            Instant from,
            Instant to
    );
}
