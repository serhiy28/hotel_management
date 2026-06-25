package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.Booking;
import com.matrokhin.rest.hotel_management.entity.Status;
import lombok.Getter;
import lombok.Setter;


import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
public class BookingResponse {

    private int id;
    private int userId;
    private int roomId;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private double totalPrice;
    private LocalDateTime bookingDate;
    private Status status;
    private Integer paymentId;
    private Integer reviewId;


    public BookingResponse(Booking booking) {
        this.id = booking.getId();
        this.userId = booking.getUser().getId();
        this.roomId = booking.getRoom().getId();
        this.checkInDate = booking.getCheckInDate();
        this.checkOutDate = booking.getCheckOutDate();
        this.totalPrice = booking.getTotalPrice();
        this.bookingDate = booking.getBookingDate() != null
                ? booking.getBookingDate()
                : LocalDateTime.now();
        this.status = booking.getStatus();
        this.paymentId = booking.getPayment() != null ? booking.getPayment().getId() : null;
        this.reviewId = booking.getReview() != null ? booking.getReview().getId() : null;
    }
}
