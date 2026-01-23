-- AlterTable
ALTER TABLE `posts` ADD COLUMN `is_deleted` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `is_public` BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX `posts_is_deleted_idx` ON `posts`(`is_deleted`);

-- CreateIndex
CREATE INDEX `posts_is_public_idx` ON `posts`(`is_public`);
