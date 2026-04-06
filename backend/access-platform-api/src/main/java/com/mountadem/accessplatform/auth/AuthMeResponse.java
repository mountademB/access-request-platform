package com.mountadem.accessplatform.auth;

public class AuthMeResponse {
    private Long id;
    private String email;
    private String firstName;
    private String lastName;
    private String role;
    private String department;

    public AuthMeResponse(Long id, String email, String firstName, String lastName, String role, String department) {
        this.id = id;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
        this.department = department;
    }

    public Long getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getRole() {
        return role;
    }

    public String getDepartment() {
        return department;
    }
}
