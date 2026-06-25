package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.BookingDAO;
import com.matrokhin.rest.hotel_management.dao.PaymentDAO;
import com.matrokhin.rest.hotel_management.dao.UserDAO;
import com.matrokhin.rest.hotel_management.entity.Booking;
import com.matrokhin.rest.hotel_management.entity.Payment;
import com.matrokhin.rest.hotel_management.entity.PaymentStatus;
import com.matrokhin.rest.hotel_management.entity.Status;
import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.entity.WalletTransactionType;
import com.matrokhin.rest.hotel_management.json.request.PaymentRequest;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.CONFLICT;
import static org.springframework.http.HttpStatus.FORBIDDEN;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private PaymentDAO paymentDAO;

    @Autowired
    private BookingDAO bookingDAO;

    @Autowired
    private UserDAO userDAO;

    @Autowired
    private CurrentUserService currentUserService;

    @Autowired
    private AuditLogService auditLogService;

    @Autowired
    private WalletTransactionService walletTransactionService;

    @Override
    @Transactional
    public Payment save(PaymentRequest paymentRequest) {
        if (paymentRequest.getPaymentMethod() == null) {
            throw new ResponseStatusException(BAD_REQUEST, "Payment method is required");
        }

        Booking booking = bookingDAO.getById(paymentRequest.getBookingId());
        if (booking == null) {
            throw new ResponseStatusException(NOT_FOUND, "Booking not found");
        }
        ensureBookingAccess(booking);

        Payment payment = paymentDAO.getByBookingId(booking.getId());
        boolean isNewPayment = payment == null;
        PaymentStatus requestedStatus = resolvePaymentStatus(paymentRequest.getPaymentStatus());

        if (requestedStatus == PaymentStatus.PAID) {
            processPaidPayment(booking, payment);
        } else if (requestedStatus == PaymentStatus.REFUNDED) {
            processRefund(booking, payment);
        } else if (requestedStatus == PaymentStatus.PENDING || requestedStatus == PaymentStatus.FAILED) {
            if (payment == null) {
                payment = new Payment();
                payment.setBooking(booking);
            }
            booking.setStatus(requestedStatus == PaymentStatus.PENDING ? Status.PENDING : booking.getStatus());
        }

        if (payment == null) {
            payment = new Payment();
            payment.setBooking(booking);
        }

        payment.setAmount(BigDecimal.valueOf(booking.getTotalPrice()));
        payment.setPaymentMethod(paymentRequest.getPaymentMethod());
        payment.setPaymentStatus(requestedStatus);

        updateBookingStatusFromPayment(booking, payment.getPaymentStatus());
        Payment savedPayment = paymentDAO.save(payment);
        booking.setPayment(savedPayment);
        bookingDAO.save(booking);

        User currentUser = currentUserService.getCurrentUser();
        auditLogService.logAction(
                currentUser,
                isNewPayment ? "PAYMENT_CREATED" : "PAYMENT_UPDATED",
                "Payment",
                savedPayment.getId(),
                "Booking #" + booking.getId() + " payment status: " + savedPayment.getPaymentStatus()
        );
        return savedPayment;
    }

    @Override
    @Transactional
    public Payment getById(int id) {
        Payment payment = paymentDAO.getById(id);
        if (payment == null) {
            throw new ResponseStatusException(NOT_FOUND, "Payment not found");
        }
        ensureBookingAccess(payment.getBooking());
        return payment;
    }

    @Override
    @Transactional
    public Payment getByBookingId(int bookingId) {
        Booking booking = bookingDAO.getById(bookingId);
        if (booking == null) {
            throw new ResponseStatusException(NOT_FOUND, "Booking not found");
        }
        ensureBookingAccess(booking);
        Payment payment = paymentDAO.getByBookingId(bookingId);
        if (payment == null) {
            throw new ResponseStatusException(NOT_FOUND, "Payment not found");
        }
        return payment;
    }

    @Override
    @Transactional
    public List<Payment> getAllPaymentsByUserId(int userId) {
        currentUserService.requireSameUserOrAdmin(userId);
        return paymentDAO.getAllPaymentsByUserId(userId);
    }

    private PaymentStatus resolvePaymentStatus(PaymentStatus requestedStatus) {
        return requestedStatus != null ? requestedStatus : PaymentStatus.PAID;
    }

    private void processPaidPayment(Booking booking, Payment payment) {
        if (booking.getStatus() == Status.CANCELLED) {
            throw new ResponseStatusException(BAD_REQUEST, "Cancelled bookings cannot be paid");
        }
        if (payment != null && payment.getPaymentStatus() == PaymentStatus.PAID) {
            throw new ResponseStatusException(CONFLICT, "This booking has already been paid");
        }

        User bookingUser = booking.getUser();
        BigDecimal bookingAmount = BigDecimal.valueOf(booking.getTotalPrice());
        if (bookingUser.getBalance().compareTo(bookingAmount) < 0) {
            throw new ResponseStatusException(BAD_REQUEST, "Insufficient balance for this payment");
        }

        bookingUser.setBalance(bookingUser.getBalance().subtract(bookingAmount));
        User updatedUser = userDAO.save(bookingUser);
        walletTransactionService.logTransaction(
                updatedUser,
                WalletTransactionType.BOOKING_PAYMENT,
                bookingAmount,
                updatedUser.getBalance(),
                "Payment for booking #" + booking.getId()
        );
    }

    private void processRefund(Booking booking, Payment payment) {
        if (payment == null || payment.getPaymentStatus() != PaymentStatus.PAID) {
            throw new ResponseStatusException(BAD_REQUEST, "Only paid bookings can be refunded");
        }

        User bookingUser = booking.getUser();
        BigDecimal bookingAmount = BigDecimal.valueOf(booking.getTotalPrice());
        bookingUser.setBalance(bookingUser.getBalance().add(bookingAmount));
        User updatedUser = userDAO.save(bookingUser);
        walletTransactionService.logTransaction(
                updatedUser,
                WalletTransactionType.BOOKING_REFUND,
                bookingAmount,
                updatedUser.getBalance(),
                "Refund for booking #" + booking.getId()
        );
    }

    private void updateBookingStatusFromPayment(Booking booking, PaymentStatus paymentStatus) {
        if (paymentStatus == PaymentStatus.PAID) {
            booking.setStatus(Status.CONFIRMED);
            return;
        }
        if (paymentStatus == PaymentStatus.REFUNDED) {
            booking.setStatus(Status.CANCELLED);
            return;
        }
        booking.setStatus(Status.PENDING);
    }

    private void ensureBookingAccess(Booking booking) {
        User currentUser = currentUserService.getCurrentUser();
        if (!currentUserService.isAdmin(currentUser) && booking.getUser().getId() != currentUser.getId()) {
            throw new ResponseStatusException(FORBIDDEN, "You can access payments only for your own bookings");
        }
    }
}
