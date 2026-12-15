-- AMP TRAVELS database schema (MySQL 8+ / MariaDB 10.5+)
-- Run with:  npm run db:init   (creates the database, tables, admin user and starter data)

CREATE TABLE IF NOT EXISTS admins (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email         VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS vehicles (
  id                  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name                VARCHAR(120) NOT NULL,
  model               VARCHAR(120) NOT NULL DEFAULT '',
  category            ENUM('Hatchback','Sedan','SUV','Luxury Cars','Tempo Traveller','Mini Bus','Bus') NOT NULL,
  seats               SMALLINT UNSIGNED NOT NULL,
  luggage_capacity    VARCHAR(80) NOT NULL DEFAULT '',
  ac                  TINYINT(1) NOT NULL DEFAULT 1,
  fuel_type           ENUM('Petrol','Diesel','CNG','Electric','Hybrid') NOT NULL DEFAULT 'Petrol',
  price_per_km        DECIMAL(8,2) NOT NULL,
  driver_charges      DECIMAL(8,2) NOT NULL DEFAULT 0,
  min_km              INT UNSIGNED NOT NULL DEFAULT 250,
  availability        ENUM('available','booked','maintenance') NOT NULL DEFAULT 'available',
  registration_number VARCHAR(30) NOT NULL DEFAULT '',
  features            JSON NULL,
  images              JSON NULL,
  description         TEXT NULL,
  featured            TINYINT(1) NOT NULL DEFAULT 0,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_vehicles_category (category),
  KEY idx_vehicles_availability (availability),
  KEY idx_vehicles_featured (featured)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS services (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title       VARCHAR(120) NOT NULL,
  description VARCHAR(500) NOT NULL,
  icon        VARCHAR(40) NOT NULL DEFAULT 'Car',
  sort_order  INT NOT NULL DEFAULT 0,
  active      TINYINT(1) NOT NULL DEFAULT 1,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_services_order (sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS bookings (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  vehicle_id      INT UNSIGNED NULL,
  vehicle_name    VARCHAR(150) NULL,
  customer_name   VARCHAR(100) NOT NULL,
  phone           VARCHAR(20) NOT NULL,
  pickup_location VARCHAR(200) NOT NULL,
  destination     VARCHAR(200) NOT NULL,
  travel_date     DATE NOT NULL,
  pickup_time     TIME NOT NULL,
  passengers      SMALLINT UNSIGNED NOT NULL,
  message         VARCHAR(1000) NULL,
  status          ENUM('new','contacted','confirmed','completed','cancelled') NOT NULL DEFAULT 'new',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_bookings_status (status),
  KEY idx_bookings_created (created_at),
  CONSTRAINT fk_bookings_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS contact_messages (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL,
  phone      VARCHAR(20) NOT NULL,
  email      VARCHAR(150) NULL,
  message    VARCHAR(2000) NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_messages_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS settings (
  setting_key   VARCHAR(60) NOT NULL,
  setting_value TEXT NULL,
  PRIMARY KEY (setting_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
