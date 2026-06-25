package com.matrokhin.rest.hotel_management.json.response;

import com.matrokhin.rest.hotel_management.entity.AuditLog;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
public class AuditLogResponse {

    private int id;
    private Integer userId;
    private String action;
    private String entityName;
    private Integer entityId;
    private String details;
    private LocalDateTime createdAt;

    public AuditLogResponse(AuditLog auditLog) {
        this.id = auditLog.getId();
        this.userId = auditLog.getUser() != null ? auditLog.getUser().getId() : null;
        this.action = auditLog.getAction();
        this.entityName = auditLog.getEntityName();
        this.entityId = auditLog.getEntityId();
        this.details = auditLog.getDetails();
        this.createdAt = auditLog.getCreatedAt();
    }
}
