-- CreateTable
CREATE TABLE IF NOT EXISTS "FavoriteLocation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavoriteLocation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "FavoriteLocation_userId_locationId_key" ON "FavoriteLocation"("userId", "locationId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "FavoriteLocation_userId_position_idx" ON "FavoriteLocation"("userId", "position");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FavoriteLocation_userId_fkey'
    ) THEN
        ALTER TABLE "FavoriteLocation"
            ADD CONSTRAINT "FavoriteLocation_userId_fkey"
            FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'FavoriteLocation_locationId_fkey'
    ) THEN
        ALTER TABLE "FavoriteLocation"
            ADD CONSTRAINT "FavoriteLocation_locationId_fkey"
            FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
