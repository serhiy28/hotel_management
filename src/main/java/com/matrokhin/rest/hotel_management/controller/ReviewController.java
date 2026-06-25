package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.Review;
import com.matrokhin.rest.hotel_management.json.request.ReviewRequest;
import com.matrokhin.rest.hotel_management.json.response.ReviewResponse;
import com.matrokhin.rest.hotel_management.service.ReviewService;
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
@RequestMapping("/review")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping("/")
    public ReviewResponse save(@RequestBody ReviewRequest reviewRequest) {
        return new ReviewResponse(reviewService.save(reviewRequest));
    }

    @GetMapping("/")
    public List<ReviewResponse> getAll() {
        List<Review> reviews = reviewService.getAll();
        return reviews.stream().map(ReviewResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public ReviewResponse getById(@PathVariable("id") int id) {
        return new ReviewResponse(reviewService.getById(id));
    }

    @GetMapping("/hotel/{hotelId}")
    public List<ReviewResponse> getAllByHotelId(@PathVariable("hotelId") int hotelId) {
        List<Review> reviews = reviewService.getAllByHotelId(hotelId);
        return reviews.stream().map(ReviewResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/user/{userId}")
    public List<ReviewResponse> getAllByUserId(@PathVariable("userId") int userId) {
        List<Review> reviews = reviewService.getAllByUserId(userId);
        return reviews.stream().map(ReviewResponse::new).collect(Collectors.toList());
    }
}
