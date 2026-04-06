package com.mountadem.accessplatform.accessrequest;

import com.mountadem.accessplatform.common.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AccessRequestRepository extends JpaRepository<AccessRequest, Long> {
    List<AccessRequest> findByStatus(RequestStatus status);
    List<AccessRequest> findByRequesterIdOrderByCreatedAtDesc(Long requesterId);
    List<AccessRequest> findByCurrentApproverIdOrderByCreatedAtDesc(Long currentApproverId);
}
