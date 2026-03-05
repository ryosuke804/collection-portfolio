CREATE TABLE `cards` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`set_name` text DEFAULT '' NOT NULL,
	`card_number` text DEFAULT '' NOT NULL,
	`rarity` text DEFAULT '' NOT NULL,
	`image_url` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `holdings` (
	`id` text PRIMARY KEY NOT NULL,
	`card_id` text NOT NULL,
	`condition` text DEFAULT '良品' NOT NULL,
	`quantity` integer DEFAULT 1 NOT NULL,
	`purchase_price` integer NOT NULL,
	`purchase_date` text NOT NULL,
	`note` text DEFAULT '',
	FOREIGN KEY (`card_id`) REFERENCES `cards`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `price_history` (
	`id` text PRIMARY KEY NOT NULL,
	`card_id` text NOT NULL,
	`price` integer NOT NULL,
	`source` text DEFAULT 'manual' NOT NULL,
	`fetched_at` text NOT NULL,
	FOREIGN KEY (`card_id`) REFERENCES `cards`(`id`) ON UPDATE no action ON DELETE cascade
);
