package com.mountadem.accessplatform.rolepermission;

import com.mountadem.accessplatform.auth.AuthenticatedUserService;
import com.mountadem.accessplatform.permission.Permission;
import com.mountadem.accessplatform.permission.PermissionRepository;
import com.mountadem.accessplatform.role.RoleRepository;
import com.mountadem.accessplatform.user.User;
import com.mountadem.accessplatform.userrole.UserRoleRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RolePermissionService {

    private final RolePermissionRepository rolePermissionRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final AuthenticatedUserService authenticatedUserService;
    private final UserRoleRepository userRoleRepository;

    public RolePermissionService(
            RolePermissionRepository rolePermissionRepository,
            RoleRepository roleRepository,
            PermissionRepository permissionRepository,
            AuthenticatedUserService authenticatedUserService,
            UserRoleRepository userRoleRepository
    ) {
        this.rolePermissionRepository = rolePermissionRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.authenticatedUserService = authenticatedUserService;
        this.userRoleRepository = userRoleRepository;
    }

    public List<RolePermissionResponse> getPermissionsForRole(Long roleId) {
        roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));

        return rolePermissionRepository.findByRoleId(roleId).stream()
                .map(rp -> {
                    Permission permission = permissionRepository.findById(rp.getPermissionId())
                            .orElseThrow(() -> new RuntimeException("Permission not found with id: " + rp.getPermissionId()));
                    return new RolePermissionResponse(
                            rp.getId(),
                            permission.getId(),
                            permission.getCode(),
                            permission.getDescription()
                    );
                })
                .toList();
    }

    public RolePermissionResponse assignPermission(Long roleId, AssignPermissionRequest request) {
        requireAdmin();

        roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));

        Permission permission = permissionRepository.findById(request.getPermissionId())
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + request.getPermissionId()));

        rolePermissionRepository.findByRoleIdAndPermissionId(roleId, permission.getId())
                .ifPresent(existing -> {
                    throw new RuntimeException("Role already has permission: " + permission.getCode());
                });

        RolePermission rolePermission = new RolePermission();
        rolePermission.setRoleId(roleId);
        rolePermission.setPermissionId(permission.getId());

        RolePermission saved = rolePermissionRepository.save(rolePermission);

        return new RolePermissionResponse(
                saved.getId(),
                permission.getId(),
                permission.getCode(),
                permission.getDescription()
        );
    }

    public void removePermission(Long roleId, Long permissionId) {
        requireAdmin();

        roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));

        permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found with id: " + permissionId));

        RolePermission rolePermission = rolePermissionRepository.findByRoleIdAndPermissionId(roleId, permissionId)
                .orElseThrow(() -> new RuntimeException("Role permission assignment not found."));

        rolePermissionRepository.delete(rolePermission);
    }

    private void requireAdmin() {
        User currentUser = authenticatedUserService.getCurrentUser();

        boolean isAdmin = userRoleRepository.findByUserId(currentUser.getId()).stream()
                .map(ur -> roleRepository.findById(ur.getRoleId()).orElse(null))
                .filter(r -> r != null)
                .anyMatch(r -> "ADMIN".equals(r.getName()));

        if (!isAdmin) {
            throw new RuntimeException("Only an admin can manage role permissions.");
        }
    }
}
