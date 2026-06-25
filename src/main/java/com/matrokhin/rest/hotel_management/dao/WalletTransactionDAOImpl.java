package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.WalletTransaction;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class WalletTransactionDAOImpl implements WalletTransactionDAO {

    @Autowired
    private EntityManager entityManager;

    @Override
    public WalletTransaction save(WalletTransaction walletTransaction) {
        WalletTransaction savedWalletTransaction = entityManager.merge(walletTransaction);
        walletTransaction.setId(savedWalletTransaction.getId());
        return walletTransaction;
    }

    @Override
    public List<WalletTransaction> getAllByUserId(int userId) {
        Query query = entityManager.createQuery("""
                from WalletTransaction
                where user.id = :userId
                order by createdAt desc, id desc
                """);
        query.setParameter("userId", userId);
        return query.getResultList();
    }
}
