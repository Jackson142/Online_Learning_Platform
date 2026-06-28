package com.learnflow.repository;

import com.learnflow.entity.Progress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProgressRepository extends JpaRepository<Progress, Long> {
    List<Progress> findByUserIdAndCourseId(Long userId, Long courseId);
    Optional<Progress> findByUserIdAndLessonId(Long userId, Long lessonId);

    @Query("SELECT COUNT(p) FROM Progress p WHERE p.user.id = :userId AND p.course.id = :courseId AND p.completed = true")
    long countCompletedLessons(Long userId, Long courseId);

    @Query("SELECT COUNT(l) FROM Lesson l WHERE l.course.id = :courseId")
    long countTotalLessons(Long courseId);
}
