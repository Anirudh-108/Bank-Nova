package com.banknova.account.controller;

import com.banknova.account.dto.AccountResponse;
import com.banknova.account.dto.BalanceResponse;
import com.banknova.account.dto.DepositRequest;
import com.banknova.account.dto.OpenAccountRequest;
import com.banknova.account.service.AccountService;
import com.banknova.account.web.ApiResponseSupport;
import com.banknova.common.response.ApiResponse;
import com.banknova.common.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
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
@RequestMapping("/api/v1/accounts")
@RequiredArgsConstructor
@Tag(name = "Accounts", description = "Bank account lifecycle and balance APIs")
@SecurityRequirement(name = "Bearer Authentication")
public class AccountController {

    private final AccountService accountService;

    @Operation(summary = "Open a new account", description = "Creates a savings or current account for the authenticated customer.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Account opened"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation failed", content = @Content(schema = @Schema(implementation = ApiResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized", content = @Content(schema = @Schema(implementation = ApiResponse.class)))
    })
    @PostMapping
    public ResponseEntity<ApiResponse<AccountResponse>> openAccount(
            @Valid @RequestBody OpenAccountRequest request,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        AccountResponse response = accountService.openAccount(request, user);
        return ApiResponseSupport.created(response, "Account opened successfully", httpRequest);
    }

    @Operation(summary = "List my accounts", description = "Returns all accounts owned by the authenticated customer.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<AccountResponse>>> listAccounts(
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        List<AccountResponse> accounts = accountService.listAccounts(user);
        return ApiResponseSupport.ok(accounts, "Accounts retrieved successfully", httpRequest);
    }

    @Operation(summary = "Get account details", description = "Returns account details for the owner or an admin.")
    @GetMapping("/{accountNumber}")
    public ResponseEntity<ApiResponse<AccountResponse>> getAccount(
            @PathVariable String accountNumber,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        AccountResponse response = accountService.getAccount(accountNumber, user);
        return ApiResponseSupport.ok(response, "Account retrieved successfully", httpRequest);
    }

    @Operation(summary = "View account balance", description = "Returns the current balance for an account.")
    @GetMapping("/{accountNumber}/balance")
    public ResponseEntity<ApiResponse<BalanceResponse>> getBalance(
            @PathVariable String accountNumber,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        BalanceResponse response = accountService.getBalance(accountNumber, user);
        return ApiResponseSupport.ok(response, "Balance retrieved successfully", httpRequest);
    }

    @Operation(summary = "Deposit funds", description = "Credits the owner's active account. Use this to fund accounts before transfers.")
    @PostMapping("/{accountNumber}/deposit")
    public ResponseEntity<ApiResponse<AccountResponse>> deposit(
            @PathVariable String accountNumber,
            @Valid @RequestBody DepositRequest request,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        AccountResponse response = accountService.deposit(accountNumber, request.getAmount(), user);
        return ApiResponseSupport.ok(response, "Deposit successful", httpRequest);
    }

    @Operation(summary = "Close account", description = "Closes an account when balance is zero.")
    @PostMapping("/{accountNumber}/close")
    public ResponseEntity<ApiResponse<AccountResponse>> closeAccount(
            @PathVariable String accountNumber,
            @AuthenticationPrincipal AuthenticatedUser user,
            HttpServletRequest httpRequest
    ) {
        AccountResponse response = accountService.closeAccount(accountNumber, user);
        return ApiResponseSupport.ok(response, "Account closed successfully", httpRequest);
    }

    @Operation(summary = "List all accounts (admin)", description = "Admin-only. Returns all customer accounts across the platform.")
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/all")
    public ResponseEntity<ApiResponse<List<AccountResponse>>> listAllAccounts(HttpServletRequest httpRequest) {
        List<AccountResponse> accounts = accountService.listAllAccounts();
        return ApiResponseSupport.ok(accounts, "All accounts retrieved successfully", httpRequest);
    }

    @Operation(summary = "Freeze account", description = "Admin-only. Freezes an account for compliance or fraud review.")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{accountNumber}/freeze")
    public ResponseEntity<ApiResponse<AccountResponse>> freezeAccount(
            @PathVariable String accountNumber,
            HttpServletRequest httpRequest
    ) {
        AccountResponse response = accountService.freezeAccount(accountNumber);
        return ApiResponseSupport.ok(response, "Account frozen successfully", httpRequest);
    }

    @Operation(summary = "Unfreeze account", description = "Admin-only. Restores a frozen account to active status.")
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{accountNumber}/unfreeze")
    public ResponseEntity<ApiResponse<AccountResponse>> unfreezeAccount(
            @PathVariable String accountNumber,
            HttpServletRequest httpRequest
    ) {
        AccountResponse response = accountService.unfreezeAccount(accountNumber);
        return ApiResponseSupport.ok(response, "Account unfrozen successfully", httpRequest);
    }
}
