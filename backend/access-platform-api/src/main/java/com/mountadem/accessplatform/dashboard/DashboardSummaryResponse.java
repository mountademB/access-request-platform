package com.mountadem.accessplatform.dashboard;

public class DashboardSummaryResponse {

    private long totalRequests;
    private long pendingRequests;
    private long underReviewRequests;
    private long approvedRequests;
    private long rejectedRequests;
    private long revokedRequests;
    private long cancelledRequests;

    public long getTotalRequests() {
        return totalRequests;
    }

    public void setTotalRequests(long totalRequests) {
        this.totalRequests = totalRequests;
    }

    public long getPendingRequests() {
        return pendingRequests;
    }

    public void setPendingRequests(long pendingRequests) {
        this.pendingRequests = pendingRequests;
    }

    public long getUnderReviewRequests() {
        return underReviewRequests;
    }

    public void setUnderReviewRequests(long underReviewRequests) {
        this.underReviewRequests = underReviewRequests;
    }

    public long getApprovedRequests() {
        return approvedRequests;
    }

    public void setApprovedRequests(long approvedRequests) {
        this.approvedRequests = approvedRequests;
    }

    public long getRejectedRequests() {
        return rejectedRequests;
    }

    public void setRejectedRequests(long rejectedRequests) {
        this.rejectedRequests = rejectedRequests;
    }

    public long getRevokedRequests() {
        return revokedRequests;
    }

    public void setRevokedRequests(long revokedRequests) {
        this.revokedRequests = revokedRequests;
    }

    public long getCancelledRequests() {
        return cancelledRequests;
    }

    public void setCancelledRequests(long cancelledRequests) {
        this.cancelledRequests = cancelledRequests;
    }
}
