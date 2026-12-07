
package com.linklite.linklite.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ShortenUrlRequest {

    @NotBlank(message = "Original URL is required")
    private String originalUrl;

    @Pattern(
            regexp = "^[a-zA-Z0-9_-]{3,20}$",
            message = "Custom code must be 3-20 characters and contain only letters, numbers, hyphens or underscores"
    )
    private String customCode;
}
