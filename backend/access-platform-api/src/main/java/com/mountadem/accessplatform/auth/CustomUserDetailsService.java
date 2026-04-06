package com.mountadem.accessplatform.auth;

import com.mountadem.accessplatform.role.Role;
import com.mountadem.accessplatform.role.RoleRepository;
import com.mountadem.accessplatform.user.User;
import com.mountadem.accessplatform.user.UserRepository;
import com.mountadem.accessplatform.userrole.UserRole;
import com.mountadem.accessplatform.userrole.UserRoleRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;

    public CustomUserDetailsService(
            UserRepository userRepository,
            UserRoleRepository userRoleRepository,
            RoleRepository roleRepository
    ) {
        this.userRepository = userRepository;
        this.userRoleRepository = userRoleRepository;
        this.roleRepository = roleRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        String roleName = resolvePrimaryRole(user.getId());

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPasswordHash())
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_" + roleName)))
                .build();
    }

    private String resolvePrimaryRole(Long userId) {
        List<UserRole> assignedRoles = userRoleRepository.findByUserId(userId);

        boolean hasAdmin = assignedRoles.stream().anyMatch(r -> roleNameMatches(r.getRoleId(), "ADMIN"));
        if (hasAdmin) return "ADMIN";

        boolean hasManager = assignedRoles.stream().anyMatch(r -> roleNameMatches(r.getRoleId(), "MANAGER"));
        if (hasManager) return "MANAGER";

        boolean hasEmployee = assignedRoles.stream().anyMatch(r -> roleNameMatches(r.getRoleId(), "EMPLOYEE"));
        if (hasEmployee) return "EMPLOYEE";

        return "EMPLOYEE";
    }

    private boolean roleNameMatches(Long roleId, String expectedName) {
        return roleRepository.findById(roleId)
                .map(Role::getName)
                .map(expectedName::equals)
                .orElse(false);
    }
}
