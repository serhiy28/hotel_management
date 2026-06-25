package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.json.response.HotelPerformanceReportResponse;
import com.matrokhin.rest.hotel_management.json.response.ReportSummaryResponse;

import java.time.LocalDate;
import java.util.List;

public interface ReportService {

    ReportSummaryResponse getAdminSummary(LocalDate fromDate, LocalDate toDate);

    ReportSummaryResponse getOwnerSummary(int ownerId, LocalDate fromDate, LocalDate toDate);

    List<HotelPerformanceReportResponse> getOwnerHotelPerformance(int ownerId, LocalDate fromDate, LocalDate toDate);
}
