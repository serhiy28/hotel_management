package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.entity.WalletTransaction;
import com.matrokhin.rest.hotel_management.entity.WalletTransactionType;

import java.math.BigDecimal;
import java.util.List;

public interface WalletTransactionService {

    WalletTransaction logTransaction(User user, WalletTransactionType transactionType, BigDecimal amount, BigDecimal balanceAfter, String description);

    List<WalletTransaction> getAllByUserId(int userId);
}
