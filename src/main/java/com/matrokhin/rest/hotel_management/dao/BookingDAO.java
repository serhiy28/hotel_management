package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.Booking;

import java.time.LocalDate;
import java.util.List;

public interface BookingDAO {

    public Booking save(Booking booking);

    public List<Booking> getAll();

    public Booking getById(int id);

    public List<Booking> getAllBookingsByUserId(int userId);

    public List<Booking> getAllBookingsByOwnerId(int ownerId);

    public boolean hasActiveBookingConflict(int roomId, LocalDate checkInDate, LocalDate checkOutDate);

    public void delete(int id);
}
