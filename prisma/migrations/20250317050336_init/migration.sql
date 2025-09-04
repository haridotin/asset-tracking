-- CreateEnum
CREATE TYPE "PlaceType" AS ENUM ('HRACK', 'VRACK');

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'USER');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "user_name" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "partIdTable" INTEGER NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssetTypes" (
    "id" SERIAL NOT NULL,
    "asset_type" TEXT NOT NULL,

    CONSTRAINT "AssetTypes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" SERIAL NOT NULL,
    "asset_name" TEXT NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartNumer" (
    "id" SERIAL NOT NULL,
    "part_number" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "storage" TEXT NOT NULL,
    "manufacture" TEXT NOT NULL,
    "vendor" TEXT NOT NULL,
    "assetId" INTEGER NOT NULL,

    CONSTRAINT "PartNumer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Location" (
    "id" SERIAL NOT NULL,
    "place_type" "PlaceType" NOT NULL,
    "place_id" TEXT NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PartNumberId" (
    "id" SERIAL NOT NULL,
    "part_id" TEXT NOT NULL,
    "assetId" INTEGER NOT NULL,
    "partNumberId" INTEGER NOT NULL,
    "location_id" INTEGER NOT NULL,

    CONSTRAINT "PartNumberId_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_AssetToAssetTypes" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_AssetToAssetTypes_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Location_place_id_key" ON "Location"("place_id");

-- CreateIndex
CREATE UNIQUE INDEX "PartNumberId_part_id_key" ON "PartNumberId"("part_id");

-- CreateIndex
CREATE INDEX "_AssetToAssetTypes_B_index" ON "_AssetToAssetTypes"("B");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_partIdTable_fkey" FOREIGN KEY ("partIdTable") REFERENCES "PartNumberId"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartNumer" ADD CONSTRAINT "PartNumer_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartNumberId" ADD CONSTRAINT "PartNumberId_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartNumberId" ADD CONSTRAINT "PartNumberId_partNumberId_fkey" FOREIGN KEY ("partNumberId") REFERENCES "PartNumer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PartNumberId" ADD CONSTRAINT "PartNumberId_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AssetToAssetTypes" ADD CONSTRAINT "_AssetToAssetTypes_A_fkey" FOREIGN KEY ("A") REFERENCES "Asset"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AssetToAssetTypes" ADD CONSTRAINT "_AssetToAssetTypes_B_fkey" FOREIGN KEY ("B") REFERENCES "AssetTypes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
