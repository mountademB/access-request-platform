package com.mountadem.accessplatform.audit;

import com.mountadem.accessplatform.common.enums.AuditActionType;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public AuditLog log(Long actorUserId, AuditActionType actionType, String entityType, Long entityId, String details) {
        AuditLog auditLog = new AuditLog();
        auditLog.setActorUserId(actorUserId);
        auditLog.setActionType(actionType);
        auditLog.setEntityType(entityType);
        auditLog.setEntityId(entityId);
        auditLog.setDetails(details);
        return auditLogRepository.save(auditLog);
    }
}
