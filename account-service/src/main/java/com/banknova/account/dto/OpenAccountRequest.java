package com.banknova.account.dto;

import com.banknova.account.entity.AccountType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "Request to open a new bank account")
public class OpenAccountRequest {

    @NotNull(message = "Account type is required")
    @Schema(description = "Type of account to open", example = "SAVINGS")
    private AccountType accountType;
}
