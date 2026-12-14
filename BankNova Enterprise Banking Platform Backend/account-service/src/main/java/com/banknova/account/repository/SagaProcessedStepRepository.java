package com.banknova.account.repository;

import com.banknova.account.entity.SagaProcessedStep;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SagaProcessedStepRepository extends JpaRepository<SagaProcessedStep, Long> {

    boolean existsByTransferIdAndCommandType(String transferId, String commandType);
}
