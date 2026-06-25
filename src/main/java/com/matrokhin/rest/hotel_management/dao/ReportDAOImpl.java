package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.json.response.HotelPerformanceReportResponse;
import com.matrokhin.rest.hotel_management.json.response.ReportSummaryResponse;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Repository
public class ReportDAOImpl implements ReportDAO {

    @Autowired
    private EntityManager entityManager;

    @Override
    public ReportSummaryResponse getAdminSummary(LocalDate fromDate, LocalDate toDate) {
        Query query = entityManager.createNativeQuery("""
                CALL sp_admin_booking_summary(?1, ?2)
                """);
        setDateRange(query, 1, fromDate, toDate);
        Object[] row = (Object[]) query.getSingleResult();
        return mapSummaryRow(row, "ADMIN", null, fromDate, toDate);
    }

    @Override
    public ReportSummaryResponse getOwnerSummary(int ownerId, LocalDate fromDate, LocalDate toDate) {
        Query query = entityManager.createNativeQuery("""
                CALL sp_owner_booking_summary(?1, ?2, ?3)
                """);
        query.setParameter(1, ownerId);
        setDateRange(query, 2, fromDate, toDate);
        Object[] row = (Object[]) query.getSingleResult();
        return mapSummaryRow(row, "OWNER", ownerId, fromDate, toDate);
    }

    @Override
    public List<HotelPerformanceReportResponse> getOwnerHotelPerformance(int ownerId, LocalDate fromDate, LocalDate toDate) {
        Query query = entityManager.createNativeQuery("""
                CALL sp_owner_hotel_performance(?1, ?2, ?3)
                """);
        query.setParameter(1, ownerId);
        setDateRange(query, 2, fromDate, toDate);

        List<Object[]> rows = query.getResultList();
        List<HotelPerformanceReportResponse> result = new ArrayList<>();
        for (Object[] row : rows) {
            HotelPerformanceReportResponse response = new HotelPerformanceReportResponse();
            response.setHotelId(toLong(row[0]).intValue());
            response.setHotelName(row[1] != null ? row[1].toString() : null);
            response.setTotalRooms(toLong(row[2]));
            response.setTotalBookings(toLong(row[3]));
            response.setConfirmedBookings(toLong(row[4]));
            response.setPaidRevenue(toBigDecimal(row[5]));
            response.setAverageRating(toBigDecimal(row[6]));
            result.add(response);
        }
        return result;
    }

    private void setDateRange(Query query, int firstParameterIndex, LocalDate fromDate, LocalDate toDate) {
        query.setParameter(firstParameterIndex, Date.valueOf(fromDate));
        query.setParameter(firstParameterIndex + 1, Date.valueOf(toDate));
    }

    private ReportSummaryResponse mapSummaryRow(
            Object[] row,
            String scope,
            Integer ownerId,
            LocalDate fromDate,
            LocalDate toDate
    ) {
        ReportSummaryResponse response = new ReportSummaryResponse();
        response.setScope(scope);
        response.setOwnerId(ownerId);
        response.setFromDate(fromDate);
        response.setToDate(toDate);
        response.setTotalBookings(toLong(row[0]));
        response.setConfirmedBookings(toLong(row[1]));
        response.setPendingBookings(toLong(row[2]));
        response.setCancelledBookings(toLong(row[3]));
        response.setPaidRevenue(toBigDecimal(row[4]));
        response.setRefundedRevenue(toBigDecimal(row[5]));
        response.setUniqueClients(toLong(row[6]));
        response.setAverageRating(toBigDecimal(row[7]));
        return response;
    }

    private Long toLong(Object value) {
        if (value == null) {
            return 0L;
        }
        return ((Number) value).longValue();
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value == null) {
            return BigDecimal.ZERO;
        }
        if (value instanceof BigDecimal decimal) {
            return decimal;
        }
        return BigDecimal.valueOf(((Number) value).doubleValue());
    }
}
