package com.university.repository;

import com.university.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByStudentNumberIgnoreCase(String studentNumber);

    boolean existsByDepartmentId(Long departmentId);
}
