package com.learnflow.service;

import com.learnflow.dto.AuthResponse;
import com.learnflow.entity.User;
import com.learnflow.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email).orElseThrow();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id).orElseThrow();
    }

    @Transactional
    public AuthResponse updateProfile(Long userId, Map<String, String> updates) {
        User user = userRepository.findById(userId).orElseThrow();
        if (updates.containsKey("firstName")) user.setFirstName(updates.get("firstName"));
        if (updates.containsKey("lastName")) user.setLastName(updates.get("lastName"));
        if (updates.containsKey("bio")) user.setBio(updates.get("bio"));
        if (updates.containsKey("phone")) user.setPhone(updates.get("phone"));
        if (updates.containsKey("profilePicture")) user.setProfilePicture(updates.get("profilePicture"));
        if (updates.containsKey("password") && updates.get("password") != null && !updates.get("password").isEmpty()) {
            user.setPassword(passwordEncoder.encode(updates.get("password")));
        }
        userRepository.save(user);
        return AuthResponse.builder()
            .id(user.getId())
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .role(user.getRole().name())
            .profilePicture(user.getProfilePicture())
            .build();
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public void toggleUserStatus(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        user.setEnabled(!user.isEnabled());
        userRepository.save(user);
    }

    @Transactional
    public void changeUserRole(Long userId, String role) {
        User user = userRepository.findById(userId).orElseThrow();
        user.setRole(User.Role.valueOf(role.toUpperCase()));
        userRepository.save(user);
    }

    public Map<String, Long> getStats() {
        return Map.of(
            "totalUsers", userRepository.count(),
            "totalStudents", userRepository.countByRole(User.Role.STUDENT),
            "totalInstructors", userRepository.countByRole(User.Role.INSTRUCTOR)
        );
    }
}
