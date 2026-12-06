package com.university.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class CourseRequest {
    private String name;
    private String code;
    private String description;
    private Integer credits;
    private Long professorId;
}
