package com.matrokhin.rest.hotel_management.json.response;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
public class ReportSummaryResponse {

    private String scope;
    private Integer ownerId;
    private LocalDate fromDate;
    private LocalDate toDate;
    private long totalBookings;
    private long confirmedBookings;
    private long pendingBookings;
    private long cancelledBookings;
    private BigDecimal paidRevenue;
    private BigDecimal refundedRevenue;
    private long uniqueClients;
    private BigDecimal averageRating;
}
