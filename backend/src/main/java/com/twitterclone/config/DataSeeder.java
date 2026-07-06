package com.twitterclone.config;

import com.twitterclone.entity.Post;
import com.twitterclone.entity.Role;
import com.twitterclone.entity.User;
import com.twitterclone.repository.PostRepository;
import com.twitterclone.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled}")
    private boolean seedEnabled;

    @Value("${app.seed.user-count}")
    private int userCount;

    private final Random random = new Random(42);

    private static final String[] FIRST_NAMES = {
            "Alex","Jordan","Taylor","Morgan","Casey","Riley","Jamie","Avery","Quinn","Cameron",
            "Sam","Drew","Reese","Skyler","Rowan","Emerson","Finley","Hayden","Kendall","Peyton",
            "Aria","Nora","Leo","Milo","Ivy","Luna","Ezra","Ruby","Kai","Zoe",
            "Mia","Liam","Noah","Ava","Sofia","Ethan","Isla","Owen","Chloe","Mason",
            "Nina","Theo","Lara","Felix","Wren","Iris","Arlo","June","Silas","Vera"
    };
    private static final String[] LAST_NAMES = {
            "Rivera","Chen","Patel","Kim","Nguyen","Garcia","Müller","Rossi","Kowalski","Andersson",
            "Silva","Tanaka","Okafor","Haddad","Novak","Petrov","Suzuki","Lindqvist","Costa","Ferreira",
            "Bergström","Dubois","Fischer","Moreau","Sato","Wang","Lee","Park","Ibrahim","Hassan",
            "Johansson","Martins","Larsen","Klein","Schmidt","Rodrigues","Yamamoto","Adeyemi","Osei","Choi"
    };
    private static final String[] BIOS = {
            "Building things one commit at a time.",
            "Coffee first, code second.",
            "Thoughts are my own. Retweets are chaos.",
            "Exploring the intersection of design and code.",
            "Just here for the memes and the discourse.",
            "Trying to make the internet a little kinder.",
            "Full-time dreamer, part-time realist.",
            "Sharing what I learn as I learn it.",
            "Views expressed here may age poorly.",
            "Currently obsessed with side projects."
    };
    private static final String[] POST_TEMPLATES = {
            "Just shipped a new feature — small win, big relief. 🚀",
            "Does anyone else debug better after a walk outside?",
            "Hot take: tabs vs spaces doesn't matter as much as naming things well.",
            "Reading through old code I wrote a year ago... we've all grown.",
            "Coffee count today: too many to admit.",
            "Working on something new, can't wait to share it soon.",
            "Sometimes the best fix is deleting code, not adding it.",
            "Weekend plans: side project and nothing else.",
            "Learned something new today about databases, humbling experience.",
            "Unpopular opinion: meetings that could be messages are the real bug.",
            "Finally fixed that bug that's been haunting me for a week.",
            "Deploy on a Friday? Living dangerously.",
            "Trying out a new framework this week, thoughts pending.",
            "Sometimes you just need to rubber duck it out loud.",
            "Nothing like a clean git history to start the day.",
            "Refactoring is basically archaeology for code.",
            "Two cups of coffee and a clear roadmap. Let's go.",
            "The best part of the job is still solving puzzles.",
            "Documentation update day. Riveting stuff, honestly.",
            "Late night thought: good software is mostly good naming."
    };

    @Override
    public void run(String... args) {
        if (!seedEnabled) return;
        if (userRepository.count() > 0) return; // already seeded

        // --- Admin account ---
        User admin = User.builder()
                .username("admin")
                .email("admin@twitterclone.dev")
                .password(passwordEncoder.encode("Admin@123"))
                .displayName("Admin")
                .bio("Platform administrator.")
                .avatarColor("#0F1419")
                .role(Role.ADMIN)
                .build();
        userRepository.save(admin);

        // --- 100 regular users ---
        List<User> users = new ArrayList<>();
        String[] palette = {"#1D9BF0", "#F91880", "#00BA7C", "#FFAD1F", "#7856FF", "#F4212E"};

        for (int i = 1; i <= userCount; i++) {
            String first = FIRST_NAMES[random.nextInt(FIRST_NAMES.length)];
            String last = LAST_NAMES[random.nextInt(LAST_NAMES.length)];
            String username = (first + last + i).toLowerCase();
            User user = User.builder()
                    .username(username)
                    .email(username + "@example.com")
                    .password(passwordEncoder.encode("Password123"))
                    .displayName(first + " " + last)
                    .bio(BIOS[random.nextInt(BIOS.length)])
                    .avatarColor(palette[random.nextInt(palette.length)])
                    .role(Role.USER)
                    .build();
            users.add(user);
        }
        userRepository.saveAll(users);

        // --- Random follow graph (each user follows 3-12 others) ---
        for (User user : users) {
            int followCount = 3 + random.nextInt(10);
            for (int j = 0; j < followCount; j++) {
                User target = users.get(random.nextInt(users.size()));
                if (!target.getId().equals(user.getId())) {
                    user.getFollowing().add(target);
                }
            }
            // everyone follows admin, admin has an audience
            user.getFollowing().add(admin);
        }
        userRepository.saveAll(users);

        // --- Sample posts (1-5 per user) ---
        List<Post> posts = new ArrayList<>();
        for (User user : users) {
            int postCount = 1 + random.nextInt(5);
            for (int p = 0; p < postCount; p++) {
                String content = POST_TEMPLATES[random.nextInt(POST_TEMPLATES.length)];
                posts.add(Post.builder().author(user).content(content).build());
            }
        }
        // admin posts a welcome message
        posts.add(Post.builder().author(admin)
                .content("Welcome to Twitter Clone! This account has admin privileges.")
                .build());
        postRepository.saveAll(posts);

        // --- Random likes ---
        List<Post> savedPosts = postRepository.findAll();
        for (Post post : savedPosts) {
            int likeCount = random.nextInt(15);
            for (int l = 0; l < likeCount; l++) {
                User liker = users.get(random.nextInt(users.size()));
                post.getLikedBy().add(liker);
            }
        }
        postRepository.saveAll(savedPosts);

        System.out.println("=========================================");
        System.out.println("Seed complete: " + userCount + " users + 1 admin created.");
        System.out.println("Admin login -> username: admin / password: Admin@123");
        System.out.println("Sample user password for all seeded users: Password123");
        System.out.println("=========================================");
    }
}
