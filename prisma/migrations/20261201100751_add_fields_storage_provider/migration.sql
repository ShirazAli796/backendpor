-- AlterTable
ALTER TABLE "documents" ADD COLUMN     "storageKey" TEXT,
ADD COLUMN     "storageProvider" TEXT NOT NULL DEFAULT 'local';
