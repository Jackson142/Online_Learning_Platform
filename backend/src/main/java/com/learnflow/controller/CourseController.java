package com.learnflow.controller;

import com.learnflow.dto.*;
import com.learnflow.entity.User;
import com.learnflow.repository.UserRepository;
import com.learnflow.service.CourseService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
public class CourseController {

    private final CourseService courseService;
    private final UserRepository userRepository;

    // ── Public ───────────────────────────────────────────────────────────────

    @GetMapping("/public")
    public ResponseEntity<Page<CourseDto>> getPublicCourses(
        @RequestParam(defaultValue = "") String keyword,
        @RequestParam(defaultValue = "") String category,
        @RequestParam(defaultValue = "") String level,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "9") int size,
        @RequestParam(defaultValue = "popular") String sort
    ) {
        return ResponseEntity.ok(
            courseService.getPublishedCourses(keyword, category, level, page, size, sort)
        );
    }

    @GetMapping("/public/{id}")
    public ResponseEntity<CourseDto> getCourse(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(courseService.getCourseById(id, getUserId(userDetails)));
    }

    @GetMapping("/public/categories")
    public ResponseEntity<List<String>> getCategories() {
        return ResponseEntity.ok(courseService.getCategories());
    }

    // ── Student ───────────────────────────────────────────────────────────────

    @PostMapping("/enroll/{courseId}")
    public ResponseEntity<?> enroll(
        @PathVariable Long courseId,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        courseService.enrollCourse(courseId, getUserId(userDetails));
        return ResponseEntity.ok(Map.of("message", "Enrolled successfully"));
    }

    @GetMapping("/my-courses")
    public ResponseEntity<List<CourseDto>> getMyCourses(
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(courseService.getEnrolledCourses(getUserId(userDetails)));
    }

    // ── Instructor / Admin ────────────────────────────────────────────────────

    @GetMapping("/instructor/my-courses")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<List<CourseDto>> getInstructorCourses(
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(courseService.getInstructorCourses(getUserId(userDetails)));
    }

    @PostMapping("/instructor/create")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<CourseDto> createCourse(
        @RequestBody CourseDto dto,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(courseService.createCourse(dto, getUserId(userDetails)));
    }

    @PutMapping("/instructor/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<CourseDto> updateCourse(
        @PathVariable Long id,
        @RequestBody CourseDto dto,
        @AuthenticationPrincipal UserDetails userDetails
    ) {
        return ResponseEntity.ok(courseService.updateCourse(id, dto, getUserId(userDetails)));
    }

    @DeleteMapping("/instructor/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.ok(Map.of("message", "Course deleted"));
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private Long getUserId(UserDetails userDetails) {
        if (userDetails == null) return null;
        return userRepository.findByEmail(userDetails.getUsername())
            .map(User::getId)
            .orElse(null);
    }
}