package com.mountadem.accessplatform.approval;

import jakarta.validation.constraints.Size;

public class DecisionRequest {

    @Size(max = 1000)
    private String comments;

    public String getComments() {
        return comments;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }
}
