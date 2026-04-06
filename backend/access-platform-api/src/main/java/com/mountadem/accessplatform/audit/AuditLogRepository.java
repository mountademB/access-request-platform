package com.mountadem.accessplatform.audit;

import com.mountadem.accessplatform.common.enums.AuditActionType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByActorUserId(Long actorUserId);
    List<AuditLog> findByEntityTypeAndEntityId(String entityType, Long entityId);
    List<AuditLog> findByActionType(AuditActionType actionType);
}
