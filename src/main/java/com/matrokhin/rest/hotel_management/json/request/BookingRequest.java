package com.matrokhin.rest.hotel_management.json.request;

import com.matrokhin.rest.hotel_management.entity.Status;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
@Getter
@Setter
public class BookingRequest {

    private int userId;
    private int roomId;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private double totalPrice;
    private Status status;
}
