package com.matrokhin.rest.hotel_management.json.request;

import com.matrokhin.rest.hotel_management.entity.PaymentMethod;
import com.matrokhin.rest.hotel_management.entity.PaymentStatus;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PaymentRequest {

    private int bookingId;
    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
}
