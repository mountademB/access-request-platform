package com.mountadem.accessplatform.userrole;

public class UserRoleResponse {
    private Long id;
    private Long roleId;
    private String roleName;

    public UserRoleResponse(Long id, Long roleId, String roleName) {
        this.id = id;
        this.roleId = roleId;
        this.roleName = roleName;
    }

    public Long getId() {
        return id;
    }

    public Long getRoleId() {
        return roleId;
    }

    public String getRoleName() {
        return roleName;
    }
}
