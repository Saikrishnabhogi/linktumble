
package com.linklite.linklite.service;

import com.linklite.linklite.entity.ShortUrl;
import com.linklite.linklite.exception.ShortUrlNotFoundException;
import com.linklite.linklite.repository.ShortUrlRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;

@Service
public class ShortUrlService {

    private final ShortUrlRepository shortUrlRepository;

    private static final String CHARACTERS =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    private static final int CODE_LENGTH = 6;

    private final SecureRandom secureRandom = new SecureRandom();

    public ShortUrlService(ShortUrlRepository shortUrlRepository) {
        this.shortUrlRepository = shortUrlRepository;
    }

    // Generate a unique random short code
    private String generateUniqueShortCode() {

        String shortCode;

        do {
            StringBuilder code = new StringBuilder();

            for (int i = 0; i < CODE_LENGTH; i++) {
                int index = secureRandom.nextInt(CHARACTERS.length());
                code.append(CHARACTERS.charAt(index));
            }

            shortCode = code.toString();

        } while (shortUrlRepository.findByShortCode(shortCode).isPresent());

        return shortCode;
    }

    // Shorten URL using random or custom code
    public ShortUrl shortenUrl(String originalUrl, String customCode) {

        String shortCode;

        if (customCode == null || customCode.isBlank()) {

            shortCode = generateUniqueShortCode();

        } else {

            shortCode = customCode.trim().toLowerCase(Locale.ROOT);

            if (shortUrlRepository.findByShortCode(shortCode).isPresent()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "This custom short code is already taken"
                );
            }
        }

        ShortUrl shortUrl = new ShortUrl();

        shortUrl.setOriginalUrl(originalUrl);
        shortUrl.setShortCode(shortCode);
        shortUrl.setClickCount(0L);

        return shortUrlRepository.save(shortUrl);
    }

    // Find URL using short code
    public ShortUrl getShortUrlByCode(String shortCode) {

        return shortUrlRepository.findByShortCode(shortCode)
                .orElseThrow(() ->
                        new ShortUrlNotFoundException("Short URL not found")
                );
    }

    // Increment click count
    public void incrementClickCount(String shortCode) {

        ShortUrl shortUrl = getShortUrlByCode(shortCode);

        shortUrl.setClickCount(shortUrl.getClickCount() + 1);

        shortUrlRepository.save(shortUrl);
    }

    // Get all shortened URLs
    public List<ShortUrl> getAllUrls() {

        return shortUrlRepository.findAll();
    }
}
