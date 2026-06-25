package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Payment;

import java.util.List;

public interface PaymentDAO {

    Payment save(Payment payment);

    Payment getById(int id);

    Payment getByBookingId(int bookingId);

    List<Payment> getAllPaymentsByUserId(int userId);
}
