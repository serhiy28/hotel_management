package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.json.response.HotelPerformanceReportResponse;
import com.matrokhin.rest.hotel_management.json.response.ReportSummaryResponse;
import com.matrokhin.rest.hotel_management.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/report")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @GetMapping("/admin/summary")
    public ReportSummaryResponse getAdminSummary(
            @RequestParam("fromDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam("toDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        return reportService.getAdminSummary(fromDate, toDate);
    }

    @GetMapping("/owner/{ownerId}/summary")
    public ReportSummaryResponse getOwnerSummary(
            @PathVariable("ownerId") int ownerId,
            @RequestParam("fromDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam("toDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        return reportService.getOwnerSummary(ownerId, fromDate, toDate);
    }

    @GetMapping("/owner/{ownerId}/hotels")
    public List<HotelPerformanceReportResponse> getOwnerHotelPerformance(
            @PathVariable("ownerId") int ownerId,
            @RequestParam("fromDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam("toDate") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate
    ) {
        return reportService.getOwnerHotelPerformance(ownerId, fromDate, toDate);
    }
}
