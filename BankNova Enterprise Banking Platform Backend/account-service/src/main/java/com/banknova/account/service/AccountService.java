package com.banknova.account.service;

import com.banknova.account.dto.AccountResponse;
import com.banknova.account.dto.BalanceResponse;
import com.banknova.account.dto.OpenAccountRequest;
import com.banknova.account.entity.Account;
import com.banknova.account.entity.AccountStatus;
import com.banknova.account.exception.BusinessException;
import com.banknova.account.repository.AccountRepository;
import com.banknova.common.response.ApiErrorCodes;
import com.banknova.common.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountService {

    private static final String ACCOUNT_PREFIX = "BN";
    private static final int ACCOUNT_NUMBER_LENGTH = 12;
    private static final int MAX_ACCOUNT_NUMBER_ATTEMPTS = 10;

    private final AccountRepository accountRepository;
    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public AccountResponse openAccount(OpenAccountRequest request, AuthenticatedUser user) {
        Account account = Account.builder()
                .accountNumber(generateUniqueAccountNumber())
                .userId(user.getUserId())
                .accountType(request.getAccountType())
                .balance(BigDecimal.ZERO)
                .status(AccountStatus.ACTIVE)
                .build();

        return toResponse(accountRepository.save(account));
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> listAccounts(AuthenticatedUser user) {
        return accountRepository.findByUserIdOrderByCreatedAtDesc(user.getUserId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AccountResponse> listAllAccounts() {
        return accountRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AccountResponse getAccount(String accountNumber, AuthenticatedUser user) {
        Account account = findAccessibleAccount(accountNumber, user);
        return toResponse(account);
    }

    @Transactional(readOnly = true)
    public BalanceResponse getBalance(String accountNumber, AuthenticatedUser user) {
        Account account = findAccessibleAccount(accountNumber, user);
        return BalanceResponse.builder()
                .accountNumber(account.getAccountNumber())
                .balance(account.getBalance())
                .currency("INR")
                .build();
    }

    @Transactional
    public AccountResponse deposit(String accountNumber, BigDecimal amount, AuthenticatedUser user) {
        Account account = findOwnedActiveAccount(accountNumber, user);

        if (account.getStatus() != AccountStatus.ACTIVE) {
            throw new BusinessException(
                    "Only active accounts can receive deposits",
                    HttpStatus.CONFLICT,
                    ApiErrorCodes.CONFLICT
            );
        }

        account.setBalance(account.getBalance().add(amount));
        return toResponse(accountRepository.save(account));
    }

    @Transactional
    public AccountResponse closeAccount(String accountNumber, AuthenticatedUser user) {
        Account account = findOwnedActiveAccount(accountNumber, user);

        if (account.getBalance().compareTo(BigDecimal.ZERO) != 0) {
            throw new BusinessException(
                    "Account cannot be closed while balance is not zero",
                    HttpStatus.CONFLICT,
                    ApiErrorCodes.CONFLICT
            );
        }

        account.setStatus(AccountStatus.CLOSED);
        return toResponse(accountRepository.save(account));
    }

    @Transactional
    public AccountResponse freezeAccount(String accountNumber) {
        Account account = findActiveAccount(accountNumber);
        account.setStatus(AccountStatus.FROZEN);
        return toResponse(accountRepository.save(account));
    }

    @Transactional
    public AccountResponse unfreezeAccount(String accountNumber) {
        Account account = findAccount(accountNumber);

        if (account.getStatus() != AccountStatus.FROZEN) {
            throw new BusinessException(
                    "Only frozen accounts can be unfrozen",
                    HttpStatus.CONFLICT,
                    ApiErrorCodes.CONFLICT
            );
        }

        account.setStatus(AccountStatus.ACTIVE);
        return toResponse(accountRepository.save(account));
    }

    private Account findAccessibleAccount(String accountNumber, AuthenticatedUser user) {
        Account account = findAccount(accountNumber);
        if (!canAccess(account, user)) {
            throw new BusinessException("Account not found", HttpStatus.NOT_FOUND, ApiErrorCodes.NOT_FOUND);
        }
        return account;
    }

    private Account findOwnedActiveAccount(String accountNumber, AuthenticatedUser user) {
        Account account = findAccessibleAccount(accountNumber, user);

        if (!account.getUserId().equals(user.getUserId())) {
            throw new BusinessException("Account not found", HttpStatus.NOT_FOUND, ApiErrorCodes.NOT_FOUND);
        }

        if (account.getStatus() == AccountStatus.CLOSED) {
            throw new BusinessException("Account is already closed", HttpStatus.CONFLICT, ApiErrorCodes.CONFLICT);
        }

        return account;
    }

    private Account findActiveAccount(String accountNumber) {
        Account account = findAccount(accountNumber);

        if (account.getStatus() == AccountStatus.CLOSED) {
            throw new BusinessException("Closed accounts cannot be modified", HttpStatus.CONFLICT, ApiErrorCodes.CONFLICT);
        }

        return account;
    }

    private Account findAccount(String accountNumber) {
        return accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new BusinessException(
                        "Account not found",
                        HttpStatus.NOT_FOUND,
                        ApiErrorCodes.NOT_FOUND
                ));
    }

    private boolean canAccess(Account account, AuthenticatedUser user) {
        return account.getUserId().equals(user.getUserId()) || isAdmin(user);
    }

    private boolean isAdmin(AuthenticatedUser user) {
        return "ADMIN".equals(user.getRole());
    }

    private String generateUniqueAccountNumber() {
        for (int attempt = 0; attempt < MAX_ACCOUNT_NUMBER_ATTEMPTS; attempt++) {
            String candidate = ACCOUNT_PREFIX + randomDigits(ACCOUNT_NUMBER_LENGTH);
            if (!accountRepository.existsByAccountNumber(candidate)) {
                return candidate;
            }
        }
        throw new BusinessException(
                "Unable to generate account number",
                HttpStatus.INTERNAL_SERVER_ERROR,
                ApiErrorCodes.INTERNAL_ERROR
        );
    }

    private String randomDigits(int length) {
        StringBuilder builder = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            builder.append(secureRandom.nextInt(10));
        }
        return builder.toString();
    }

    private AccountResponse toResponse(Account account) {
        return AccountResponse.builder()
                .accountNumber(account.getAccountNumber())
                .userId(account.getUserId())
                .accountType(account.getAccountType())
                .balance(account.getBalance())
                .status(account.getStatus())
                .createdAt(account.getCreatedAt())
                .build();
    }
}
