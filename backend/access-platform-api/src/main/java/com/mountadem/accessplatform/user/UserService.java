package com.mountadem.accessplatform.user;

import com.mountadem.accessplatform.auth.AuthenticatedUserService;
import com.mountadem.accessplatform.common.enums.UserStatus;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public UserService(UserRepository userRepository, AuthenticatedUserService authenticatedUserService) {
        this.userRepository = userRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    public List<User> getAll() {
        return userRepository.findAll();
    }

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    public User update(Long id, UpdateUserRequest request) {
        requireAdmin();

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        if (request.getFirstName() != null) {
            user.setFirstName(request.getFirstName().trim());
        }

        if (request.getLastName() != null) {
            user.setLastName(request.getLastName().trim());
        }

        if (request.getDepartment() != null) {
            user.setDepartment(request.getDepartment().trim());
        }

        if (request.getManagerId() != null) {
            if (request.getManagerId().equals(id)) {
                throw new RuntimeException("A user cannot be their own manager.");
            }

            userRepository.findById(request.getManagerId())
                    .orElseThrow(() -> new RuntimeException("Manager not found with id: " + request.getManagerId()));

            user.setManagerId(request.getManagerId());
        }

        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            user.setStatus(UserStatus.valueOf(request.getStatus().trim().toUpperCase()));
        }

        return userRepository.save(user);
    }

    public User activate(Long id) {
        requireAdmin();

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        user.setStatus(UserStatus.ACTIVE);
        return userRepository.save(user);
    }

    public User deactivate(Long id) {
        requireAdmin();

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        user.setStatus(UserStatus.INACTIVE);
        return userRepository.save(user);
    }

    private void requireAdmin() {
        User currentUser = authenticatedUserService.getCurrentUser();
        if (currentUser == null) {
            throw new RuntimeException("No authenticated user.");
        }
        if (!currentUser.getEmail().contains("admin")) {
            throw new RuntimeException("Only an admin can manage users.");
        }
    }
}
