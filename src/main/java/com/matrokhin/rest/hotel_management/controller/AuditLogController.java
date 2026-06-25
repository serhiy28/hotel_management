package com.matrokhin.rest.hotel_management.controller;

import com.matrokhin.rest.hotel_management.entity.AuditLog;
import com.matrokhin.rest.hotel_management.json.response.AuditLogResponse;
import com.matrokhin.rest.hotel_management.service.AuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/audit")
public class AuditLogController {

    @Autowired
    private AuditLogService auditLogService;

    @GetMapping("/")
    public List<AuditLogResponse> getAll() {
        List<AuditLog> auditLogs = auditLogService.getAll();
        return auditLogs.stream().map(AuditLogResponse::new).collect(Collectors.toList());
    }

    @GetMapping("/user/{userId}")
    public List<AuditLogResponse> getAllByUserId(@PathVariable("userId") int userId) {
        List<AuditLog> auditLogs = auditLogService.getAllByUserId(userId);
        return auditLogs.stream().map(AuditLogResponse::new).collect(Collectors.toList());
    }
}
