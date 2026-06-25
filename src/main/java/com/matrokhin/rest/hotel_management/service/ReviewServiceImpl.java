package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.BookingDAO;
import com.matrokhin.rest.hotel_management.dao.ReviewDAO;
import com.matrokhin.rest.hotel_management.entity.Booking;
import com.matrokhin.rest.hotel_management.entity.Review;
import com.matrokhin.rest.hotel_management.entity.Status;
import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.json.request.ReviewRequest;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class ReviewServiceImpl implements ReviewService {

    @Autowired
    private ReviewDAO reviewDAO;

    @Autowired
    private BookingDAO bookingDAO;

    @Autowired
    private CurrentUserService currentUserService;

    @Autowired
    private AuditLogService auditLogService;

    @Override
    @Transactional
    public Review save(ReviewRequest reviewRequest) {
        validateReviewRequest(reviewRequest);

        Booking booking = bookingDAO.getById(reviewRequest.getBookingId());
        if (booking == null) {
            throw new ResponseStatusException(NOT_FOUND, "Booking not found");
        }
        ensureBookingAccess(booking);
        ensureBookingCanBeReviewed(booking);

        Review existingReview = reviewDAO.getByBookingId(booking.getId());
        if (existingReview != null) {
            throw new ResponseStatusException(BAD_REQUEST, "Review for this booking already exists");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setUser(booking.getUser());
        review.setHotel(booking.getRoom().getHotel());
        review.setRating(reviewRequest.getRating());
        review.setComment(reviewRequest.getComment());

        Review savedReview = reviewDAO.save(review);
        booking.setReview(savedReview);
        bookingDAO.save(booking);

        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "REVIEW_CREATED",
                "Review",
                savedReview.getId(),
                "Review created for booking #" + booking.getId()
        );
        return savedReview;
    }

    @Override
    @Transactional
    public Review getById(int id) {
        Review review = reviewDAO.getById(id);
        if (review == null) {
            throw new ResponseStatusException(NOT_FOUND, "Review not found");
        }
        return review;
    }

    @Override
    @Transactional
    public List<Review> getAll() {
        return reviewDAO.getAll();
    }

    @Override
    @Transactional
    public List<Review> getAllByHotelId(int hotelId) {
        return reviewDAO.getAllByHotelId(hotelId);
    }

    @Override
    @Transactional
    public List<Review> getAllByUserId(int userId) {
        currentUserService.requireSameUserOrAdmin(userId);
        return reviewDAO.getAllByUserId(userId);
    }

    private void validateReviewRequest(ReviewRequest reviewRequest) {
        if (reviewRequest.getRating() < 1 || reviewRequest.getRating() > 5) {
            throw new ResponseStatusException(BAD_REQUEST, "Rating must be between 1 and 5");
        }
    }

    private void ensureBookingCanBeReviewed(Booking booking) {
        if (booking.getStatus() != Status.CONFIRMED) {
            throw new ResponseStatusException(BAD_REQUEST, "Only confirmed bookings can be reviewed");
        }
        if (booking.getCheckOutDate().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(BAD_REQUEST, "Review can be left only after check-out");
        }
    }

    private void ensureBookingAccess(Booking booking) {
        User currentUser = currentUserService.getCurrentUser();
        if (!currentUserService.isAdmin(currentUser) && booking.getUser().getId() != currentUser.getId()) {
            throw new ResponseStatusException(FORBIDDEN, "You can review only your own bookings");
        }
    }
}
