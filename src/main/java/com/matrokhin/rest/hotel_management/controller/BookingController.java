package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.Booking;
import com.matrokhin.rest.hotel_management.json.request.BookingRequest;
import com.matrokhin.rest.hotel_management.json.response.BookingResponse;
import com.matrokhin.rest.hotel_management.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/booking")
public class BookingController {

    @Autowired
    private BookingService bookingService;


    @GetMapping("/")
    public List<BookingResponse> getAll() {
        List<Booking> bookings = bookingService.getAll();
        return bookings.stream().map(BookingResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public BookingResponse getById(@PathVariable("id") int id) {
        return new BookingResponse(bookingService.getById(id));
    }

    @GetMapping("/user/{userId}")
    public List<BookingResponse> getAllBookingsByUserId(@PathVariable("userId") int userId) {
        List<Booking> bookings = bookingService.getAllBookingsByUserId(userId);
        return bookings.stream().map(BookingResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/managed")
    public List<BookingResponse> getManagedBookings() {
        List<Booking> bookings = bookingService.getManagedBookings();
        return bookings.stream().map(BookingResponse::new).collect(Collectors.toList());
    }


    @PostMapping("/")
    public BookingResponse save(@RequestBody BookingRequest bookingRequest) {
        return new BookingResponse(bookingService.save(bookingRequest));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable("id") int id) {
        bookingService.delete(id);
    }

    @PutMapping("/cancel/{id}")
    public void cancel(@PathVariable("id") int id) {
        bookingService.cancel(id);
    }

    @PutMapping("/confirm/{id}")
    public void confirm(@PathVariable("id") int id) {
        bookingService.confirm(id);
    }
}
