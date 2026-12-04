ALTER TABLE "Profile" ADD COLUMN "username" TEXT;
ALTER TABLE "Profile" ADD COLUMN "passwordHash" TEXT;
CREATE UNIQUE INDEX "Profile_username_key" ON "Profile"("username");
CREATE TABLE "Session" (
    "tokenHash" TEXT NOT NULL PRIMARY KEY,
    "profileId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Session_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Session_profileId_idx" ON "Session"("profileId");
