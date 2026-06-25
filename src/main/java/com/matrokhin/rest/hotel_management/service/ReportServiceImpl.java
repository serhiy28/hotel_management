package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.json.response.HotelPerformanceReportResponse;
import com.matrokhin.rest.hotel_management.json.response.ReportSummaryResponse;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

import static org.springframework.http.HttpStatus.BAD_REQUEST;

@Service
public class ReportServiceImpl implements ReportService {

    @Autowired
    private com.matrokhin.rest.hotel_management.dao.ReportDAO reportDAO;

    @Autowired
    private CurrentUserService currentUserService;

    @Autowired
    private AuditLogService auditLogService;

    @Override
    @Transactional
    public ReportSummaryResponse getAdminSummary(LocalDate fromDate, LocalDate toDate) {
        validateDateRange(fromDate, toDate);
        ReportSummaryResponse response = reportDAO.getAdminSummary(fromDate, toDate);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "REPORT_VIEWED",
                "AdminReportSummary",
                null,
                "Admin summary report for period " + fromDate + " - " + toDate
        );
        return response;
    }

    @Override
    @Transactional
    public ReportSummaryResponse getOwnerSummary(int ownerId, LocalDate fromDate, LocalDate toDate) {
        validateDateRange(fromDate, toDate);
        currentUserService.requireSameUserOrAdmin(ownerId);
        ReportSummaryResponse response = reportDAO.getOwnerSummary(ownerId, fromDate, toDate);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "REPORT_VIEWED",
                "OwnerReportSummary",
                ownerId,
                "Owner summary report for period " + fromDate + " - " + toDate
        );
        return response;
    }

    @Override
    @Transactional
    public List<HotelPerformanceReportResponse> getOwnerHotelPerformance(int ownerId, LocalDate fromDate, LocalDate toDate) {
        validateDateRange(fromDate, toDate);
        currentUserService.requireSameUserOrAdmin(ownerId);
        List<HotelPerformanceReportResponse> response = reportDAO.getOwnerHotelPerformance(ownerId, fromDate, toDate);
        auditLogService.logAction(
                currentUserService.getCurrentUser(),
                "REPORT_VIEWED",
                "OwnerHotelPerformanceReport",
                ownerId,
                "Owner hotel performance report for period " + fromDate + " - " + toDate
        );
        return response;
    }

    private void validateDateRange(LocalDate fromDate, LocalDate toDate) {
        if (fromDate == null || toDate == null) {
            throw new ResponseStatusException(BAD_REQUEST, "Both fromDate and toDate are required");
        }
        if (fromDate.isAfter(toDate)) {
            throw new ResponseStatusException(BAD_REQUEST, "fromDate must be before or equal to toDate");
        }
    }
}
