package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Review;
import jakarta.persistence.EntityManager;
import jakarta.persistence.NoResultException;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class ReviewDAOImpl implements ReviewDAO {

    @Autowired
    private EntityManager entityManager;

    @Override
    public Review save(Review review) {
        Review savedReview = entityManager.merge(review);
        review.setId(savedReview.getId());
        return review;
    }

    @Override
    public Review getById(int id) {
        return entityManager.find(Review.class, id);
    }

    @Override
    public Review getByBookingId(int bookingId) {
        try {
            Query query = entityManager.createQuery("""
                    from Review
                    where booking.id = :bookingId
                    """);
            query.setParameter("bookingId", bookingId);
            return (Review) query.getSingleResult();
        } catch (NoResultException exception) {
            return null;
        }
    }

    @Override
    public List<Review> getAll() {
        Query query = entityManager.createQuery("from Review order by createdAt desc");
        return query.getResultList();
    }

    @Override
    public List<Review> getAllByHotelId(int hotelId) {
        Query query = entityManager.createQuery("""
                from Review
                where hotel.id = :hotelId
                order by createdAt desc
                """);
        query.setParameter("hotelId", hotelId);
        return query.getResultList();
    }

    @Override
    public List<Review> getAllByUserId(int userId) {
        Query query = entityManager.createQuery("""
                from Review
                where user.id = :userId
                order by createdAt desc
                """);
        query.setParameter("userId", userId);
        return query.getResultList();
    }
}
