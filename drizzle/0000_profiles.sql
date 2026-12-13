CREATE TABLE profiles (
  owner TEXT PRIMARY KEY NOT NULL,
  revision TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE profile_parts (
  owner TEXT NOT NULL,
  part INTEGER NOT NULL,
  payload BLOB NOT NULL,
  PRIMARY KEY (owner, part)
);
