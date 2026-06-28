package com.learnflow.controller;

import com.learnflow.dto.AuthResponse;
import com.learnflow.entity.User;
import com.learnflow.repository.UserRepository;
import com.learnflow.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final UserRepository userRepository;
    private final FileUploadService fileUploadService;

    @GetMapping("/me")
    public ResponseEntity<User> getMe(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(userService.getUserByEmail(userDetails.getUsername()));
    }

    @PutMapping("/me")
    public ResponseEntity<AuthResponse> updateMe(@AuthenticationPrincipal UserDetails userDetails,
                                                  @RequestBody Map<String, String> updates) {
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(userService.updateProfile(user.getId(), updates));
    }

    @PostMapping("/me/avatar")
    public ResponseEntity<Map<String, String>> uploadAvatar(
        @AuthenticationPrincipal UserDetails userDetails,
        @RequestParam("file") MultipartFile file) throws Exception {
        String url = fileUploadService.uploadFile(file, "avatars");
        User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        userService.updateProfile(user.getId(), Map.of("profilePicture", url));
        return ResponseEntity.ok(Map.of("url", url));
    }
}
