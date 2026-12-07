
package com.linklite.linklite.kafka;

import com.linklite.linklite.event.UrlClickEvent;
import com.linklite.linklite.service.ShortUrlService;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import tools.jackson.databind.json.JsonMapper;

@Service
public class UrlClickConsumer {

    private final ShortUrlService shortUrlService;
    private final JsonMapper jsonMapper;

    public UrlClickConsumer(
            ShortUrlService shortUrlService,
            JsonMapper jsonMapper) {
        this.shortUrlService = shortUrlService;
        this.jsonMapper = jsonMapper;
    }

    @KafkaListener(
            topics = "${app.kafka.topic.url-clicked}",
            groupId = "${spring.kafka.consumer.group-id}"
    )
    public void consumeClickEvent(String message) {

        try {
            UrlClickEvent event =
                    jsonMapper.readValue(message, UrlClickEvent.class);

            shortUrlService.incrementClickCount(event.shortCode());

            System.out.println(
                    "Click count updated for: " + event.shortCode()
            );

        } catch (Exception exception) {
            System.err.println(
                    "Failed to process click event: "
                            + exception.getMessage()
            );
            throw new IllegalStateException(
                    "Unable to process click event",
                    exception
            );
        }
    }
}
