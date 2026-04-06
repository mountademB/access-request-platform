package com.mountadem.accessplatform.approval;

import com.mountadem.accessplatform.accessrequest.AccessRequest;
import com.mountadem.accessplatform.accessrequest.AccessRequestRepository;
import com.mountadem.accessplatform.audit.AuditLogService;
import com.mountadem.accessplatform.auth.AuthenticatedUserService;
import com.mountadem.accessplatform.common.enums.ApprovalDecision;
import com.mountadem.accessplatform.common.enums.AuditActionType;
import com.mountadem.accessplatform.common.enums.RequestStatus;
import com.mountadem.accessplatform.notification.NotificationService;
import com.mountadem.accessplatform.role.Role;
import com.mountadem.accessplatform.role.RoleRepository;
import com.mountadem.accessplatform.user.User;
import com.mountadem.accessplatform.userrole.UserRole;
import com.mountadem.accessplatform.userrole.UserRoleRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ApprovalService {

    private final AccessRequestRepository accessRequestRepository;
    private final RequestApprovalRepository requestApprovalRepository;
    private final UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;
    private final AuditLogService auditLogService;
    private final AuthenticatedUserService authenticatedUserService;
    private final NotificationService notificationService;

    public ApprovalService(
            AccessRequestRepository accessRequestRepository,
            RequestApprovalRepository requestApprovalRepository,
            UserRoleRepository userRoleRepository,
            RoleRepository roleRepository,
            AuditLogService auditLogService,
            AuthenticatedUserService authenticatedUserService,
            NotificationService notificationService
    ) {
        this.accessRequestRepository = accessRequestRepository;
        this.requestApprovalRepository = requestApprovalRepository;
        this.userRoleRepository = userRoleRepository;
        this.roleRepository = roleRepository;
        this.auditLogService = auditLogService;
        this.authenticatedUserService = authenticatedUserService;
        this.notificationService = notificationService;
    }

    public List<RequestApproval> getApprovalsByRequestId(Long requestId) {
        accessRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Access request not found with id: " + requestId));

        return requestApprovalRepository.findByAccessRequestIdOrderByStepOrderAsc(requestId);
    }

    public AccessRequest approve(Long requestId, DecisionRequest request) {
        AccessRequest accessRequest = accessRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Access request not found with id: " + requestId));

        if (isFinalized(accessRequest)) {
            throw new RuntimeException("Request is already finalized.");
        }

        User actor = authenticatedUserService.getCurrentUser();

        if (accessRequest.getCurrentApproverId() == null || !accessRequest.getCurrentApproverId().equals(actor.getId())) {
            throw new RuntimeException("This user is not allowed to act on the request.");
        }

        int stepOrder = requestApprovalRepository.findByAccessRequestIdOrderByStepOrderAsc(requestId).size() + 1;

        RequestApproval approval = new RequestApproval();
        approval.setAccessRequestId(accessRequest.getId());
        approval.setApproverId(actor.getId());
        approval.setDecision(ApprovalDecision.APPROVED);
        approval.setComments(request.getComments());
        approval.setStepOrder(stepOrder);
        requestApprovalRepository.save(approval);

        if (hasRole(actor.getId(), "MANAGER")) {
            Long adminId = findFirstUserIdByRoleName("ADMIN");
            accessRequest.setStatus(RequestStatus.UNDER_REVIEW);
            accessRequest.setCurrentApproverId(adminId);
            accessRequest.setDecidedAt(null);

            notificationService.createNotification(
                    adminId,
                    "Request moved to admin review",
                    "Request #" + accessRequest.getId() + " for " + accessRequest.getResourceName() + " requires your approval."
            );
        } else if (hasRole(actor.getId(), "ADMIN")) {
            accessRequest.setStatus(RequestStatus.APPROVED);
            accessRequest.setCurrentApproverId(null);
            accessRequest.setDecidedAt(LocalDateTime.now());

            notificationService.createNotification(
                    accessRequest.getRequesterId(),
                    "Request approved",
                    "Your request #" + accessRequest.getId() + " for " + accessRequest.getResourceName() + " was approved."
            );
        } else {
            throw new RuntimeException("User must be a MANAGER or ADMIN.");
        }

        AccessRequest saved = accessRequestRepository.save(accessRequest);

        auditLogService.log(
                actor.getId(),
                AuditActionType.REQUEST_APPROVED,
                "AccessRequest",
                saved.getId(),
                "Request approved at step " + stepOrder + " by user " + actor.getEmail() + "."
        );

        return saved;
    }

    public AccessRequest reject(Long requestId, DecisionRequest request) {
        AccessRequest accessRequest = accessRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Access request not found with id: " + requestId));

        if (isFinalized(accessRequest)) {
            throw new RuntimeException("Request is already finalized.");
        }

        User actor = authenticatedUserService.getCurrentUser();

        if (accessRequest.getCurrentApproverId() == null || !accessRequest.getCurrentApproverId().equals(actor.getId())) {
            throw new RuntimeException("This user is not allowed to act on the request.");
        }

        int stepOrder = requestApprovalRepository.findByAccessRequestIdOrderByStepOrderAsc(requestId).size() + 1;

        RequestApproval approval = new RequestApproval();
        approval.setAccessRequestId(accessRequest.getId());
        approval.setApproverId(actor.getId());
        approval.setDecision(ApprovalDecision.REJECTED);
        approval.setComments(request.getComments());
        approval.setStepOrder(stepOrder);
        requestApprovalRepository.save(approval);

        accessRequest.setStatus(RequestStatus.REJECTED);
        accessRequest.setCurrentApproverId(null);
        accessRequest.setDecidedAt(LocalDateTime.now());

        AccessRequest saved = accessRequestRepository.save(accessRequest);

        auditLogService.log(
                actor.getId(),
                AuditActionType.REQUEST_REJECTED,
                "AccessRequest",
                saved.getId(),
                "Request rejected at step " + stepOrder + " by user " + actor.getEmail() + "."
        );

        notificationService.createNotification(
                saved.getRequesterId(),
                "Request rejected",
                "Your request #" + saved.getId() + " for " + saved.getResourceName() + " was rejected."
        );

        return saved;
    }

    private boolean isFinalized(AccessRequest accessRequest) {
        return accessRequest.getStatus() == RequestStatus.APPROVED
                || accessRequest.getStatus() == RequestStatus.REJECTED
                || accessRequest.getStatus() == RequestStatus.REVOKED
                || accessRequest.getStatus() == RequestStatus.CANCELLED;
    }

    private boolean hasRole(Long userId, String roleName) {
        List<UserRole> roles = userRoleRepository.findByUserId(userId);
        return roles.stream().anyMatch(r -> roleNameMatches(r.getRoleId(), roleName));
    }

    private boolean roleNameMatches(Long roleId, String expectedName) {
        return roleRepository.findById(roleId)
                .map(Role::getName)
                .map(expectedName::equals)
                .orElse(false);
    }

    private Long findFirstUserIdByRoleName(String roleName) {
        Role role = roleRepository.findByName(roleName)
                .orElseThrow(() -> new RuntimeException("Role not found: " + roleName));

        return userRoleRepository.findByRoleId(role.getId()).stream()
                .findFirst()
                .map(UserRole::getUserId)
                .orElseThrow(() -> new RuntimeException("No user found for role: " + roleName));
    }
}
