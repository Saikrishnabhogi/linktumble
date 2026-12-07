
package com.linklite.linklite.kafka;

import com.linklite.linklite.event.UrlClickEvent;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@Service
public class UrlClickProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final JsonMapper jsonMapper;

    @Value("${app.kafka.topic.url-clicked}")
    private String topicName;

    public UrlClickProducer(
            KafkaTemplate<String, String> kafkaTemplate,
            JsonMapper jsonMapper) {

        this.kafkaTemplate = kafkaTemplate;
        this.jsonMapper = jsonMapper;
    }

    public void sendClickEvent(String shortCode) {

        UrlClickEvent event = new UrlClickEvent(
                shortCode,
                java.time.LocalDateTime.now()
        );

        try {
            String message = jsonMapper.writeValueAsString(event);

            kafkaTemplate.send(topicName, shortCode, message)
                    .whenComplete((result, exception) -> {

                        if (exception != null) {
                            System.err.println(
                                    "Failed to publish click event: "
                                            + exception.getMessage()
                            );
                        } else {
                            System.out.println(
                                    "Click event published successfully: "
                                            + shortCode
                            );
                        }
                    });

        } catch (JacksonException exception) {
            throw new IllegalStateException(
                    "Unable to serialize click event",
                    exception
            );
        }
    }
}
