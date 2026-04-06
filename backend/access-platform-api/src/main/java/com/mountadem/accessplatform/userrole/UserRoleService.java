package com.mountadem.accessplatform.userrole;

import com.mountadem.accessplatform.auth.AuthenticatedUserService;
import com.mountadem.accessplatform.role.Role;
import com.mountadem.accessplatform.role.RoleRepository;
import com.mountadem.accessplatform.user.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserRoleService {

    private final UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public UserRoleService(
            UserRoleRepository userRoleRepository,
            RoleRepository roleRepository,
            UserRepository userRepository,
            AuthenticatedUserService authenticatedUserService
    ) {
        this.userRoleRepository = userRoleRepository;
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    public List<UserRoleResponse> getRolesForUser(Long userId) {
        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        return userRoleRepository.findByUserId(userId).stream()
                .map(ur -> {
                    Role role = roleRepository.findById(ur.getRoleId())
                            .orElseThrow(() -> new RuntimeException("Role not found with id: " + ur.getRoleId()));
                    return new UserRoleResponse(ur.getId(), role.getId(), role.getName());
                })
                .toList();
    }

    public UserRoleResponse assignRole(Long userId, AssignRoleRequest request) {
        requireAdmin();

        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + request.getRoleId()));

        userRoleRepository.findByUserIdAndRoleId(userId, role.getId())
                .ifPresent(existing -> {
                    throw new RuntimeException("User already has role: " + role.getName());
                });

        UserRole userRole = new UserRole();
        userRole.setUserId(userId);
        userRole.setRoleId(role.getId());

        UserRole saved = userRoleRepository.save(userRole);

        return new UserRoleResponse(saved.getId(), role.getId(), role.getName());
    }

    public void removeRole(Long userId, Long roleId) {
        requireAdmin();

        userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found with id: " + roleId));

        UserRole userRole = userRoleRepository.findByUserIdAndRoleId(userId, roleId)
                .orElseThrow(() -> new RuntimeException("User role assignment not found."));

        userRoleRepository.delete(userRole);
    }

    private void requireAdmin() {
        var currentUser = authenticatedUserService.getCurrentUser();

        boolean isAdmin = userRoleRepository.findByUserId(currentUser.getId()).stream()
                .map(ur -> roleRepository.findById(ur.getRoleId()).orElse(null))
                .filter(r -> r != null)
                .anyMatch(r -> "ADMIN".equals(r.getName()));

        if (!isAdmin) {
            throw new RuntimeException("Only an admin can manage user roles.");
        }
    }
}
