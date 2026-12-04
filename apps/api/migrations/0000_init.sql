CREATE TABLE `axes` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`negative_label` text NOT NULL,
	`positive_label` text NOT NULL,
	`negative_code` text NOT NULL,
	`positive_code` text NOT NULL,
	`default_pole` text NOT NULL,
	`sort_order` integer NOT NULL,
	CONSTRAINT "axes_default_pole" CHECK("axes"."default_pole" in ('negative', 'positive'))
);
--> statement-breakpoint
CREATE TABLE `diagnoses` (
	`id` text PRIMARY KEY NOT NULL,
	`type_code` text NOT NULL,
	`sum_good` integer NOT NULL,
	`sum_knowledge` integer NOT NULL,
	`sum_society` integer NOT NULL,
	`sum_stance` integer NOT NULL,
	`count_good` integer NOT NULL,
	`count_knowledge` integer NOT NULL,
	`count_society` integer NOT NULL,
	`count_stance` integer NOT NULL,
	`philosopher_id` text NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`type_code`) REFERENCES `types`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`philosopher_id`) REFERENCES `philosophers`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `diagnoses_type_code` ON `diagnoses` (`type_code`);--> statement-breakpoint
CREATE TABLE `diagnosis_answers` (
	`diagnosis_id` text NOT NULL,
	`question_id` text NOT NULL,
	`value` integer NOT NULL,
	PRIMARY KEY(`diagnosis_id`, `question_id`),
	FOREIGN KEY (`diagnosis_id`) REFERENCES `diagnoses`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "diagnosis_answers_value" CHECK("diagnosis_answers"."value" between -3 and 3)
);
--> statement-breakpoint
CREATE TABLE `philosophers` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`school` text,
	`description` text NOT NULL,
	`quote` text NOT NULL,
	`image_key` text NOT NULL,
	`coord_good` integer NOT NULL,
	`coord_knowledge` integer NOT NULL,
	`coord_society` integer NOT NULL,
	`coord_stance` integer NOT NULL,
	`sort_order` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `questions` (
	`id` text PRIMARY KEY NOT NULL,
	`axis_id` text NOT NULL,
	`text` text NOT NULL,
	`reversed` integer NOT NULL,
	`is_tiebreaker` integer NOT NULL,
	`sort_order` integer NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	FOREIGN KEY (`axis_id`) REFERENCES `axes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `questions_active_sort` ON `questions` (`active`,`sort_order`);--> statement-breakpoint
CREATE UNIQUE INDEX `questions_one_active_tiebreaker` ON `questions` (`axis_id`) WHERE "questions"."is_tiebreaker" = 1 and "questions"."active" = 1;--> statement-breakpoint
CREATE TABLE `types` (
	`code` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`description` text NOT NULL,
	`sort_order` integer NOT NULL
);
