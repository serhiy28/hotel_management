package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.WalletTransactionDAO;
import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.entity.WalletTransaction;
import com.matrokhin.rest.hotel_management.entity.WalletTransactionType;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class WalletTransactionServiceImpl implements WalletTransactionService {

    @Autowired
    private WalletTransactionDAO walletTransactionDAO;

    @Autowired
    private CurrentUserService currentUserService;

    @Override
    @Transactional
    public WalletTransaction logTransaction(User user, WalletTransactionType transactionType, BigDecimal amount, BigDecimal balanceAfter, String description) {
        WalletTransaction walletTransaction = new WalletTransaction();
        walletTransaction.setUser(user);
        walletTransaction.setTransactionType(transactionType);
        walletTransaction.setAmount(amount);
        walletTransaction.setBalanceAfter(balanceAfter);
        walletTransaction.setDescription(description);
        return walletTransactionDAO.save(walletTransaction);
    }

    @Override
    @Transactional
    public List<WalletTransaction> getAllByUserId(int userId) {
        currentUserService.requireSameUserOrAdmin(userId);
        return walletTransactionDAO.getAllByUserId(userId);
    }
}
