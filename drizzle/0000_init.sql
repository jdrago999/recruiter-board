CREATE TABLE `contacts` (
	`id` text PRIMARY KEY NOT NULL,
	`first_name` text NOT NULL,
	`last_name` text NOT NULL,
	`email` text,
	`linkedin_url` text NOT NULL,
	`company` text NOT NULL,
	`position` text NOT NULL,
	`connected_on` text NOT NULL,
	`profile` text,
	`is_sample` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `contacts_linkedin_url_unique` ON `contacts` (`linkedin_url`);--> statement-breakpoint
CREATE TABLE `employers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`industry` text NOT NULL,
	`location` text NOT NULL,
	`careers_url` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `matches` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`role_id` text NOT NULL,
	`contact_id` text NOT NULL,
	`score` integer NOT NULL,
	`criteria` text NOT NULL,
	`evidence` text NOT NULL,
	`highlights` text NOT NULL,
	`explanation` text,
	FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`contact_id`) REFERENCES `contacts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `matches_role_contact_idx` ON `matches` (`role_id`,`contact_id`);--> statement-breakpoint
CREATE INDEX `matches_role_score_idx` ON `matches` (`role_id`,`score`);--> statement-breakpoint
CREATE TABLE `roles` (
	`id` text PRIMARY KEY NOT NULL,
	`employer_id` text NOT NULL,
	`external_id` text NOT NULL,
	`url` text NOT NULL,
	`title` text NOT NULL,
	`department` text NOT NULL,
	`location` text NOT NULL,
	`salary` text,
	`posted_on` text NOT NULL,
	`closed_on` text,
	`requirements` text NOT NULL,
	`description` text NOT NULL,
	FOREIGN KEY (`employer_id`) REFERENCES `employers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `roles_employer_external_idx` ON `roles` (`employer_id`,`external_id`);