package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.Booking;
import com.matrokhin.rest.hotel_management.json.request.BookingRequest;

import java.util.List;

public interface BookingService {

    public Booking save(BookingRequest bookingRequest);

    public List<Booking> getAll();

    public Booking getById(int id);

    public List<Booking> getAllBookingsByUserId(int userId);

    public List<Booking> getManagedBookings();

    public void delete(int id);

    public void cancel(int id);

    public void confirm(int id);
}
