package com.twitterclone.service;

import com.twitterclone.dto.UserDtos.UserResponse;
import com.twitterclone.entity.User;
import com.twitterclone.repository.PostRepository;
import com.twitterclone.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PostRepository postRepository;

    public User getByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    public UserResponse toUserResponse(User user, User currentUser) {
        long followerCount = userRepository.findAll().stream()
                .filter(u -> u.getFollowing().contains(user)).count();
        long followingCount = user.getFollowing().size();
        long postCount = postRepository.countByAuthor(user);
        boolean followed = currentUser != null && currentUser.getFollowing().contains(user);

        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .displayName(user.getDisplayName())
                .bio(user.getBio())
                .avatarColor(user.getAvatarColor())
                .role(user.getRole().name())
                .createdAt(user.getCreatedAt())
                .followerCount(followerCount)
                .followingCount(followingCount)
                .postCount(postCount)
                .isFollowedByCurrentUser(followed)
                .build();
    }

    @Transactional
    public void follow(User currentUser, String targetUsername) {
        User target = getByUsername(targetUsername);
        if (target.getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot follow yourself");
        }
        currentUser.getFollowing().add(target);
        userRepository.save(currentUser);
    }

    @Transactional
    public void unfollow(User currentUser, String targetUsername) {
        User target = getByUsername(targetUsername);
        currentUser.getFollowing().remove(target);
        userRepository.save(currentUser);
    }
}
