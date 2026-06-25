package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.Payment;
import com.matrokhin.rest.hotel_management.json.request.PaymentRequest;
import com.matrokhin.rest.hotel_management.json.response.PaymentResponse;
import com.matrokhin.rest.hotel_management.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/payment")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/")
    public PaymentResponse save(@RequestBody PaymentRequest paymentRequest) {
        return new PaymentResponse(paymentService.save(paymentRequest));
    }

    @GetMapping("/{id}")
    public PaymentResponse getById(@PathVariable("id") int id) {
        return new PaymentResponse(paymentService.getById(id));
    }

    @GetMapping("/booking/{bookingId}")
    public PaymentResponse getByBookingId(@PathVariable("bookingId") int bookingId) {
        return new PaymentResponse(paymentService.getByBookingId(bookingId));
    }

    @GetMapping("/user/{userId}")
    public List<PaymentResponse> getAllPaymentsByUserId(@PathVariable("userId") int userId) {
        List<Payment> payments = paymentService.getAllPaymentsByUserId(userId);
        return payments.stream().map(PaymentResponse::new).collect(Collectors.toList());
    }
}
