package com.twitterclone.service;

import com.twitterclone.dto.PostDtos.PostResponse;
import com.twitterclone.entity.Post;
import com.twitterclone.entity.User;
import com.twitterclone.repository.PostRepository;
import com.twitterclone.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final UserRepository userRepository;

    @Transactional
    public Post createPost(User author, String content) {
        Post post = Post.builder().author(author).content(content).build();
        return postRepository.save(post);
    }

    public Page<Post> getGlobalFeed(Pageable pageable) {
        return postRepository.findAllByOrderByCreatedAtDesc(pageable);
    }

    public Page<Post> getFollowingFeed(User currentUser, Pageable pageable) {
        List<User> authors = new ArrayList<>(currentUser.getFollowing());
        authors.add(currentUser);
        return postRepository.findFeedForAuthors(authors, pageable);
    }

    public Page<Post> getUserPosts(User user, Pageable pageable) {
        return postRepository.findByAuthorOrderByCreatedAtDesc(user, pageable);
    }

    @Transactional
    public void likePost(User user, Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));
        post.getLikedBy().add(user);
        postRepository.save(post);
    }

    @Transactional
    public void unlikePost(User user, Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));
        post.getLikedBy().remove(user);
        postRepository.save(post);
    }

    @Transactional
    public void deletePost(User user, Long postId) {
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Post not found"));
        boolean isOwner = post.getAuthor().getId().equals(user.getId());
        boolean isAdmin = user.getRole().name().equals("ADMIN");
        if (!isOwner && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed to delete this post");
        }
        postRepository.delete(post);
    }

    public PostResponse toPostResponse(Post post, User currentUser) {
        return PostResponse.builder()
                .id(post.getId())
                .content(post.getContent())
                .createdAt(post.getCreatedAt())
                .authorId(post.getAuthor().getId())
                .authorUsername(post.getAuthor().getUsername())
                .authorDisplayName(post.getAuthor().getDisplayName())
                .authorAvatarColor(post.getAuthor().getAvatarColor())
                .likeCount(post.getLikedBy().size())
                .likedByCurrentUser(currentUser != null && post.getLikedBy().contains(currentUser))
                .build();
    }
}
