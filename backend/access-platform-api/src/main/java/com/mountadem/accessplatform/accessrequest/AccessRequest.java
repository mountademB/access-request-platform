package com.mountadem.accessplatform.accessrequest;

import com.mountadem.accessplatform.common.entity.BaseEntity;
import com.mountadem.accessplatform.common.enums.RequestStatus;
import com.mountadem.accessplatform.common.enums.ResourceType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "access_requests")
public class AccessRequest extends BaseEntity {

    @Column(nullable = false)
    private Long requesterId;

    @Column
    private Long requestedForUserId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ResourceType resourceType;

    @Column(nullable = false, length = 150)
    private String resourceName;

    @Column
    private Long requestedRoleId;

    @Column(length = 1000)
    private String justification;

    @Column(length = 1000)
    private String businessNeed;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private RequestStatus status = RequestStatus.PENDING;

    @Column
    private Long currentApproverId;

    @Column(nullable = false, updatable = false)
    private LocalDateTime submittedAt;

    @Column
    private LocalDateTime decidedAt;

    public AccessRequest() {
    }

    @jakarta.persistence.PrePersist
    protected void onSubmit() {
        if (this.submittedAt == null) {
            this.submittedAt = LocalDateTime.now();
        }
    }

    public Long getRequesterId() {
        return requesterId;
    }

    public void setRequesterId(Long requesterId) {
        this.requesterId = requesterId;
    }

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

    public RequestStatus getStatus() {
        return status;
    }

    public void setStatus(RequestStatus status) {
        this.status = status;
    }

    public Long getCurrentApproverId() {
        return currentApproverId;
    }

    public void setCurrentApproverId(Long currentApproverId) {
        this.currentApproverId = currentApproverId;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public LocalDateTime getDecidedAt() {
        return decidedAt;
    }

    public void setDecidedAt(LocalDateTime decidedAt) {
        this.decidedAt = decidedAt;
    }
}
