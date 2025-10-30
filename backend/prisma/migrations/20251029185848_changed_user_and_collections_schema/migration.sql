-- AlterTable
ALTER TABLE "Collection" ADD COLUMN     "isFavorite" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "dob" TEXT,
ADD COLUMN     "gender" TEXT,
ADD COLUMN     "interests" TEXT[],
ADD COLUMN     "lastName" TEXT,
ADD COLUMN     "name" TEXT,
ADD COLUMN     "otherInfo" TEXT,
ADD COLUMN     "phoneNo" TEXT;
