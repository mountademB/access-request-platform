package com.mountadem.accessplatform.notification;

import com.mountadem.accessplatform.auth.AuthenticatedUserService;
import com.mountadem.accessplatform.user.User;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public NotificationService(
            NotificationRepository notificationRepository,
            AuthenticatedUserService authenticatedUserService
    ) {
        this.notificationRepository = notificationRepository;
        this.authenticatedUserService = authenticatedUserService;
    }

    public Notification createNotification(Long userId, String title, String message) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRead(false);
        return notificationRepository.save(notification);
    }

    public List<Notification> getMyNotifications() {
        User currentUser = authenticatedUserService.getCurrentUser();
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(currentUser.getId());
    }

    public Notification markAsRead(Long notificationId) {
        User currentUser = authenticatedUserService.getCurrentUser();

        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + notificationId));

        if (!notification.getUserId().equals(currentUser.getId())) {
            throw new RuntimeException("You cannot update another user's notification.");
        }

        notification.setRead(true);
        return notificationRepository.save(notification);
    }
}
