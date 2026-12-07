
package com.linklite.linklite.controller;

import com.linklite.linklite.entity.ShortUrl;
import com.linklite.linklite.service.ShortUrlService;
import com.linklite.linklite.kafka.UrlClickProducer;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
public class RedirectController {

    private final ShortUrlService shortUrlService;
    private final UrlClickProducer urlClickProducer;

    public RedirectController(
            ShortUrlService shortUrlService,
            UrlClickProducer urlClickProducer) {

        this.shortUrlService = shortUrlService;
        this.urlClickProducer = urlClickProducer;
    }

    // Redirect to original URL
    @GetMapping("/{code}")
    public ResponseEntity<Void> redirectUrl(
            @PathVariable("code") String code) {

        // Find URL using short code
        ShortUrl shortUrl =
                shortUrlService.getShortUrlByCode(code);

        // Publish click event to Kafka
        urlClickProducer.sendClickEvent(code);

        // Redirect to original URL
        HttpHeaders headers = new HttpHeaders();

        headers.setLocation(
                URI.create(shortUrl.getOriginalUrl())
        );

        return new ResponseEntity<>(
                headers,
                HttpStatus.FOUND
        );
    }
}
