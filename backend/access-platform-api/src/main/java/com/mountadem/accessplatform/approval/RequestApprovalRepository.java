package com.mountadem.accessplatform.approval;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RequestApprovalRepository extends JpaRepository<RequestApproval, Long> {
    List<RequestApproval> findByAccessRequestIdOrderByStepOrderAsc(Long accessRequestId);
    List<RequestApproval> findByApproverId(Long approverId);
}
