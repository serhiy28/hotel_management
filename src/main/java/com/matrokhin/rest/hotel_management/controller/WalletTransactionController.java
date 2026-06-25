package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.WalletTransaction;
import com.matrokhin.rest.hotel_management.json.response.WalletTransactionResponse;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import com.matrokhin.rest.hotel_management.service.WalletTransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/wallet-transaction")
public class WalletTransactionController {

    @Autowired
    private WalletTransactionService walletTransactionService;

    @Autowired
    private CurrentUserService currentUserService;

    @GetMapping("/me")
    public List<WalletTransactionResponse> getCurrentUserTransactions() {
        List<WalletTransaction> walletTransactions = walletTransactionService.getAllByUserId(currentUserService.getCurrentUser().getId());
        return walletTransactions.stream().map(WalletTransactionResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/user/{userId}")
    public List<WalletTransactionResponse> getAllByUserId(@PathVariable("userId") int userId) {
        List<WalletTransaction> walletTransactions = walletTransactionService.getAllByUserId(userId);
        return walletTransactions.stream().map(WalletTransactionResponse::new).collect(Collectors.toList());
    }
}
