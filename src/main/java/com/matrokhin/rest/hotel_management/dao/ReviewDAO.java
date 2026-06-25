package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Review;

import java.util.List;

public interface ReviewDAO {

    Review save(Review review);

    Review getById(int id);

    Review getByBookingId(int bookingId);

    List<Review> getAll();

    List<Review> getAllByHotelId(int hotelId);

    List<Review> getAllByUserId(int userId);
}
