CREATE TABLE `league_players` (
 `uid` text PRIMARY KEY NOT NULL,
 `alias` text NOT NULL,
 `rating` integer DEFAULT 1000 NOT NULL,
 `wins` integer DEFAULT 0 NOT NULL,
 `losses` integer DEFAULT 0 NOT NULL,
 `streak` integer DEFAULT 0 NOT NULL,
 `best` integer DEFAULT 0 NOT NULL,
 `cool` integer DEFAULT 0 NOT NULL,
 `hero` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `league_alias` ON `league_players` (`alias`);
--> statement-breakpoint
CREATE INDEX `league_top` ON `league_players` (`rating`,`wins`);
--> statement-breakpoint
CREATE TABLE `league_queue` (
 `uid` text PRIMARY KEY NOT NULL,
 `ticket` text NOT NULL,
 `hero` text NOT NULL,
 `since` integer NOT NULL,
 `ping` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `league_ping` ON `league_queue` (`ping`);
--> statement-breakpoint
CREATE TABLE `league_games` (
 `id` text PRIMARY KEY NOT NULL,
 `a` text NOT NULL,
 `b` text NOT NULL,
 `key0` text NOT NULL,
 `key1` text NOT NULL,
 `hero0` text NOT NULL,
 `hero1` text NOT NULL,
 `rating0` integer NOT NULL,
 `rating1` integer NOT NULL,
 `created` integer NOT NULL,
 `state` integer DEFAULT 0 NOT NULL,
 `ping0` integer NOT NULL,
 `ping1` integer NOT NULL,
 `seq0` integer DEFAULT 0 NOT NULL,
 `seq1` integer DEFAULT 0 NOT NULL,
 `msg0` text,
 `msg1` text,
 `score0` integer,
 `score1` integer,
 `delta` integer,
 `nonce` text,
 `finished` integer
);
--> statement-breakpoint
CREATE INDEX `league_left` ON `league_games` (`a`,`state`,`finished`);
--> statement-breakpoint
CREATE INDEX `league_right` ON `league_games` (`b`,`state`,`finished`);
--> statement-breakpoint
CREATE INDEX `league_ttl` ON `league_games` (`state`,`finished`);
