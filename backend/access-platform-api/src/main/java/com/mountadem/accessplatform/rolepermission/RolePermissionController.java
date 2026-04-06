package com.mountadem.accessplatform.rolepermission;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/roles/{roleId}/permissions")
public class RolePermissionController {

    private final RolePermissionService rolePermissionService;

    public RolePermissionController(RolePermissionService rolePermissionService) {
        this.rolePermissionService = rolePermissionService;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public List<RolePermissionResponse> getPermissionsForRole(@PathVariable Long roleId) {
        return rolePermissionService.getPermissionsForRole(roleId);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public RolePermissionResponse assignPermission(@PathVariable Long roleId, @Valid @RequestBody AssignPermissionRequest request) {
        return rolePermissionService.assignPermission(roleId, request);
    }

    @DeleteMapping("/{permissionId}")
    @PreAuthorize("hasRole('ADMIN')")
    public void removePermission(@PathVariable Long roleId, @PathVariable Long permissionId) {
        rolePermissionService.removePermission(roleId, permissionId);
    }
}
