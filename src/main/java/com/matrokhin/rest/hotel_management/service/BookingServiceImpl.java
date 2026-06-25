package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.BookingDAO;
import com.matrokhin.rest.hotel_management.dao.PaymentDAO;
import com.matrokhin.rest.hotel_management.dao.RoomDAO;
import com.matrokhin.rest.hotel_management.dao.UserDAO;
import com.matrokhin.rest.hotel_management.entity.Booking;
import com.matrokhin.rest.hotel_management.entity.Payment;
import com.matrokhin.rest.hotel_management.entity.PaymentStatus;
import com.matrokhin.rest.hotel_management.entity.Room;
import com.matrokhin.rest.hotel_management.entity.Status;
import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.json.request.BookingRequest;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.temporal.ChronoUnit;
import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class BookingServiceImpl implements BookingService{


    private BookingDAO bookingDAO;

    private UserDAO userDAO;

    private RoomDAO roomDAO;

    private PaymentDAO paymentDAO;

    @Autowired
    private CurrentUserService currentUserService;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    public BookingServiceImpl(BookingDAO bookingDAO, UserDAO userDAO, RoomDAO roomDAO, PaymentDAO paymentDAO) {
        this.bookingDAO = bookingDAO;
        this.userDAO = userDAO;
        this.roomDAO = roomDAO;
        this.paymentDAO = paymentDAO;
    }

    @Override
    @Transactional
    public Booking save(BookingRequest bookingRequest) {
        Booking booking = bookingDAO.save(mapBookingRequestToBooking(bookingRequest, null));
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "BOOKING_CREATED",
                "Booking",
                booking.getId(),
                "Booking created for room #" + booking.getRoom().getId()
        );
        return booking;
    }

    @Override
    @Transactional
    public List<Booking> getAll() {
        return bookingDAO.getAll();
    }

    @Override
    @Transactional
    public Booking getById(int id) {
        Booking booking = bookingDAO.getById(id);
        if (booking == null) {
            throw new ResponseStatusException(NOT_FOUND, "Booking not found");
        }
        ensureBookingAccess(booking);
        return booking;
    }

    @Override
    @Transactional
    public List<Booking> getAllBookingsByUserId(int userId) {
        currentUserService.requireSameUserOrAdmin(userId);
        return bookingDAO.getAllBookingsByUserId(userId);
    }

    @Override
    @Transactional
    public List<Booking> getManagedBookings() {
        User currentUser = currentUserService.getCurrentUser();
        if (currentUserService.isAdmin(currentUser)) {
            return bookingDAO.getAll();
        }
        if (!currentUserService.isHotelManager(currentUser)) {
            throw new ResponseStatusException(FORBIDDEN, "Only hotel manager or admin can view managed bookings");
        }
        return bookingDAO.getAllBookingsByOwnerId(currentUser.getId());
    }

    @Override
    @Transactional
    public void delete(int id) {
        Booking booking = bookingDAO.getById(id);
        if (booking == null) {
            throw new ResponseStatusException(NOT_FOUND, "Booking not found");
        }
        ensureBookingAccess(booking);
        if (booking.getPayment() != null || booking.getReview() != null) {
            throw new ResponseStatusException(CONFLICT, "Booking with payment or review history cannot be deleted");
        }
        bookingDAO.delete(id);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "BOOKING_DELETED",
                "Booking",
                id,
                "Booking deleted"
        );
    }

    @Override
    @Transactional
    public void cancel(int id) {
        Booking booking = bookingDAO.getById(id);
        if (booking == null) {
            throw new ResponseStatusException(NOT_FOUND, "Booking not found");
        }
        ensureBookingManagementAccess(booking);
        booking.setStatus(Status.CANCELLED);
        Payment payment = paymentDAO.getByBookingId(id);
        if (payment != null && payment.getPaymentStatus() == PaymentStatus.PAID) {
            payment.setPaymentStatus(PaymentStatus.REFUNDED);
            paymentDAO.save(payment);
        }
        bookingDAO.save(booking);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "BOOKING_CANCELLED",
                "Booking",
                id,
                "Booking cancelled"
        );
    }

    @Override
    @Transactional
    public void confirm(int id) {
        Booking booking = bookingDAO.getById(id);
        if (booking == null) {
            throw new ResponseStatusException(NOT_FOUND, "Booking not found");
        }
        ensureManagerOrAdminAccess(booking);
        if (booking.getStatus() == Status.CANCELLED) {
            throw new ResponseStatusException(CONFLICT, "Cancelled booking cannot be confirmed");
        }
        booking.setStatus(Status.CONFIRMED);
        bookingDAO.save(booking);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "BOOKING_CONFIRMED",
                "Booking",
                id,
                "Booking confirmed"
        );
    }

    private Booking mapBookingRequestToBooking(BookingRequest bookingRequest, Booking booking) {

        if (booking == null) {
            booking = new Booking();
        }

        validateDates(bookingRequest);

        User bookingUser = resolveBookingUser(bookingRequest.getUserId());
        Room room = roomDAO.getById(bookingRequest.getRoomId());
        if (room == null) {
            throw new ResponseStatusException(NOT_FOUND, "Room not found");
        }
        if (!room.isIs_available()) {
            throw new ResponseStatusException(CONFLICT, "Room is temporarily unavailable");
        }
        if (bookingDAO.hasActiveBookingConflict(room.getId(), bookingRequest.getCheckInDate(), bookingRequest.getCheckOutDate())) {
            throw new ResponseStatusException(CONFLICT, "Room is already booked for the selected dates");
        }

        booking.setUser(bookingUser);
        booking.setRoom(room);
        booking.setCheckInDate(bookingRequest.getCheckInDate());
        booking.setCheckOutDate(bookingRequest.getCheckOutDate());
        booking.setTotalPrice(calculateTotalPrice(room, bookingRequest));
        booking.setStatus(Status.PENDING);

        return booking;
    }

    private void validateDates(BookingRequest bookingRequest) {
        if (bookingRequest.getCheckInDate() == null || bookingRequest.getCheckOutDate() == null) {
            throw new ResponseStatusException(BAD_REQUEST, "Check-in and check-out dates are required");
        }
        if (!bookingRequest.getCheckInDate().isBefore(bookingRequest.getCheckOutDate())) {
            throw new ResponseStatusException(BAD_REQUEST, "Check-out date must be after check-in date");
        }
    }

    private User resolveBookingUser(int requestedUserId) {
        User currentUser = currentUserService.getCurrentUser();
        if (!currentUserService.isAdmin(currentUser) && currentUser.getId() != requestedUserId) {
            throw new ResponseStatusException(CONFLICT, "You can create bookings only for your own account");
        }
        User bookingUser = userDAO.getById(requestedUserId);
        if (bookingUser == null) {
            throw new ResponseStatusException(NOT_FOUND, "User not found");
        }
        if (bookingUser.isBlocked()) {
            throw new ResponseStatusException(FORBIDDEN, "Blocked user cannot create bookings");
        }
        return bookingUser;
    }

    private double calculateTotalPrice(Room room, BookingRequest bookingRequest) {
        long nights = ChronoUnit.DAYS.between(bookingRequest.getCheckInDate(), bookingRequest.getCheckOutDate());
        return room.getPrice_per_night() * nights;
    }

    private void ensureBookingAccess(Booking booking) {
        User currentUser = currentUserService.getCurrentUser();
        if (currentUserService.isAdmin(currentUser)
                || booking.getUser().getId() == currentUser.getId()
                || isManagerOfBooking(currentUser, booking)) {
            return;
        }
        throw new ResponseStatusException(FORBIDDEN, "You do not have access to this booking");
    }

    private void ensureBookingManagementAccess(Booking booking) {
        User currentUser = currentUserService.getCurrentUser();
        if (currentUserService.isAdmin(currentUser) || booking.getUser().getId() == currentUser.getId() || isManagerOfBooking(currentUser, booking)) {
            return;
        }
        throw new ResponseStatusException(FORBIDDEN, "You do not have permission to manage this booking");
    }

    private void ensureManagerOrAdminAccess(Booking booking) {
        User currentUser = currentUserService.getCurrentUser();
        if (currentUserService.isAdmin(currentUser) || isManagerOfBooking(currentUser, booking)) {
            return;
        }
        throw new ResponseStatusException(FORBIDDEN, "Only manager of the hotel or admin can confirm the booking");
    }

    private boolean isManagerOfBooking(User currentUser, Booking booking) {
        return currentUserService.isHotelManager(currentUser)
                && booking.getRoom() != null
                && booking.getRoom().getHotel() != null
                && booking.getRoom().getHotel().getOwner() != null
                && booking.getRoom().getHotel().getOwner().getId() == currentUser.getId();
    }
}
