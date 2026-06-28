package com.learnflow.repository;

import com.learnflow.entity.Course;
import com.learnflow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    Page<Course> findByIsPublishedTrue(Pageable pageable);

    @Query("SELECT c FROM Course c WHERE c.isPublished = true AND " +
           "(LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.category) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Course> searchCourses(@Param("keyword") String keyword, Pageable pageable);

    Page<Course> findByIsPublishedTrueAndCategory(String category, Pageable pageable);
    Page<Course> findByIsPublishedTrueAndLevel(String level, Pageable pageable);
    List<Course> findByInstructor(User instructor);
    long countByIsPublishedTrue();

    @Query("SELECT DISTINCT c.category FROM Course c WHERE c.isPublished = true AND c.category IS NOT NULL")
    List<String> findAllCategories();
}
