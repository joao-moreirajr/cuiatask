CREATE TABLE `conversation` (
	`id` integer PRIMARY KEY NOT NULL,
	`wa_phone` text NOT NULL,
	`created_at` text DEFAULT 'now',
	`updated_at` text DEFAULT 'now'
);
--> statement-breakpoint
CREATE TABLE `deputy_cache` (
	`id` integer PRIMARY KEY NOT NULL,
	`deputy_id` integer NOT NULL,
	`json` text NOT NULL,
	`updated_at` text DEFAULT 'now'
);
--> statement-breakpoint
CREATE UNIQUE INDEX `deputy_cache_deputy_id_unique` ON `deputy_cache` (`deputy_id`);--> statement-breakpoint
CREATE TABLE `message` (
	`id` integer PRIMARY KEY NOT NULL,
	`conversation_id` integer,
	`direction` text NOT NULL,
	`text` text NOT NULL,
	`json` text,
	`created_at` text DEFAULT 'now',
	FOREIGN KEY (`conversation_id`) REFERENCES `conversation`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `query_log` (
	`id` integer PRIMARY KEY NOT NULL,
	`conversation_id` integer,
	`intent` text NOT NULL,
	`entities_json` text,
	`tool` text NOT NULL,
	`duration_ms` integer,
	`created_at` text DEFAULT 'now',
	FOREIGN KEY (`conversation_id`) REFERENCES `conversation`(`id`) ON UPDATE no action ON DELETE no action
);
