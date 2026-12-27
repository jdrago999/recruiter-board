CREATE TABLE `added_requirements` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`role_id` text NOT NULL,
	`label` text NOT NULL,
	`note` text,
	`must_have` integer NOT NULL,
	FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `added_requirements_role_idx` ON `added_requirements` (`role_id`);--> statement-breakpoint
CREATE TABLE `requirement_checks` (
	`requirement_id` integer NOT NULL,
	`contact_id` text NOT NULL,
	`probability` real NOT NULL,
	PRIMARY KEY(`requirement_id`, `contact_id`),
	FOREIGN KEY (`requirement_id`) REFERENCES `added_requirements`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`contact_id`) REFERENCES `contacts`(`id`) ON UPDATE no action ON DELETE cascade
);
