package com.twitterclone.controller;

import com.twitterclone.dto.PostDtos.*;
import com.twitterclone.entity.Post;
import com.twitterclone.entity.User;
import com.twitterclone.security.CurrentUserProvider;
import com.twitterclone.service.PostService;
import com.twitterclone.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final UserService userService;
    private final CurrentUserProvider currentUserProvider;

    @PostMapping
    public ResponseEntity<PostResponse> create(@Valid @RequestBody CreatePostRequest request) {
        User me = currentUserProvider.requireCurrentUser();
        Post post = postService.createPost(me, request.getContent());
        return ResponseEntity.ok(postService.toPostResponse(post, me));
    }

    @GetMapping("/feed")
    public ResponseEntity<List<PostResponse>> globalFeed(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Optional<User> me = currentUserProvider.getCurrentUser();
        Pageable pageable = PageRequest.of(page, size);
        Page<Post> posts = postService.getGlobalFeed(pageable);
        List<PostResponse> response = posts.map(p -> postService.toPostResponse(p, me.orElse(null))).getContent();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/following-feed")
    public ResponseEntity<List<PostResponse>> followingFeed(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        User me = currentUserProvider.requireCurrentUser();
        Pageable pageable = PageRequest.of(page, size);
        Page<Post> posts = postService.getFollowingFeed(me, pageable);
        List<PostResponse> response = posts.map(p -> postService.toPostResponse(p, me)).getContent();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<List<PostResponse>> userPosts(
            @PathVariable String username,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Optional<User> me = currentUserProvider.getCurrentUser();
        User author = userService.getByUsername(username);
        Pageable pageable = PageRequest.of(page, size);
        Page<Post> posts = postService.getUserPosts(author, pageable);
        List<PostResponse> response = posts.map(p -> postService.toPostResponse(p, me.orElse(null))).getContent();
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/like")
    public ResponseEntity<Void> like(@PathVariable Long id) {
        User me = currentUserProvider.requireCurrentUser();
        postService.likePost(me, id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/like")
    public ResponseEntity<Void> unlike(@PathVariable Long id) {
        User me = currentUserProvider.requireCurrentUser();
        postService.unlikePost(me, id);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        User me = currentUserProvider.requireCurrentUser();
        postService.deletePost(me, id);
        return ResponseEntity.ok().build();
    }
}
