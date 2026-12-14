CREATE TABLE `matches` (
	`key` text PRIMARY KEY NOT NULL,
	`phase` text NOT NULL,
	`timer` text NOT NULL,
	`field_data` text NOT NULL,
	`red_score` text NOT NULL,
	`blue_score` text NOT NULL,
	`red_robots` text NOT NULL,
	`blue_robots` text NOT NULL,
	`red_mini_bots` text NOT NULL,
	`blue_mini_bots` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `robots` (
	`number` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` integer,
	`card` integer,
	`RP` integer,
	`allianceNumber` integer
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`sessionID` text PRIMARY KEY NOT NULL,
	`issued_time` integer NOT NULL
);
