package com.learnflow.dto;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class LessonDto {
    private Long id;
    private String title;
    private String content;
    private String videoUrl;
    private String resourceUrl;
    private Integer orderIndex;
    private Integer durationMinutes;
    private boolean isFreePreview;
    private boolean completed;
}
