package com.twitterclone.controller;

import com.twitterclone.dto.UserDtos.UserResponse;
import com.twitterclone.entity.User;
import com.twitterclone.repository.UserRepository;
import com.twitterclone.security.CurrentUserProvider;
import com.twitterclone.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final CurrentUserProvider currentUserProvider;

    @GetMapping("/me")
    public UserResponse me() {
        User me = currentUserProvider.requireCurrentUser();
        return userService.toUserResponse(me, me);
    }

    @GetMapping("/{username}")
    public UserResponse profile(@PathVariable String username) {
        Optional<User> me = currentUserProvider.getCurrentUser();
        User user = userService.getByUsername(username);
        return userService.toUserResponse(user, me.orElse(null));
    }

    @GetMapping("/search")
    public List<UserResponse> search(@RequestParam String q) {
        Optional<User> me = currentUserProvider.getCurrentUser();
        String needle = q.toLowerCase();
        return userRepository.findAll().stream()
                .filter(u -> u.getUsername().toLowerCase().contains(needle)
                        || (u.getDisplayName() != null && u.getDisplayName().toLowerCase().contains(needle)))
                .limit(20)
                .map(u -> userService.toUserResponse(u, me.orElse(null)))
                .toList();
    }

    @PostMapping("/{username}/follow")
    public void follow(@PathVariable String username) {
        User me = currentUserProvider.requireCurrentUser();
        userService.follow(me, username);
    }

    @DeleteMapping("/{username}/follow")
    public void unfollow(@PathVariable String username) {
        User me = currentUserProvider.requireCurrentUser();
        userService.unfollow(me, username);
    }
}
