package com.banknova.loan.controller;

import com.banknova.common.response.ApiResponse;
import com.banknova.common.security.AuthenticatedUser;
import com.banknova.loan.dto.LoanApplyRequest;
import com.banknova.loan.dto.LoanResponse;
import com.banknova.loan.service.LoanService;
import com.banknova.loan.web.ApiResponseSupport;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/loans")
@RequiredArgsConstructor
@Tag(name = "Loans", description = "Loan application and approval APIs")
@SecurityRequirement(name = "Bearer Authentication")
public class LoanController {

    private final LoanService loanService;

    @Operation(summary = "Apply for a loan", description = "Customer submits a loan application with status PENDING and fixed 12.5% interest rate.")
    @PostMapping
    public ResponseEntity<ApiResponse<LoanResponse>> applyForLoan(
            @Valid @RequestBody LoanApplyRequest request,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        LoanResponse response = loanService.applyForLoan(request, user);
        return ApiResponseSupport.created(response, "Loan application submitted successfully", httpRequest);
    }

    @Operation(summary = "List my loans", description = "Returns loan applications submitted by the authenticated user.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<LoanResponse>>> listMyLoans(
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        List<LoanResponse> loans = loanService.listMyLoans(user);
        return ApiResponseSupport.ok(loans, "Loans retrieved successfully", httpRequest);
    }

    @Operation(summary = "Get loan by ID", description = "Returns loan details for the owner or an admin.")
    @GetMapping("/{loanId}")
    public ResponseEntity<ApiResponse<LoanResponse>> getLoan(
            @PathVariable String loanId,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        LoanResponse response = loanService.getLoan(loanId, user);
        return ApiResponseSupport.ok(response, "Loan retrieved successfully", httpRequest);
    }

    @Operation(summary = "List all loans (admin)", description = "Admin-only. Returns all loan applications across the platform.")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/all")
    public ResponseEntity<ApiResponse<List<LoanResponse>>> listAllLoans(HttpServletRequest httpRequest) {
        List<LoanResponse> loans = loanService.listAllLoans();
        return ApiResponseSupport.ok(loans, "All loans retrieved successfully", httpRequest);
    }

    @Operation(summary = "Approve a loan", description = "Admin-only. Sets loan status to APPROVED.")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{loanId}/approve")
    public ResponseEntity<ApiResponse<LoanResponse>> approveLoan(
            @PathVariable String loanId,
            HttpServletRequest httpRequest
    ) {
        LoanResponse response = loanService.approveLoan(loanId);
        return ApiResponseSupport.ok(response, "Loan approved successfully", httpRequest);
    }

    @Operation(summary = "Reject a loan", description = "Admin-only. Sets loan status to REJECTED.")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{loanId}/reject")
    public ResponseEntity<ApiResponse<LoanResponse>> rejectLoan(
            @PathVariable String loanId,
            HttpServletRequest httpRequest
    ) {
        LoanResponse response = loanService.rejectLoan(loanId);
        return ApiResponseSupport.ok(response, "Loan rejected successfully", httpRequest);
    }
}
