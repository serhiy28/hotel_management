package com.matrokhin.rest.hotel_management.service;

import com.matrokhin.rest.hotel_management.dao.AuditLogDAO;
import com.matrokhin.rest.hotel_management.entity.AuditLog;
import com.matrokhin.rest.hotel_management.entity.User;
import com.matrokhin.rest.hotel_management.security.CurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuditLogServiceImpl implements AuditLogService {

    @Autowired
    private AuditLogDAO auditLogDAO;

    @Autowired
    private CurrentUserService currentUserService;

    @Override
    @Transactional
    public AuditLog logAction(User user, String action, String entityName, Integer entityId, String details) {
        AuditLog auditLog = new AuditLog();
        auditLog.setUser(user);
        auditLog.setAction(action);
        auditLog.setEntityName(entityName);
        auditLog.setEntityId(entityId);
        auditLog.setDetails(details);
        return auditLogDAO.save(auditLog);
    }

    @Override
    @Transactional
    public List<AuditLog> getAll() {
        return auditLogDAO.getAll();
    }

    @Override
    @Transactional
    public List<AuditLog> getAllByUserId(int userId) {
        currentUserService.requireSameUserOrAdmin(userId);
        return auditLogDAO.getAllByUserId(userId);
    }
}
