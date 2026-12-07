package com.linklite.linklite;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@EnableJpaAuditing
@SpringBootApplication
public class LinkliteApplication {

	public static void main(String[] args) {
		SpringApplication.run(LinkliteApplication.class, args);
	}

}
