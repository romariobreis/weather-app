-- CreateTable
CREATE TABLE IF NOT EXISTS "SearchEntry" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "searchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SearchEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "SearchEntry_userId_locationId_key" ON "SearchEntry"("userId", "locationId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "SearchEntry_userId_searchedAt_idx" ON "SearchEntry"("userId", "searchedAt");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'SearchEntry_userId_fkey'
    ) THEN
        ALTER TABLE "SearchEntry"
        ADD CONSTRAINT "SearchEntry_userId_fkey"
        FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'SearchEntry_locationId_fkey'
    ) THEN
        ALTER TABLE "SearchEntry"
        ADD CONSTRAINT "SearchEntry_locationId_fkey"
        FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
