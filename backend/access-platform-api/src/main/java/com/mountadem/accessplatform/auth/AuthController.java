package com.mountadem.accessplatform.auth;

import com.mountadem.accessplatform.role.Role;
import com.mountadem.accessplatform.role.RoleRepository;
import com.mountadem.accessplatform.user.User;
import com.mountadem.accessplatform.userrole.UserRole;
import com.mountadem.accessplatform.userrole.UserRoleRepository;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuthenticatedUserService authenticatedUserService;
    private final UserRoleRepository userRoleRepository;
    private final RoleRepository roleRepository;

    public AuthController(
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            AuthenticatedUserService authenticatedUserService,
            UserRoleRepository userRoleRepository,
            RoleRepository roleRepository
    ) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.authenticatedUserService = authenticatedUserService;
        this.userRoleRepository = userRoleRepository;
        this.roleRepository = roleRepository;
    }

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        String role = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .findFirst()
                .orElse("ROLE_EMPLOYEE")
                .replace("ROLE_", "");

        String token = jwtService.generateToken(authentication.getName(), role);

        return new LoginResponse(token, authentication.getName(), role);
    }

    @GetMapping("/me")
    public AuthMeResponse me() {
        User user = authenticatedUserService.getCurrentUser();
        String role = resolvePrimaryRole(user.getId());

        return new AuthMeResponse(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                role,
                user.getDepartment()
        );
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
