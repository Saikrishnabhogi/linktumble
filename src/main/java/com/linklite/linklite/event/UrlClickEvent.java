
package com.linklite.linklite.event;

import java.time.LocalDateTime;

public record UrlClickEvent(
        String shortCode,
        LocalDateTime clickedAt
) {
}
