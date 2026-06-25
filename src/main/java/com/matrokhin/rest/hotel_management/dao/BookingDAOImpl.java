package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Booking;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public class BookingDAOImpl implements BookingDAO{

    @Autowired
    private EntityManager entityManager;

    @Override
    public Booking save(Booking booking) {
        Booking newBooking = entityManager.merge(booking);
        booking.setId(newBooking.getId());
        return booking;
    }

    @Override
    public List<Booking> getAll() {
        Query query = entityManager.createQuery("from Booking");
        List<Booking> bookings = query.getResultList();
        return bookings;
    }

    @Override
    public Booking getById(int id) {
        return entityManager.find(Booking.class, id);
    }

    @Override
    public List<Booking> getAllBookingsByUserId(int userId) {
        Query query = entityManager.createQuery("from Booking where user.id = :userId");
        query.setParameter("userId", userId);
        return query.getResultList();
    }

    @Override
    public List<Booking> getAllBookingsByOwnerId(int ownerId) {
        Query query = entityManager.createQuery("""
                from Booking b
                where b.room.hotel.owner.id = :ownerId
                order by b.bookingDate desc
                """);
        query.setParameter("ownerId", ownerId);
        return query.getResultList();
    }

    @Override
    public boolean hasActiveBookingConflict(int roomId, LocalDate checkInDate, LocalDate checkOutDate) {
        Query query = entityManager.createQuery("""
                select count(b)
                from Booking b
                where b.room.id = :roomId
                  and b.status <> :cancelledStatus
                  and b.checkInDate < :checkOutDate
                  and b.checkOutDate > :checkInDate
                """);
        query.setParameter("roomId", roomId);
        query.setParameter("cancelledStatus", com.matrokhin.rest.hotel_management.entity.Status.CANCELLED);
        query.setParameter("checkInDate", checkInDate);
        query.setParameter("checkOutDate", checkOutDate);
        Long count = (Long) query.getSingleResult();
        return count != null && count > 0;
    }

    @Override
    public void delete(int id) {
        Query query = entityManager.createQuery("delete from Booking where id =: id");
        query.setParameter("id", id);
        query.executeUpdate();
    }
}
