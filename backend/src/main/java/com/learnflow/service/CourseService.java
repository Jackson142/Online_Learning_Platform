package com.learnflow.service;

import com.learnflow.dto.*;
import com.learnflow.entity.*;
import com.learnflow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CourseService {
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final LessonRepository lessonRepository;
    private final ReviewRepository reviewRepository;
    private final ProgressRepository progressRepository;

    public Page<CourseDto> getPublishedCourses(String keyword, String category, String level,
                                                int page, int size, String sort) {
        Pageable pageable = PageRequest.of(page, size,
            sort.equals("rating") ? Sort.by("rating").descending() :
            sort.equals("newest") ? Sort.by("createdAt").descending() :
            Sort.by("totalEnrollments").descending());

        Page<Course> courses;
        if (keyword != null && !keyword.isEmpty()) {
            courses = courseRepository.searchCourses(keyword, pageable);
        } else if (category != null && !category.isEmpty()) {
            courses = courseRepository.findByIsPublishedTrueAndCategory(category, pageable);
        } else if (level != null && !level.isEmpty()) {
            courses = courseRepository.findByIsPublishedTrueAndLevel(level, pageable);
        } else {
            courses = courseRepository.findByIsPublishedTrue(pageable);
        }
        return courses.map(c -> toCourseDto(c, null, false));
    }

    public CourseDto getCourseById(Long id, Long userId) {
        Course course = courseRepository.findById(id).orElseThrow();
        boolean enrolled = false;
        if (userId != null) {
            User user = userRepository.findById(userId).orElse(null);
            enrolled = user != null && user.getEnrolledCourses() != null &&
                user.getEnrolledCourses().stream().anyMatch(c -> c.getId().equals(id));
        }
        return toCourseDto(course, userId, enrolled);
    }

    @Transactional
    public CourseDto createCourse(CourseDto dto, Long instructorId) {
        User instructor = userRepository.findById(instructorId).orElseThrow();
        Course course = Course.builder()
            .title(dto.getTitle())
            .description(dto.getDescription())
            .shortDescription(dto.getShortDescription())
            .thumbnail(dto.getThumbnail())
            .category(dto.getCategory())
            .level(dto.getLevel())
            .language(dto.getLanguage() != null ? dto.getLanguage() : "English")
            .durationHours(dto.getDurationHours())
            .price(dto.getPrice())
            .isFree(dto.isFree())
            .isPublished(dto.isPublished())
            .requirements(dto.getRequirements())
            .whatYouLearn(dto.getWhatYouLearn())
            .instructor(instructor)
            .rating(0.0)
            .totalRatings(0)
            .totalEnrollments(0)
            .build();
        return toCourseDto(courseRepository.save(course), instructorId, false);
    }

    @Transactional
    public CourseDto updateCourse(Long id, CourseDto dto, Long userId) {
        Course course = courseRepository.findById(id).orElseThrow();
        course.setTitle(dto.getTitle());
        course.setDescription(dto.getDescription());
        course.setShortDescription(dto.getShortDescription());
        course.setCategory(dto.getCategory());
        course.setLevel(dto.getLevel());
        course.setDurationHours(dto.getDurationHours());
        course.setPrice(dto.getPrice());
        course.setFree(dto.isFree());
        course.setPublished(dto.isPublished());
        course.setRequirements(dto.getRequirements());
        course.setWhatYouLearn(dto.getWhatYouLearn());
        if (dto.getThumbnail() != null) course.setThumbnail(dto.getThumbnail());
        return toCourseDto(courseRepository.save(course), userId, false);
    }

    @Transactional
    public void enrollCourse(Long courseId, Long userId) {
        Course course = courseRepository.findById(courseId).orElseThrow();
        User user = userRepository.findById(userId).orElseThrow();
        if (user.getEnrolledCourses().stream().noneMatch(c -> c.getId().equals(courseId))) {
            user.getEnrolledCourses().add(course);
            course.setTotalEnrollments(course.getTotalEnrollments() + 1);
            userRepository.save(user);
            courseRepository.save(course);
        }
    }

    public List<CourseDto> getEnrolledCourses(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();
        return user.getEnrolledCourses().stream()
            .map(c -> toCourseDto(c, userId, true))
            .collect(Collectors.toList());
    }

    public List<String> getCategories() {
        return courseRepository.findAllCategories();
    }

    public List<CourseDto> getInstructorCourses(Long instructorId) {
        User instructor = userRepository.findById(instructorId).orElseThrow();
        return courseRepository.findByInstructor(instructor).stream()
            .map(c -> toCourseDto(c, instructorId, false))
            .collect(Collectors.toList());
    }

    @Transactional
    public void deleteCourse(Long courseId) {
        courseRepository.deleteById(courseId);
    }

    private CourseDto toCourseDto(Course course, Long userId, boolean enrolled) {
        List<LessonDto> lessons = null;
        if (course.getLessons() != null) {
            lessons = course.getLessons().stream().map(l -> {
                boolean completed = false;
                if (userId != null) {
                    completed = progressRepository.findByUserIdAndLessonId(userId, l.getId())
                        .map(Progress::isCompleted).orElse(false);
                }
                return LessonDto.builder()
                    .id(l.getId())
                    .title(l.getTitle())
                    .content(l.getContent())
                    .videoUrl(l.getVideoUrl())
                    .orderIndex(l.getOrderIndex())
                    .durationMinutes(l.getDurationMinutes())
                    .isFreePreview(l.isFreePreview())
                    .completed(completed)
                    .build();
            }).collect(Collectors.toList());
        }

        CourseDto.InstructorInfo instructorInfo = null;
        if (course.getInstructor() != null) {
            User inst = course.getInstructor();
            instructorInfo = new CourseDto.InstructorInfo(
                inst.getId(), inst.getFirstName(), inst.getLastName(),
                inst.getProfilePicture(), inst.getBio());
        }

        return CourseDto.builder()
            .id(course.getId())
            .title(course.getTitle())
            .description(course.getDescription())
            .shortDescription(course.getShortDescription())
            .thumbnail(course.getThumbnail())
            .category(course.getCategory())
            .level(course.getLevel())
            .language(course.getLanguage())
            .durationHours(course.getDurationHours())
            .price(course.getPrice())
            .isFree(course.isFree())
            .isPublished(course.isPublished())
            .rating(course.getRating())
            .totalRatings(course.getTotalRatings())
            .totalEnrollments(course.getTotalEnrollments())
            .requirements(course.getRequirements())
            .whatYouLearn(course.getWhatYouLearn())
            .instructor(instructorInfo)
            .lessons(lessons)
            .createdAt(course.getCreatedAt())
            .enrolled(enrolled)
            .build();
    }
}
