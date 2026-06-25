package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.AuditLog;

import java.util.List;

public interface AuditLogDAO {

    AuditLog save(AuditLog auditLog);

    List<AuditLog> getAll();

    List<AuditLog> getAllByUserId(int userId);
}
