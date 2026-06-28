package com.learnflow.controller;

import com.learnflow.entity.User;
import com.learnflow.repository.CourseRepository;
import com.learnflow.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final UserService userService;
    private final CourseRepository courseRepository;
    private final FileUploadService fileUploadService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Long> userStats = userService.getStats();
        Map<String, Object> stats = Map.of(
            "totalUsers",        userStats.get("totalUsers"),
            "totalStudents",     userStats.get("totalStudents"),
            "totalInstructors",  userStats.get("totalInstructors"),
            "totalCourses",      courseRepository.count(),
            "publishedCourses",  courseRepository.countByIsPublishedTrue()
        );
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PatchMapping("/users/{id}/toggle")
    public ResponseEntity<?> toggleUser(@PathVariable Long id) {
        userService.toggleUserStatus(id);
        return ResponseEntity.ok(Map.of("message", "User status updated"));
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<?> changeRole(
        @PathVariable Long id,
        @RequestBody Map<String, String> body
    ) {
        userService.changeUserRole(id, body.get("role"));
        return ResponseEntity.ok(Map.of("message", "Role updated"));
    }
}