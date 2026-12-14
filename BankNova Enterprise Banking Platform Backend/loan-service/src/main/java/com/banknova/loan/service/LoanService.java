package com.banknova.loan.service;

import com.banknova.common.response.ApiErrorCodes;
import com.banknova.common.security.AuthenticatedUser;
import com.banknova.loan.dto.LoanApplyRequest;
import com.banknova.loan.dto.LoanResponse;
import com.banknova.loan.entity.Loan;
import com.banknova.loan.entity.LoanStatus;
import com.banknova.loan.exception.BusinessException;
import com.banknova.loan.repository.LoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LoanService {

    private static final BigDecimal FIXED_INTEREST_RATE = new BigDecimal("12.50");

    private final LoanRepository loanRepository;

    @Transactional
    public LoanResponse applyForLoan(LoanApplyRequest request, AuthenticatedUser user) {
        Loan loan = Loan.builder()
                .loanId(UUID.randomUUID().toString())
                .userId(user.getUserId())
                .amount(request.getAmount())
                .tenureMonths(request.getTenureMonths())
                .interestRate(FIXED_INTEREST_RATE)
                .purpose(request.getPurpose())
                .status(LoanStatus.PENDING)
                .build();

        loanRepository.save(loan);
        return toResponse(loan);
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> listMyLoans(AuthenticatedUser user) {
        return loanRepository.findByUserIdOrderByCreatedAtDesc(user.getUserId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LoanResponse> listAllLoans() {
        return loanRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public LoanResponse getLoan(String loanId, AuthenticatedUser user) {
        return toResponse(findAccessible(loanId, user));
    }

    @Transactional
    public LoanResponse approveLoan(String loanId) {
        Loan loan = findByLoanId(loanId);
        ensurePending(loan);
        loan.setStatus(LoanStatus.APPROVED);
        return toResponse(loan);
    }

    @Transactional
    public LoanResponse rejectLoan(String loanId) {
        Loan loan = findByLoanId(loanId);
        ensurePending(loan);
        loan.setStatus(LoanStatus.REJECTED);
        return toResponse(loan);
    }

    private Loan findAccessible(String loanId, AuthenticatedUser user) {
        Loan loan = findByLoanId(loanId);

        if (!loan.getUserId().equals(user.getUserId()) && !"ADMIN".equals(user.getRole())) {
            throw new BusinessException("Loan not found", HttpStatus.NOT_FOUND, ApiErrorCodes.NOT_FOUND);
        }
        return loan;
    }

    private Loan findByLoanId(String loanId) {
        return loanRepository.findByLoanId(loanId)
                .orElseThrow(() -> new BusinessException(
                        "Loan not found",
                        HttpStatus.NOT_FOUND,
                        ApiErrorCodes.NOT_FOUND
                ));
    }

    private void ensurePending(Loan loan) {
        if (loan.getStatus() != LoanStatus.PENDING) {
            throw new BusinessException(
                    "Only pending loans can be approved or rejected",
                    HttpStatus.BAD_REQUEST,
                    ApiErrorCodes.VALIDATION_FAILED
            );
        }
    }

    private LoanResponse toResponse(Loan loan) {
        return LoanResponse.builder()
                .loanId(loan.getLoanId())
                .userId(loan.getUserId())
                .amount(loan.getAmount())
                .tenureMonths(loan.getTenureMonths())
                .interestRate(loan.getInterestRate())
                .purpose(loan.getPurpose())
                .status(loan.getStatus())
                .createdAt(loan.getCreatedAt())
                .updatedAt(loan.getUpdatedAt())
                .build();
    }
}
