package com.mountadem.accessplatform.common.seed;

import com.mountadem.accessplatform.accessrequest.AccessRequest;
import com.mountadem.accessplatform.accessrequest.AccessRequestRepository;
import com.mountadem.accessplatform.common.enums.RequestStatus;
import com.mountadem.accessplatform.common.enums.ResourceType;
import com.mountadem.accessplatform.permission.Permission;
import com.mountadem.accessplatform.permission.PermissionRepository;
import com.mountadem.accessplatform.role.Role;
import com.mountadem.accessplatform.role.RoleRepository;
import com.mountadem.accessplatform.rolepermission.RolePermission;
import com.mountadem.accessplatform.rolepermission.RolePermissionRepository;
import com.mountadem.accessplatform.user.User;
import com.mountadem.accessplatform.user.UserRepository;
import com.mountadem.accessplatform.userrole.UserRole;
import com.mountadem.accessplatform.userrole.UserRoleRepository;
import com.mountadem.accessplatform.common.enums.UserStatus;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final RolePermissionRepository rolePermissionRepository;
    private final UserRoleRepository userRoleRepository;
    private final AccessRequestRepository accessRequestRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PermissionRepository permissionRepository,
            RolePermissionRepository rolePermissionRepository,
            UserRoleRepository userRoleRepository,
            AccessRequestRepository accessRequestRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
        this.rolePermissionRepository = rolePermissionRepository;
        this.userRoleRepository = userRoleRepository;
        this.accessRequestRepository = accessRequestRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (roleRepository.count() > 0 || userRepository.count() > 0 || permissionRepository.count() > 0) {
            return;
        }

        Role employeeRole = new Role();
        employeeRole.setName("EMPLOYEE");
        employeeRole.setDescription("Basic employee role");
        employeeRole.setActive(true);

        Role managerRole = new Role();
        managerRole.setName("MANAGER");
        managerRole.setDescription("Manager role");
        managerRole.setActive(true);

        Role adminRole = new Role();
        adminRole.setName("ADMIN");
        adminRole.setDescription("Administrator role");
        adminRole.setActive(true);

        Role financeViewerRole = new Role();
        financeViewerRole.setName("FINANCE_VIEWER");
        financeViewerRole.setDescription("Read-only finance access");
        financeViewerRole.setActive(true);

        roleRepository.saveAll(List.of(employeeRole, managerRole, adminRole, financeViewerRole));

        Permission requestCreate = new Permission();
        requestCreate.setCode("REQUEST_CREATE");
        requestCreate.setName("Create Access Request");
        requestCreate.setDescription("Allows creating access requests");
        requestCreate.setModule("ACCESS_REQUESTS");

        Permission requestViewOwn = new Permission();
        requestViewOwn.setCode("REQUEST_VIEW_OWN");
        requestViewOwn.setName("View Own Requests");
        requestViewOwn.setDescription("Allows viewing own access requests");
        requestViewOwn.setModule("ACCESS_REQUESTS");

        Permission requestApproveManager = new Permission();
        requestApproveManager.setCode("REQUEST_APPROVE_MANAGER");
        requestApproveManager.setName("Manager Approval");
        requestApproveManager.setDescription("Allows manager approval of requests");
        requestApproveManager.setModule("APPROVALS");

        Permission requestApproveAdmin = new Permission();
        requestApproveAdmin.setCode("REQUEST_APPROVE_ADMIN");
        requestApproveAdmin.setName("Admin Approval");
        requestApproveAdmin.setDescription("Allows admin approval of requests");
        requestApproveAdmin.setModule("APPROVALS");

        Permission auditView = new Permission();
        auditView.setCode("AUDIT_VIEW");
        auditView.setName("View Audit Logs");
        auditView.setDescription("Allows viewing audit logs");
        auditView.setModule("AUDIT");

        permissionRepository.saveAll(List.of(
                requestCreate,
                requestViewOwn,
                requestApproveManager,
                requestApproveAdmin,
                auditView
        ));

        RolePermission rp1 = new RolePermission();
        rp1.setRoleId(employeeRole.getId());
        rp1.setPermissionId(requestCreate.getId());

        RolePermission rp2 = new RolePermission();
        rp2.setRoleId(employeeRole.getId());
        rp2.setPermissionId(requestViewOwn.getId());

        RolePermission rp3 = new RolePermission();
        rp3.setRoleId(managerRole.getId());
        rp3.setPermissionId(requestApproveManager.getId());

        RolePermission rp4 = new RolePermission();
        rp4.setRoleId(adminRole.getId());
        rp4.setPermissionId(requestApproveAdmin.getId());

        RolePermission rp5 = new RolePermission();
        rp5.setRoleId(adminRole.getId());
        rp5.setPermissionId(auditView.getId());

        rolePermissionRepository.saveAll(List.of(rp1, rp2, rp3, rp4, rp5));

        User manager = new User();
        manager.setFirstName("Karim");
        manager.setLastName("Manager");
        manager.setEmail("karim.manager@demo.local");
        manager.setPasswordHash(passwordEncoder.encode("Password123!"));
        manager.setDepartment("Operations");
        manager.setStatus(UserStatus.ACTIVE);

        userRepository.save(manager);

        User admin = new User();
        admin.setFirstName("Sofia");
        admin.setLastName("Admin");
        admin.setEmail("sofia.admin@demo.local");
        admin.setPasswordHash(passwordEncoder.encode("Password123!"));
        admin.setDepartment("IT Security");
        admin.setStatus(UserStatus.ACTIVE);

        userRepository.save(admin);

        User employee = new User();
        employee.setFirstName("Alice");
        employee.setLastName("Employee");
        employee.setEmail("alice.employee@demo.local");
        employee.setPasswordHash(passwordEncoder.encode("Password123!"));
        employee.setDepartment("Finance");
        employee.setManagerId(manager.getId());
        employee.setStatus(UserStatus.ACTIVE);

        userRepository.save(employee);

        UserRole ur1 = new UserRole();
        ur1.setUserId(employee.getId());
        ur1.setRoleId(employeeRole.getId());

        UserRole ur2 = new UserRole();
        ur2.setUserId(manager.getId());
        ur2.setRoleId(managerRole.getId());

        UserRole ur3 = new UserRole();
        ur3.setUserId(admin.getId());
        ur3.setRoleId(adminRole.getId());

        userRoleRepository.saveAll(List.of(ur1, ur2, ur3));

        AccessRequest accessRequest = new AccessRequest();
        accessRequest.setRequesterId(employee.getId());
        accessRequest.setRequestedForUserId(employee.getId());
        accessRequest.setResourceType(ResourceType.ROLE);
        accessRequest.setResourceName("FINANCE_VIEWER");
        accessRequest.setRequestedRoleId(financeViewerRole.getId());
        accessRequest.setJustification("Need read-only access to review finance data.");
        accessRequest.setBusinessNeed("Required for monthly reconciliation tasks.");
        accessRequest.setStatus(RequestStatus.PENDING);
        accessRequest.setCurrentApproverId(manager.getId());

        accessRequestRepository.save(accessRequest);

        System.out.println("Seed data inserted successfully.");
    }
}
