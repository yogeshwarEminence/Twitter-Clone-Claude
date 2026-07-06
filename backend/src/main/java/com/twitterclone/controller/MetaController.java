package com.twitterclone.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/meta")
public class MetaController {

    @Value("${app.branch.name}")
    private String branchName;

    @GetMapping("/info")
    public Map<String, Object> info() {
        return Map.of(
                "branch", branchName,
                "service", "twitter-clone-backend"
        );
    }
}
