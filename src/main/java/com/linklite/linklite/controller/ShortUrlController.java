
package com.linklite.linklite.controller;

import com.linklite.linklite.dto.ShortenUrlRequest;
import com.linklite.linklite.dto.ShortenUrlResponse;
import com.linklite.linklite.entity.ShortUrl;
import com.linklite.linklite.service.QrCodeService;
import com.linklite.linklite.service.ShortUrlService;

import jakarta.validation.Valid;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/urls")
public class ShortUrlController {

    private final ShortUrlService shortUrlService;
    private final QrCodeService qrCodeService;

    @Value("${app.base-url}")
    private String baseUrl;

    public ShortUrlController(
            ShortUrlService shortUrlService,
            QrCodeService qrCodeService) {

        this.shortUrlService = shortUrlService;
        this.qrCodeService = qrCodeService;
    }

    // Create shortened URL with optional custom code and QR code
    @PostMapping("/shorten")
    public ResponseEntity<ShortenUrlResponse> shortenUrl(
            @Valid @RequestBody ShortenUrlRequest request) {

        // Generate shortened URL using custom code or random code
        ShortUrl shortUrlEntity = shortUrlService.shortenUrl(
                request.getOriginalUrl(),
                request.getCustomCode()
        );

        // Construct shortened URL
        String shortUrl =
                baseUrl + "/" + shortUrlEntity.getShortCode();

        // Generate QR code
        String qrCode =
                qrCodeService.generateQrCode(shortUrl);

        // Prepare response
        ShortenUrlResponse response = new ShortenUrlResponse(
                shortUrlEntity.getId(),
                shortUrlEntity.getOriginalUrl(),
                shortUrlEntity.getShortCode(),
                shortUrl,
                shortUrlEntity.getClickCount(),
                shortUrlEntity.getCreatedAt(),
                "data:image/png;base64," + qrCode
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Get all shortened URLs
    @GetMapping
    public ResponseEntity<List<ShortenUrlResponse>> getAllUrls() {

        List<ShortenUrlResponse> responses =
                shortUrlService.getAllUrls()
                        .stream()
                        .map(url -> new ShortenUrlResponse(
                                url.getId(),
                                url.getOriginalUrl(),
                                url.getShortCode(),
                                baseUrl + "/" + url.getShortCode(),
                                url.getClickCount(),
                                url.getCreatedAt(),
                                null
                        ))
                        .toList();

        return ResponseEntity.ok(responses);
    }

    // Generate QR code for an existing shortened URL
    @GetMapping("/{code}/qr")
    public ResponseEntity<String> getQrCode(
            @PathVariable String code) {

        // Find existing shortened URL
        ShortUrl shortUrl =
                shortUrlService.getShortUrlByCode(code);

        // Construct shortened URL
        String shortUrlValue =
                baseUrl + "/" + shortUrl.getShortCode();

        // Generate QR code
        String qrCode =
                qrCodeService.generateQrCode(shortUrlValue);

        return ResponseEntity.ok(
                "data:image/png;base64," + qrCode
        );
    }
}
