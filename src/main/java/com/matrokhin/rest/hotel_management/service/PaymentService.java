package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.Payment;
import com.matrokhin.rest.hotel_management.json.request.PaymentRequest;

import java.util.List;

public interface PaymentService {

    Payment save(PaymentRequest paymentRequest);

    Payment getById(int id);

    Payment getByBookingId(int bookingId);

    List<Payment> getAllPaymentsByUserId(int userId);
}
