package com.matrokhin.rest.hotel_management.json.response;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class HotelPerformanceReportResponse {

    private int hotelId;
    private String hotelName;
    private long totalRooms;
    private long totalBookings;
    private long confirmedBookings;
    private BigDecimal paidRevenue;
    private BigDecimal averageRating;
}
