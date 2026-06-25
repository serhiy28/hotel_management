package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Payment;
import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class PaymentDAOImpl implements PaymentDAO {

    @Autowired
    private EntityManager entityManager;

    @Override
    public Payment save(Payment payment) {
        Payment savedPayment = entityManager.merge(payment);
        payment.setId(savedPayment.getId());
        return payment;
    }

    @Override
    public Payment getById(int id) {
        return entityManager.find(Payment.class, id);
    }

    @Override
    public Payment getByBookingId(int bookingId) {
        try {
            Query query = entityManager.createQuery("""
                    from Payment
                    where booking.id = :bookingId
                    """);
            query.setParameter("bookingId", bookingId);
            return (Payment) query.getSingleResult();
        } catch (NoResultException exception) {
            return null;
        }
    }

    @Override
    public List<Payment> getAllPaymentsByUserId(int userId) {
        Query query = entityManager.createQuery("""
                from Payment
                where booking.user.id = :userId
                order by paymentDate desc
                """);
        query.setParameter("userId", userId);
        return query.getResultList();
    }
}
