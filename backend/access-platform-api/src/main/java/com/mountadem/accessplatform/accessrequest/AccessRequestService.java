package com.mountadem.accessplatform.accessrequest;

import com.mountadem.accessplatform.audit.AuditLogService;
import com.mountadem.accessplatform.auth.AuthenticatedUserService;
import com.mountadem.accessplatform.common.enums.AuditActionType;
import com.mountadem.accessplatform.common.enums.RequestStatus;
import com.mountadem.accessplatform.notification.NotificationService;
import com.mountadem.accessplatform.role.Role;
import com.mountadem.accessplatform.role.RoleRepository;
import com.mountadem.accessplatform.user.User;
import com.mountadem.accessplatform.user.UserRepository;
import com.mountadem.accessplatform.userrole.UserRole;
import com.mountadem.accessplatform.userrole.UserRoleRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AccessRequestService {

    private final AccessRequestRepository accessRequestRepository;
    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;
    private final AuditLogService auditLogService;
    private final AuthenticatedUserService authenticatedUserService;
    private final NotificationService notificationService;

    public AccessRequestService(
            AccessRequestRepository accessRequestRepository,
            UserRepository userRepository,
            UserRoleRepository userRoleRepository,
            RoleRepository roleRepository,
            AuditLogService auditLogService,
            AuthenticatedUserService authenticatedUserService,
            NotificationService notificationService
    ) {
        this.accessRequestRepository = accessRequestRepository;
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
        this.roleRepository = roleRepository;
        this.auditLogService = auditLogService;
        this.authenticatedUserService = authenticatedUserService;
        this.notificationService = notificationService;
    }

    public List<AccessRequest> getAll() {
        return accessRequestRepository.findAll();
    }

    public List<AccessRequest> getMyRequests() {
        User currentUser = authenticatedUserService.getCurrentUser();
        return accessRequestRepository.findByRequesterIdOrderByCreatedAtDesc(currentUser.getId());
    }

    public List<AccessRequest> getPendingApprovals() {
        User currentUser = authenticatedUserService.getCurrentUser();
        return accessRequestRepository.findByCurrentApproverIdOrderByCreatedAtDesc(currentUser.getId());
    }

    public AccessRequest getById(Long id) {
        return accessRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Access request not found with id: " + id));
    }

    public AccessRequest create(CreateAccessRequestRequest request) {
        User requester = authenticatedUserService.getCurrentUser();

        userRepository.findById(request.getRequestedForUserId())
                .orElseThrow(() -> new RuntimeException("Requested-for user not found with id: " + request.getRequestedForUserId()));

        AccessRequest accessRequest = new AccessRequest();
        accessRequest.setRequesterId(requester.getId());
        accessRequest.setRequestedForUserId(request.getRequestedForUserId());
        accessRequest.setResourceType(request.getResourceType());
        accessRequest.setResourceName(request.getResourceName());
        accessRequest.setRequestedRoleId(request.getRequestedRoleId());
        accessRequest.setJustification(request.getJustification());
        accessRequest.setBusinessNeed(request.getBusinessNeed());
        accessRequest.setStatus(RequestStatus.PENDING);
        accessRequest.setCurrentApproverId(requester.getManagerId());

        AccessRequest saved = accessRequestRepository.save(accessRequest);

        auditLogService.log(
                requester.getId(),
                AuditActionType.REQUEST_SUBMITTED,
                "AccessRequest",
                saved.getId(),
                "Access request submitted for resource '" + saved.getResourceName() + "'."
        );

        if (saved.getCurrentApproverId() != null) {
            notificationService.createNotification(
                    saved.getCurrentApproverId(),
                    "New access request awaiting approval",
                    "Request #" + saved.getId() + " for " + saved.getResourceName() + " is waiting for your review."
            );
        }

        return saved;
    }

    public AccessRequest cancel(Long requestId, CancelRequest request) {
        AccessRequest accessRequest = accessRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Access request not found with id: " + requestId));

        User actor = authenticatedUserService.getCurrentUser();

        if (!accessRequest.getRequesterId().equals(actor.getId())) {
            throw new RuntimeException("Only the requester can cancel this request.");
        }

        if (!(accessRequest.getStatus() == RequestStatus.PENDING || accessRequest.getStatus() == RequestStatus.UNDER_REVIEW)) {
            throw new RuntimeException("Only PENDING or UNDER_REVIEW requests can be cancelled.");
        }

        accessRequest.setStatus(RequestStatus.CANCELLED);
        accessRequest.setCurrentApproverId(null);
        accessRequest.setDecidedAt(LocalDateTime.now());

        AccessRequest saved = accessRequestRepository.save(accessRequest);

        String details = "Request cancelled by requester.";
        if (request.getComments() != null && !request.getComments().isBlank()) {
            details += " Comments: " + request.getComments();
        }

        auditLogService.log(
                actor.getId(),
                AuditActionType.REQUEST_CANCELLED,
                "AccessRequest",
                saved.getId(),
                details
        );

        notificationService.createNotification(
                saved.getRequesterId(),
                "Request cancelled",
                "Your request #" + saved.getId() + " for " + saved.getResourceName() + " was cancelled."
        );

        return saved;
    }

    public AccessRequest revoke(Long requestId, RevokeRequest request) {
        AccessRequest accessRequest = accessRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Access request not found with id: " + requestId));

        User actor = authenticatedUserService.getCurrentUser();

        if (!hasRole(actor.getId(), "ADMIN")) {
            throw new RuntimeException("Only an admin can revoke this request.");
        }

        if (accessRequest.getStatus() != RequestStatus.APPROVED) {
            throw new RuntimeException("Only APPROVED requests can be revoked.");
        }

        accessRequest.setStatus(RequestStatus.REVOKED);
        accessRequest.setCurrentApproverId(null);
        accessRequest.setDecidedAt(LocalDateTime.now());

        AccessRequest saved = accessRequestRepository.save(accessRequest);

        String details = "Request revoked by admin.";
        if (request.getComments() != null && !request.getComments().isBlank()) {
            details += " Comments: " + request.getComments();
        }

        auditLogService.log(
                actor.getId(),
                AuditActionType.REQUEST_REVOKED,
                "AccessRequest",
                saved.getId(),
                details
        );

        notificationService.createNotification(
                saved.getRequesterId(),
                "Request revoked",
                "Your request #" + saved.getId() + " for " + saved.getResourceName() + " was revoked."
        );

        return saved;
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
}
