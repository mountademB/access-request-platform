package com.mountadem.accessplatform.accessrequest;

import com.mountadem.accessplatform.common.enums.ResourceType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CreateAccessRequestRequest {

    @NotNull
    private Long requestedForUserId;

    @NotNull
    private ResourceType resourceType;

    @NotBlank
    @Size(max = 150)
    private String resourceName;

    private Long requestedRoleId;

    @Size(max = 1000)
    private String justification;

    @Size(max = 1000)
    private String businessNeed;

    public Long getRequestedForUserId() {
        return requestedForUserId;
    }

    public void setRequestedForUserId(Long requestedForUserId) {
        this.requestedForUserId = requestedForUserId;
    }

    public ResourceType getResourceType() {
        return resourceType;
    }

    public void setResourceType(ResourceType resourceType) {
        this.resourceType = resourceType;
    }

    public String getResourceName() {
        return resourceName;
    }

    public void setResourceName(String resourceName) {
        this.resourceName = resourceName;
    }

    public Long getRequestedRoleId() {
        return requestedRoleId;
    }

    public void setRequestedRoleId(Long requestedRoleId) {
        this.requestedRoleId = requestedRoleId;
    }

    public String getJustification() {
        return justification;
    }

    public void setJustification(String justification) {
        this.justification = justification;
    }

    public String getBusinessNeed() {
        return businessNeed;
    }

    public void setBusinessNeed(String businessNeed) {
        this.businessNeed = businessNeed;
    }
}
