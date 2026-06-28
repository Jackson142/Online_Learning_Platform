package com.learnflow.controller;

import com.learnflow.dto.LessonDto;
import com.learnflow.entity.*;
import com.learnflow.repository.*;
import com.learnflow.service.FileUploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/lessons")
@RequiredArgsConstructor
public class LessonController {
    private final LessonRepository lessonRepository;
    private final CourseRepository courseRepository;
    private final ProgressRepository progressRepository;
    private final UserRepository userRepository;
    private final FileUploadService fileUploadService;

    @PostMapping("/course/{courseId}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<LessonDto> addLesson(@PathVariable Long courseId,
                                               @RequestBody LessonDto dto) {
        Course course = courseRepository.findById(courseId).orElseThrow();
        Lesson lesson = Lesson.builder()
            .title(dto.getTitle())
            .content(dto.getContent())
            .videoUrl(dto.getVideoUrl())
            .orderIndex(dto.getOrderIndex())
            .durationMinutes(dto.getDurationMinutes())
            .isFreePreview(dto.isFreePreview())
            .course(course)
            .build();
        lessonRepository.save(lesson);
        return ResponseEntity.ok(toLessonDto(lesson));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<LessonDto> updateLesson(@PathVariable Long id, @RequestBody LessonDto dto) {
        Lesson lesson = lessonRepository.findById(id).orElseThrow();
        lesson.setTitle(dto.getTitle());
        lesson.setContent(dto.getContent());
        lesson.setVideoUrl(dto.getVideoUrl());
        lesson.setOrderIndex(dto.getOrderIndex());
        lesson.setDurationMinutes(dto.getDurationMinutes());
        lesson.setFreePreview(dto.isFreePreview());
        return ResponseEntity.ok(toLessonDto(lessonRepository.save(lesson)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<?> deleteLesson(@PathVariable Long id) {
        lessonRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Lesson deleted"));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<?> markComplete(@PathVariable Long id,
                                          @AuthenticationPrincipal UserDetails userDetails) {
        Lesson lesson = lessonRepository.findById(id).orElseThrow();
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        progressRepository.findByUserIdAndLessonId(user.getId(), id).ifPresentOrElse(
            p -> { p.setCompleted(true); p.setCompletedAt(LocalDateTime.now()); progressRepository.save(p); },
            () -> progressRepository.save(Progress.builder()
                .user(user).lesson(lesson).course(lesson.getCourse())
                .completed(true).completedAt(LocalDateTime.now()).build())
        );
        return ResponseEntity.ok(Map.of("message", "Lesson marked complete"));
    }

    @PostMapping("/upload/video")
    @PreAuthorize("hasAnyRole('INSTRUCTOR','ADMIN')")
    public ResponseEntity<Map<String, String>> uploadVideo(@RequestParam("file") MultipartFile file) throws Exception {
        String url = fileUploadService.uploadFile(file, "videos");
        return ResponseEntity.ok(Map.of("url", url));
    }

    private LessonDto toLessonDto(Lesson l) {
        return LessonDto.builder().id(l.getId()).title(l.getTitle()).content(l.getContent())
            .videoUrl(l.getVideoUrl()).orderIndex(l.getOrderIndex())
            .durationMinutes(l.getDurationMinutes()).isFreePreview(l.isFreePreview()).build();
    }
}
