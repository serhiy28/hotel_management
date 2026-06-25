package com.matrokhin.rest.hotel_management.dao;

import com.matrokhin.rest.hotel_management.entity.AuditLog;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class AuditLogDAOImpl implements AuditLogDAO {

    @Autowired
    private EntityManager entityManager;

    @Override
    public AuditLog save(AuditLog auditLog) {
        AuditLog savedAuditLog = entityManager.merge(auditLog);
        auditLog.setId(savedAuditLog.getId());
        return auditLog;
    }

    @Override
    public List<AuditLog> getAll() {
        Query query = entityManager.createQuery("from AuditLog order by createdAt desc");
        return query.getResultList();
    }

    @Override
    public List<AuditLog> getAllByUserId(int userId) {
        Query query = entityManager.createQuery("""
                from AuditLog
                where user.id = :userId
                order by createdAt desc
                """);
        query.setParameter("userId", userId);
        return query.getResultList();
    }
}
