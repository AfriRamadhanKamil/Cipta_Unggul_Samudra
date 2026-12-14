CREATE TABLE `unit_categories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(60) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `sort_order` INTEGER UNSIGNED NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
    `deleted_at` TIMESTAMP(0) NULL,
    UNIQUE INDEX `idx_unit_categories_code`(`code`),
    INDEX `idx_unit_categories_deleted_at`(`deleted_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `unit_categories` (`code`, `name`, `sort_order`)
VALUES ('CRANE', 'Crane', 1), ('FORKLIFT', 'Forklift', 2);

ALTER TABLE `users`
    MODIFY `role` ENUM('SUPER_ADMIN', 'MANAGER', 'ADMIN') NOT NULL DEFAULT 'ADMIN';

ALTER TABLE `units`
    ADD COLUMN `category_id` BIGINT UNSIGNED NULL,
    ADD COLUMN `capacity_tons` DECIMAL(8, 2) NULL,
    ADD COLUMN `max_lift_height_m` DECIMAL(8, 2) NULL,
    ADD COLUMN `quantity` INTEGER UNSIGNED NOT NULL DEFAULT 1,
    ADD COLUMN `daily_price` DECIMAL(15, 2) NULL,
    ADD COLUMN `weekly_price` DECIMAL(15, 2) NULL,
    ADD COLUMN `monthly_price` DECIMAL(15, 2) NULL,
    ADD COLUMN `per_job_price` DECIMAL(15, 2) NULL;

UPDATE `units` AS `u`
JOIN `unit_categories` AS `c` ON `c`.`code` = `u`.`category`
SET `u`.`category_id` = `c`.`id`;

ALTER TABLE `units`
    DROP INDEX `idx_units_category_available`,
    DROP COLUMN `category`,
    MODIFY COLUMN `category_id` BIGINT UNSIGNED NOT NULL,
    ADD INDEX `idx_units_category_available`(`category_id`, `is_available`),
    ADD CONSTRAINT `fk_units_category_id`
        FOREIGN KEY (`category_id`) REFERENCES `unit_categories`(`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `orders`
    ADD COLUMN `scheduled_end_date` DATE NULL,
    ADD COLUMN `duration_type` VARCHAR(20) NULL,
    ADD COLUMN `duration_count` INTEGER UNSIGNED NOT NULL DEFAULT 1,
    ADD COLUMN `quantity` INTEGER UNSIGNED NOT NULL DEFAULT 1,
    ADD COLUMN `project_location` TEXT NULL,
    ADD COLUMN `project_latitude` DECIMAL(10, 7) NULL,
    ADD COLUMN `project_longitude` DECIMAL(10, 7) NULL,
    ADD COLUMN `distance_km` DECIMAL(10, 2) NULL,
    ADD COLUMN `rental_estimate` DECIMAL(15, 2) NULL,
    ADD COLUMN `towing_estimate` DECIMAL(15, 2) NULL,
    ADD INDEX `idx_orders_unit_schedule`(`unit_id`, `status`, `scheduled_date`, `scheduled_end_date`);

UPDATE `orders`
SET `scheduled_end_date` = `scheduled_date`
WHERE `scheduled_date` IS NOT NULL AND `scheduled_end_date` IS NULL;

CREATE TABLE `app_settings` (
    `key` VARCHAR(100) NOT NULL,
    `value` TEXT NOT NULL,
    `updated_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0) ON UPDATE CURRENT_TIMESTAMP(0),
    PRIMARY KEY (`key`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
