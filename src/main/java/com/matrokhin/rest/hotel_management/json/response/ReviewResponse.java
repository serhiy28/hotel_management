package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.Review;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class ReviewResponse {

    private int id;
    private int userId;
    private int hotelId;
    private int bookingId;
    private int rating;
    private String comment;
    private LocalDateTime createdAt;

    public ReviewResponse(Review review) {
        this.id = review.getId();
        this.userId = review.getUser().getId();
        this.hotelId = review.getHotel().getId();
        this.bookingId = review.getBooking().getId();
        this.rating = review.getRating();
        this.comment = review.getComment();
        this.createdAt = review.getCreatedAt();
    }
}
