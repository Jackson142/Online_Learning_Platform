package com.learnflow.controller;

import com.learnflow.service.FileUploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

/**
 * Shared upload endpoints accessible to both INSTRUCTOR and ADMIN roles.
 * Keeps /api/admin/** restricted to ADMIN only, but allows instructors
 * to upload course assets (thumbnails, videos) via this controller.
 */
@RestController
@RequestMapping("/api/upload")
@RequiredArgsConstructor
public class UploadController {

    private final FileUploadService fileUploadService;

    @PostMapping("/thumbnail")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    public ResponseEntity<Map<String, String>> uploadThumbnail(
            @RequestParam("file") MultipartFile file) throws Exception {
        String url = fileUploadService.uploadFile(file, "thumbnails");
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping("/video")
    @PreAuthorize("hasAnyRole('INSTRUCTOR', 'ADMIN')")
    public ResponseEntity<Map<String, String>> uploadVideo(
            @RequestParam("file") MultipartFile file) throws Exception {
        String url = fileUploadService.uploadFile(file, "videos");
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping("/avatar")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, String>> uploadAvatar(
            @RequestParam("file") MultipartFile file) throws Exception {
        String url = fileUploadService.uploadFile(file, "avatars");
        return ResponseEntity.ok(Map.of("url", url));
    }
}
