package com.mountadem.accessplatform.rolepermission;

import jakarta.validation.constraints.NotNull;

public class AssignPermissionRequest {

    @NotNull
    private Long permissionId;

    public Long getPermissionId() {
        return permissionId;
    }

    public void setPermissionId(Long permissionId) {
        this.permissionId = permissionId;
    }
}
