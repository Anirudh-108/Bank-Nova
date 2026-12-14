package com.banknova.loan.repository;

import com.banknova.loan.entity.Loan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LoanRepository extends JpaRepository<Loan, Long> {

    Optional<Loan> findByLoanId(String loanId);

    List<Loan> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<Loan> findAllByOrderByCreatedAtDesc();
}
