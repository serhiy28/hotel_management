package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.entity.AuditLog;
import com.matrokhin.rest.hotel_management.entity.User;

import java.util.List;

public interface AuditLogService {

    AuditLog logAction(User user, String action, String entityName, Integer entityId, String details);

    List<AuditLog> getAll();

    List<AuditLog> getAllByUserId(int userId);
}
