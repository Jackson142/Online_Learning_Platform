package com.learnflow.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class CourseDto {
    private Long id;
    private String title;
    private String description;
    private String shortDescription;
    private String thumbnail;
    private String category;
    private String level;
    private String language;
    private Integer durationHours;
    private BigDecimal price;
    private boolean isFree;
    private boolean isPublished;
    private Double rating;
    private Integer totalRatings;
    private Integer totalEnrollments;
    private String requirements;
    private String whatYouLearn;
    private InstructorInfo instructor;
    private List<LessonDto> lessons;
    private LocalDateTime createdAt;
    private boolean enrolled;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class InstructorInfo {
        private Long id;
        private String firstName;
        private String lastName;
        private String profilePicture;
        private String bio;
    }
}
