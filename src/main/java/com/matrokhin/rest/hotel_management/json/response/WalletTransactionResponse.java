package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.WalletTransaction;
import com.matrokhin.rest.hotel_management.entity.WalletTransactionType;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class WalletTransactionResponse {

    private int id;
    private int userId;
    private WalletTransactionType transactionType;
    private BigDecimal amount;
    private BigDecimal balanceAfter;
    private String description;
    private LocalDateTime createdAt;

    public WalletTransactionResponse(WalletTransaction walletTransaction) {
        this.id = walletTransaction.getId();
        this.userId = walletTransaction.getUser().getId();
        this.transactionType = walletTransaction.getTransactionType();
        this.amount = walletTransaction.getAmount();
        this.balanceAfter = walletTransaction.getBalanceAfter();
        this.description = walletTransaction.getDescription();
        this.createdAt = walletTransaction.getCreatedAt();
    }
}
