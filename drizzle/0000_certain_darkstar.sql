CREATE TABLE `duel_rooms` (
	`id` text PRIMARY KEY NOT NULL,
	`host` text NOT NULL,
	`guest` text,
	`tag` integer NOT NULL,
	`expires` integer NOT NULL,
	`offer` text,
	`answer` text,
	`left` text,
	`right` text,
	`leftSeq` integer DEFAULT 0 NOT NULL,
	`rightSeq` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX `rooms_expiry` ON `duel_rooms` (`expires`);