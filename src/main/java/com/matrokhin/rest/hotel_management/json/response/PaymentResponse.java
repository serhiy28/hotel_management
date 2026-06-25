package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.Payment;
import com.matrokhin.rest.hotel_management.entity.PaymentMethod;
import com.matrokhin.rest.hotel_management.entity.PaymentStatus;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class PaymentResponse {

    private int id;
    private int bookingId;
    private BigDecimal amount;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private LocalDateTime paymentDate;

    public PaymentResponse(Payment payment) {
        this.id = payment.getId();
        this.bookingId = payment.getBooking().getId();
        this.amount = payment.getAmount();
        this.paymentMethod = payment.getPaymentMethod();
        this.paymentStatus = payment.getPaymentStatus();
        this.paymentDate = payment.getPaymentDate();
    }
}
