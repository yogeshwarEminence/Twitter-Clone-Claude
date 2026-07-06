package com.twitterclone.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class PostDtos {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreatePostRequest {
        @NotBlank
        @Size(max = 280)
        private String content;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PostResponse {
        private Long id;
        private String content;
        private LocalDateTime createdAt;
        private Long authorId;
        private String authorUsername;
        private String authorDisplayName;
        private String authorAvatarColor;
        private long likeCount;
        private boolean likedByCurrentUser;
    }
}
