package com.mountadem.accessplatform.dashboard;

import com.mountadem.accessplatform.accessrequest.AccessRequestRepository;
import com.mountadem.accessplatform.common.enums.RequestStatus;
import org.springframework.stereotype.Service;

@Service
public class DashboardService {

    private final AccessRequestRepository accessRequestRepository;

    public DashboardService(AccessRequestRepository accessRequestRepository) {
        this.accessRequestRepository = accessRequestRepository;
    }

    public DashboardSummaryResponse getSummary() {
        DashboardSummaryResponse response = new DashboardSummaryResponse();

        response.setTotalRequests(accessRequestRepository.count());
        response.setPendingRequests(accessRequestRepository.findByStatus(RequestStatus.PENDING).size());
        response.setUnderReviewRequests(accessRequestRepository.findByStatus(RequestStatus.UNDER_REVIEW).size());
        response.setApprovedRequests(accessRequestRepository.findByStatus(RequestStatus.APPROVED).size());
        response.setRejectedRequests(accessRequestRepository.findByStatus(RequestStatus.REJECTED).size());
        response.setRevokedRequests(accessRequestRepository.findByStatus(RequestStatus.REVOKED).size());
        response.setCancelledRequests(accessRequestRepository.findByStatus(RequestStatus.CANCELLED).size());

        return response;
    }
}
