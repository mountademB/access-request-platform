package com.mountadem.accessplatform.approval;

import com.mountadem.accessplatform.accessrequest.AccessRequest;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/access-requests")
public class ApprovalController {

    private final ApprovalService approvalService;

    public ApprovalController(ApprovalService approvalService) {
        this.approvalService = approvalService;
    }

    @GetMapping("/{id}/approvals")
    @PreAuthorize("isAuthenticated()")
    public List<RequestApproval> getApprovals(@PathVariable Long id) {
        return approvalService.getApprovalsByRequestId(id);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public AccessRequest approve(@PathVariable Long id, @Valid @RequestBody DecisionRequest request) {
        return approvalService.approve(id, request);
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public AccessRequest reject(@PathVariable Long id, @Valid @RequestBody DecisionRequest request) {
        return approvalService.reject(id, request);
    }
}
