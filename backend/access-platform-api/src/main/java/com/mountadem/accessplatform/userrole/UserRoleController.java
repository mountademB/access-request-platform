package com.mountadem.accessplatform.userrole;

import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users/{userId}/roles")
public class UserRoleController {

    private final UserRoleService userRoleService;

    public UserRoleController(UserRoleService userRoleService) {
        this.userRoleService = userRoleService;
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public List<UserRoleResponse> getRolesForUser(@PathVariable Long userId) {
        return userRoleService.getRolesForUser(userId);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public UserRoleResponse assignRole(@PathVariable Long userId, @Valid @RequestBody AssignRoleRequest request) {
        return userRoleService.assignRole(userId, request);
    }

    @DeleteMapping("/{roleId}")
    @PreAuthorize("hasRole('ADMIN')")
    public void removeRole(@PathVariable Long userId, @PathVariable Long roleId) {
        userRoleService.removeRole(userId, roleId);
    }
}
