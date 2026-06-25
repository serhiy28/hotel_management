package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.Review;
import com.matrokhin.rest.hotel_management.json.request.ReviewRequest;

import java.util.List;

public interface ReviewService {

    Review save(ReviewRequest reviewRequest);

    Review getById(int id);

    List<Review> getAll();

    List<Review> getAllByHotelId(int hotelId);

    List<Review> getAllByUserId(int userId);
}
