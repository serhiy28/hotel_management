package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.WalletTransaction;

import java.util.List;

public interface WalletTransactionDAO {

    WalletTransaction save(WalletTransaction walletTransaction);

    List<WalletTransaction> getAllByUserId(int userId);
}
