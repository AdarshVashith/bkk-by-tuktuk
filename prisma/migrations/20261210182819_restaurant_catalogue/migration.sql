-- CreateTable
CREATE TABLE "Restaurant" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sourceOrder" INTEGER NOT NULL,
    "nameEnglish" TEXT NOT NULL,
    "nameThai" TEXT NOT NULL,
    "catalogueCode" TEXT,
    "awardYearBe" INTEGER,
    "province" TEXT,
    "provinceThai" TEXT,
    "venueType" TEXT NOT NULL,
    "cuisines" TEXT[],
    "branch" TEXT,
    "address" TEXT,
    "phone" TEXT,
    "dishesEnglish" TEXT[],
    "dishesThai" TEXT[],
    "openingDays" TEXT,
    "openingHours" TEXT,
    "priceRange" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "qualityFlags" TEXT[],
    "searchText" TEXT NOT NULL,
    "sourceFields" JSONB NOT NULL,

    CONSTRAINT "Restaurant_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Restaurant_slug_key" ON "Restaurant"("slug");

-- CreateIndex
CREATE INDEX "Restaurant_province_idx" ON "Restaurant"("province");

-- CreateIndex
CREATE INDEX "Restaurant_awardYearBe_idx" ON "Restaurant"("awardYearBe");

-- CreateIndex
CREATE INDEX "Restaurant_sourceOrder_idx" ON "Restaurant"("sourceOrder");
