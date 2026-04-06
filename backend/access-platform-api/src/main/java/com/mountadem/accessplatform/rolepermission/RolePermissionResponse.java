package com.mountadem.accessplatform.rolepermission;

public class RolePermissionResponse {
    private Long id;
    private Long permissionId;
    private String permissionCode;
    private String permissionDescription;

    public RolePermissionResponse(Long id, Long permissionId, String permissionCode, String permissionDescription) {
        this.id = id;
        this.permissionId = permissionId;
        this.permissionCode = permissionCode;
        this.permissionDescription = permissionDescription;
    }

    public Long getId() {
        return id;
    }

    public Long getPermissionId() {
        return permissionId;
    }

    public String getPermissionCode() {
        return permissionCode;
    }

    public String getPermissionDescription() {
        return permissionDescription;
    }
}
