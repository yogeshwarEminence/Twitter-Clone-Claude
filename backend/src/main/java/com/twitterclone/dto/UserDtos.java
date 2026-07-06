package com.twitterclone.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class UserDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserResponse {
        private Long id;
        private String username;
        private String email;
        private String displayName;
        private String bio;
        private String avatarColor;
        private String role;
        private LocalDateTime createdAt;
        private long followerCount;
        private long followingCount;
        private long postCount;
        private boolean isFollowedByCurrentUser;
    }
}
