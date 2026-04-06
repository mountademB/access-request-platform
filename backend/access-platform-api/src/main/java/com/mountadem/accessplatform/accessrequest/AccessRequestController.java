package com.mountadem.accessplatform.accessrequest;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/access-requests")
public class AccessRequestController {

    private final AccessRequestService accessRequestService;

    public AccessRequestController(AccessRequestService accessRequestService) {
        this.accessRequestService = accessRequestService;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public List<AccessRequest> getAll() {
        return accessRequestService.getAll();
    }

    @GetMapping("/my-requests")
    @PreAuthorize("isAuthenticated()")
    public List<AccessRequest> getMyRequests() {
        return accessRequestService.getMyRequests();
    }

    @GetMapping("/pending-approvals")
    @PreAuthorize("hasAnyRole('MANAGER','ADMIN')")
    public List<AccessRequest> getPendingApprovals() {
        return accessRequestService.getPendingApprovals();
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public AccessRequest getById(@PathVariable Long id) {
        return accessRequestService.getById(id);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE','MANAGER','ADMIN')")
    public AccessRequest create(@Valid @RequestBody CreateAccessRequestRequest request) {
        return accessRequestService.create(request);
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('EMPLOYEE','MANAGER','ADMIN')")
    public AccessRequest cancel(@PathVariable Long id, @Valid @RequestBody CancelRequest request) {
        return accessRequestService.cancel(id, request);
    }

    @PutMapping("/{id}/revoke")
    @PreAuthorize("hasRole('ADMIN')")
    public AccessRequest revoke(@PathVariable Long id, @Valid @RequestBody RevokeRequest request) {
        return accessRequestService.revoke(id, request);
    }
}
