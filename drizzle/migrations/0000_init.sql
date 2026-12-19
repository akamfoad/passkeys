CREATE TABLE `Authenticator` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` integer NOT NULL,
	`name` text,
	`credentialID` text NOT NULL,
	`credentialPublicKey` blob NOT NULL,
	`counter` integer NOT NULL,
	`createdAt` integer NOT NULL,
	`lastUsedAt` integer,
	`credentialDeviceType` text NOT NULL,
	`credentialBackedUp` integer NOT NULL,
	`transports` text,
	FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `Authenticator_credentialID_unique` ON `Authenticator` (`credentialID`);--> statement-breakpoint
CREATE TABLE `ForgetPassword` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`verificationCode` text NOT NULL,
	`email` text NOT NULL,
	`isVerified` integer DEFAULT false NOT NULL,
	`createdAt` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `User` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`firstName` text NOT NULL,
	`lastName` text NOT NULL,
	`password` text NOT NULL,
	`email` text NOT NULL,
	`verificationCode` text,
	`isVerified` integer DEFAULT false NOT NULL,
	`currentChallenge` text,
	`otp_enabled` integer DEFAULT false NOT NULL,
	`otp_verified` integer DEFAULT false NOT NULL,
	`otp_hex` text,
	`otp_auth_url` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `User_email_unique` ON `User` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `User_verificationCode_unique` ON `User` (`verificationCode`);--> statement-breakpoint
CREATE UNIQUE INDEX `User_currentChallenge_unique` ON `User` (`currentChallenge`);