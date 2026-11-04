-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: attendance_system
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `attendance_system`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `attendance_system` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `attendance_system`;

--
-- Table structure for table `announcements`
--

DROP TABLE IF EXISTS `announcements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `announcements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `message` text NOT NULL,
  `audience` varchar(50) DEFAULT 'ALL',
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `announcements_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `announcements`
--

LOCK TABLES `announcements` WRITE;
/*!40000 ALTER TABLE `announcements` DISABLE KEYS */;
INSERT INTO `announcements` VALUES (1,'noitife','meethe hr team  all emplouess ameeting d is cinducted  to mee t oe by one  for the attendqnce issue','ALL',NULL,NULL,'ACTIVE',1,'2026-10-22 06:37:26','2026-10-22 06:37:26');
/*!40000 ALTER TABLE `announcements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `attendance_date` date NOT NULL,
  `check_in` varchar(50) DEFAULT NULL,
  `check_out` varchar(50) DEFAULT NULL,
  `break_in` varchar(50) DEFAULT NULL,
  `break_out` varchar(50) DEFAULT NULL,
  `working_hours` varchar(30) DEFAULT NULL,
  `overtime_hours` decimal(5,2) DEFAULT '0.00',
  `status` varchar(30) DEFAULT 'Present',
  `attendance_method` varchar(30) DEFAULT 'manual',
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `remarks` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_employee_attendance_date` (`employee_id`,`attendance_date`),
  UNIQUE KEY `attendance_employee_id_attendance_date` (`employee_id`,`attendance_date`),
  KEY `attendance_attendance_date` (`attendance_date`),
  KEY `attendance_status` (`status`),
  KEY `attendance_attendance_method` (`attendance_method`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (1,3,'2026-09-27','09:05:00 AM','06:10:00 PM',NULL,NULL,'8h 05m',0.00,'Present','gps',NULL,NULL,NULL,'2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,2,'2026-10-22','12:09:16 PM','--',NULL,NULL,'In Progress',0.00,'Late','pin_keypad',NULL,NULL,NULL,'2026-10-22 06:39:16','2026-10-22 06:39:16');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance_corrections`
--

DROP TABLE IF EXISTS `attendance_corrections`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance_corrections` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `attendance_id` int DEFAULT NULL,
  `attendance_date` date NOT NULL,
  `requested_check_in` varchar(50) DEFAULT NULL,
  `requested_check_out` varchar(50) DEFAULT NULL,
  `reason` text NOT NULL,
  `status` varchar(20) DEFAULT 'PENDING',
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `admin_remarks` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `reviewed_by` (`reviewed_by`),
  KEY `attendance_corrections_employee_id` (`employee_id`),
  KEY `attendance_corrections_status` (`status`),
  KEY `attendance_corrections_attendance_id` (`attendance_id`),
  CONSTRAINT `attendance_corrections_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `attendance_corrections_ibfk_2` FOREIGN KEY (`attendance_id`) REFERENCES `attendance` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `attendance_corrections_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance_corrections`
--

LOCK TABLES `attendance_corrections` WRITE;
/*!40000 ALTER TABLE `attendance_corrections` DISABLE KEYS */;
/*!40000 ALTER TABLE `attendance_corrections` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance_logs`
--

DROP TABLE IF EXISTS `attendance_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `attendance_id` int DEFAULT NULL,
  `employee_id` int NOT NULL,
  `action` varchar(50) NOT NULL,
  `attendance_method` varchar(30) DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `device_information` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `attendance_logs_employee_id` (`employee_id`),
  KEY `attendance_logs_attendance_id` (`attendance_id`),
  KEY `attendance_logs_created_at` (`created_at`),
  CONSTRAINT `attendance_logs_ibfk_1` FOREIGN KEY (`attendance_id`) REFERENCES `attendance` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `attendance_logs_ibfk_2` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance_logs`
--

LOCK TABLES `attendance_logs` WRITE;
/*!40000 ALTER TABLE `attendance_logs` DISABLE KEYS */;
INSERT INTO `attendance_logs` VALUES (1,2,2,'check_in','pin_keypad',NULL,NULL,'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36','2026-10-22 06:39:16');
/*!40000 ALTER TABLE `attendance_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `user_name` varchar(100) DEFAULT NULL,
  `action` varchar(50) NOT NULL,
  `module` varchar(50) NOT NULL,
  `description` text,
  `ip_address` varchar(50) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `audit_logs_user_id` (`user_id`),
  KEY `audit_logs_module` (`module`),
  KEY `audit_logs_created_at` (`created_at`),
  CONSTRAINT `audit_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,1,'Super Administrator','UPDATE_PROFILE','PROFILE','User \'Super Administrator\' updated their personal profile details','::1','2026-09-27 17:03:49'),(2,2,'Alex Rivera','MARK_ATTENDANCE','ATTENDANCE','Checked in via PIN_KEYPAD at 12:09:16 PM (Status: Late)','127.0.0.1','2026-10-22 06:39:16');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `branches`
--

DROP TABLE IF EXISTS `branches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `branches` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) NOT NULL,
  `address` text NOT NULL,
  `city` varchar(50) DEFAULT NULL,
  `latitude` decimal(10,7) NOT NULL DEFAULT '23.0225050',
  `longitude` decimal(10,7) NOT NULL DEFAULT '72.5713621',
  `geofence_radius` int DEFAULT '250',
  `manager_id` int DEFAULT NULL,
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `branches`
--

LOCK TABLES `branches` WRITE;
/*!40000 ALTER TABLE `branches` DISABLE KEYS */;
INSERT INTO `branches` VALUES (1,'Ahmedabad Headquarters','BR-AHM-01','SG Highway, Bodakdev','Ahmedabad',23.0338000,72.5126000,300,NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,'Mumbai Tech Park','BR-MUM-02','BKC, Bandra East','Mumbai',19.0657000,72.8687000,350,NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(3,'Bengaluru Innovation Center','BR-BLR-03','Outer Ring Road, Bellandur','Bengaluru',12.9352000,77.6946000,400,NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59');
/*!40000 ALTER TABLE `branches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) DEFAULT NULL,
  `description` text,
  `manager_id` int DEFAULT NULL,
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'Engineering','ENG','Software Engineering & Cloud Architecture',NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,'Human Resources','HRD','People Ops, Recruitment & Payroll',NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(3,'Product & Design','PRD','UI/UX Design, Strategy & Research',NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(4,'Sales & Marketing','SLS','Enterprise Sales and Growth Marketing',NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(5,'Finance','FIN','Corporate Finance & Payroll',NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `designations`
--

DROP TABLE IF EXISTS `designations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `designations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text,
  `department_id` int DEFAULT NULL,
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  KEY `department_id` (`department_id`),
  CONSTRAINT `designations_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `designations`
--

LOCK TABLES `designations` WRITE;
/*!40000 ALTER TABLE `designations` DISABLE KEYS */;
INSERT INTO `designations` VALUES (1,'Lead Architect','Technical & System Architecture Lead',1,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,'Senior Fullstack Engineer','Frontend & Backend Development',1,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(3,'HR Operations Manager','HR Administration & Employee Relations',2,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(4,'Senior Product Designer','Design Systems & UI/UX',3,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(5,'Sales Account Executive','Enterprise Sales',4,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59');
/*!40000 ALTER TABLE `designations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employee_documents`
--

DROP TABLE IF EXISTS `employee_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employee_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `document_name` varchar(150) NOT NULL,
  `document_type` varchar(50) DEFAULT 'ID_PROOF',
  `file_path` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `employee_documents_employee_id` (`employee_id`),
  CONSTRAINT `employee_documents_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employee_documents`
--

LOCK TABLES `employee_documents` WRITE;
/*!40000 ALTER TABLE `employee_documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `employee_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `employees`
--

DROP TABLE IF EXISTS `employees`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `employees` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_code` varchar(30) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text,
  `date_of_birth` date DEFAULT NULL,
  `joining_date` date NOT NULL,
  `department_id` int DEFAULT NULL,
  `designation_id` int DEFAULT NULL,
  `branch_id` int DEFAULT NULL,
  `shift_id` int DEFAULT NULL,
  `manager_id` int DEFAULT NULL,
  `employment_type` varchar(30) DEFAULT 'Full-Time',
  `salary` decimal(12,2) DEFAULT '50000.00',
  `emergency_contact` varchar(100) DEFAULT NULL,
  `photo` varchar(255) DEFAULT NULL,
  `rfid_card_number` varchar(50) DEFAULT NULL,
  `attendance_pin` varchar(10) DEFAULT '1234',
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `employee_code` (`employee_code`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `rfid_card_number` (`rfid_card_number`),
  KEY `employees_employee_code` (`employee_code`),
  KEY `employees_email` (`email`),
  KEY `employees_department_id` (`department_id`),
  KEY `employees_branch_id` (`branch_id`),
  KEY `employees_designation_id` (`designation_id`),
  KEY `employees_shift_id` (`shift_id`),
  KEY `employees_status` (`status`),
  CONSTRAINT `employees_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `employees_ibfk_2` FOREIGN KEY (`designation_id`) REFERENCES `designations` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `employees_ibfk_3` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `employees_ibfk_4` FOREIGN KEY (`shift_id`) REFERENCES `shifts` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `employees`
--

LOCK TABLES `employees` WRITE;
/*!40000 ALTER TABLE `employees` DISABLE KEYS */;
INSERT INTO `employees` VALUES (1,'EMP-1001','Super','Administrator','admin@hrm.com','+91 9876543210','101 Corporate Suites, Ahmedabad',NULL,'2023-01-01',2,3,1,1,NULL,'Full-Time',95000.00,'+91 9123456780',NULL,NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 17:03:49'),(2,'EMP-1002','Alex','Rivera','alex@hrm.com','+91 9876543211','204 Green Valley, Ahmedabad',NULL,'2023-03-15',1,2,1,1,NULL,'Full-Time',75000.00,NULL,NULL,'RFID-98472-X','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(3,'EMP-1003','Priya','Sharma','priya@hrm.com','+91 9876543212','302 Sunset Blvd, Mumbai',NULL,'2023-06-01',3,4,2,1,NULL,'Full-Time',70000.00,NULL,NULL,'RFID-11234-Y','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(4,'EMP-1004','John','Doe','hr@example.com','+1 555 019 2831','42 Main St, Tech City',NULL,'2021-01-10',2,3,1,1,NULL,'Full-Time',85000.00,NULL,NULL,NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(5,'EMP-1005','Alex','Johnson','emp@example.com','+1 555 019 9942','77 Silicon Way, Innovation Hub',NULL,'2022-03-01',1,2,1,1,NULL,'Full-Time',78000.00,NULL,NULL,NULL,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(6,'EMP-1006','Google','Member','user_0196@gmail.com','+1 555 019 9000',NULL,NULL,'2026-10-22',1,1,1,1,NULL,'Full-Time',90000.00,NULL,'https://ui-avatars.com/api/?name=G&background=00B8B0&color=041421',NULL,'ACTIVE','2026-10-22 07:17:30','2026-10-22 07:17:30');
/*!40000 ALTER TABLE `employees` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `holidays`
--

DROP TABLE IF EXISTS `holidays`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `holidays` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `holiday_date` date NOT NULL,
  `day` varchar(20) DEFAULT NULL,
  `day_name` varchar(30) DEFAULT NULL,
  `month` varchar(20) DEFAULT NULL,
  `description` text,
  `type` varchar(100) DEFAULT 'Public Holiday',
  `source` varchar(100) DEFAULT 'calendar_provider',
  `country` varchar(150) DEFAULT 'IN',
  `calendar_region` varchar(150) DEFAULT 'GJ',
  `is_optional` tinyint(1) DEFAULT '0',
  `is_custom` tinyint(1) DEFAULT '0',
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `category` varchar(100) DEFAULT 'Public Holiday',
  `scope` varchar(50) DEFAULT 'State / Province',
  `state` varchar(100) DEFAULT NULL,
  `region_city` varchar(100) DEFAULT NULL,
  `classification` varchar(20) DEFAULT 'FIXED',
  `verification_status` varchar(50) DEFAULT 'VERIFIED',
  `publish_status` varchar(30) DEFAULT 'PUBLISHED',
  `announced` tinyint(1) DEFAULT '0',
  `announced_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `holidays_holiday_date_name_calendar_region` (`holiday_date`,`name`,`calendar_region`),
  UNIQUE KEY `holidays_holiday_date_name_country_calendar_region` (`holiday_date`,`name`,`country`,`calendar_region`),
  KEY `holidays_holiday_date` (`holiday_date`),
  KEY `holidays_calendar_region` (`calendar_region`),
  KEY `holidays_type` (`type`),
  KEY `idx_holidays_country` (`country`),
  KEY `idx_holidays_region` (`calendar_region`),
  KEY `holidays_country` (`country`),
  KEY `holidays_category` (`category`),
  KEY `holidays_scope` (`scope`),
  KEY `holidays_verification_status` (`verification_status`),
  KEY `holidays_publish_status` (`publish_status`)
) ENGINE=InnoDB AUTO_INCREMENT=91 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `holidays`
--

LOCK TABLES `holidays` WRITE;
/*!40000 ALTER TABLE `holidays` DISABLE KEYS */;
INSERT INTO `holidays` VALUES (1,'Republic Day','2026-01-26','26',NULL,'JAN','Republic Day','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(2,'Good Friday','2026-04-03','03',NULL,'APR','Good Friday','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(3,'Ambedkar Jayanti','2026-04-14','14',NULL,'APR','Ambedkar Jayanti','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(4,'Independence Day','2026-08-15','15',NULL,'AUG','Independence Day','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(5,'Gandhi Jayanti','2026-10-02','02',NULL,'OCT','Gandhi Jayanti','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(6,'Christmas Day','2026-12-25','25',NULL,'DEC','Christmas Day','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(7,'Republic Day','2027-01-26','26',NULL,'JAN','Republic Day','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(8,'Good Friday','2027-03-26','26',NULL,'MAR','Good Friday','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(9,'Ambedkar Jayanti','2027-04-14','14',NULL,'APR','Ambedkar Jayanti','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(10,'Independence Day','2027-08-15','15',NULL,'AUG','Independence Day','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(11,'Gandhi Jayanti','2027-10-02','02',NULL,'OCT','Gandhi Jayanti','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(12,'Christmas Day','2027-12-25','25',NULL,'DEC','Christmas Day','Public Holiday','calendar_api','IN','IN',0,0,'ACTIVE','2026-09-27 16:33:00','2026-09-27 16:33:00','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(13,'Republic Day','2026-01-26','26','Monday','JAN','Republic Day','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(14,'Good Friday','2026-04-03','03','Friday','APR','Good Friday','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(15,'Ambedkar Jayanti','2026-04-14','14','Tuesday','APR','Ambedkar Jayanti','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(16,'Gujarat Day','2026-05-01','01','Friday','MAY','Gujarat Day','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(17,'Independence Day','2026-08-15','15','Saturday','AUG','Independence Day','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(18,'Gandhi Jayanti','2026-10-02','02','Friday','OCT','Gandhi Jayanti','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(19,'Sardar Vallabhbhai Patel Jayanti','2026-10-31','31','Saturday','OCT','Sardar Vallabhbhai Patel Jayanti','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(20,'Christmas Day','2026-12-25','25','Friday','DEC','Christmas Day','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(21,'Republic Day','2027-01-26','26','Tuesday','JAN','Republic Day','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(22,'Good Friday','2027-03-26','26','Friday','MAR','Good Friday','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(23,'Ambedkar Jayanti','2027-04-14','14','Wednesday','APR','Ambedkar Jayanti','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(24,'Gujarat Day','2027-05-01','01','Saturday','MAY','Gujarat Day','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(25,'Independence Day','2027-08-15','15','Sunday','AUG','Independence Day','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(26,'Gandhi Jayanti','2027-10-02','02','Saturday','OCT','Gandhi Jayanti','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(27,'Sardar Vallabhbhai Patel Jayanti','2027-10-31','31','Sunday','OCT','Sardar Vallabhbhai Patel Jayanti','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(28,'Christmas Day','2027-12-25','25','Saturday','DEC','Christmas Day','National Holiday','calendar_provider','IN','GJ',0,0,'ACTIVE','2026-09-29 16:25:18','2026-09-29 16:25:18','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(29,'Republic Day','2026-01-26','26','Monday','JAN','Republic Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(30,'Good Friday','2026-04-03','03','Friday','APR','Good Friday','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(31,'Ambedkar Jayanti','2026-04-14','14','Tuesday','APR','Ambedkar Jayanti','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(32,'Independence Day','2026-08-15','15','Saturday','AUG','Independence Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(33,'Gandhi Jayanti','2026-10-02','02','Friday','OCT','Gandhi Jayanti','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(34,'Christmas Day','2026-12-25','25','Friday','DEC','Christmas Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(35,'Republic Day','2027-01-26','26','Tuesday','JAN','Republic Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(36,'Good Friday','2027-03-26','26','Friday','MAR','Good Friday','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(37,'Ambedkar Jayanti','2027-04-14','14','Wednesday','APR','Ambedkar Jayanti','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(38,'Independence Day','2027-08-15','15','Sunday','AUG','Independence Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(39,'Gandhi Jayanti','2027-10-02','02','Saturday','OCT','Gandhi Jayanti','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(40,'Christmas Day','2027-12-25','25','Saturday','DEC','Christmas Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:06','2026-09-29 16:26:06','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(41,'Republic Day','2028-01-26','26','Wednesday','JAN','Republic Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:29','2026-09-29 16:26:29','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(42,'Ambedkar Jayanti','2028-04-14','14','Friday','APR','Ambedkar Jayanti','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:29','2026-09-29 16:26:29','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(43,'Good Friday','2028-04-14','14','Friday','APR','Good Friday','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:29','2026-09-29 16:26:29','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(44,'Independence Day','2028-08-15','15','Tuesday','AUG','Independence Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:29','2026-09-29 16:26:29','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(45,'Gandhi Jayanti','2028-10-02','02','Monday','OCT','Gandhi Jayanti','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:29','2026-09-29 16:26:29','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(46,'Christmas Day','2028-12-25','25','Monday','DEC','Christmas Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:26:29','2026-09-29 16:26:29','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(48,'Republic Day','2030-01-26','26','Saturday','JAN','Republic Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:59:48','2026-09-29 16:59:48','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(49,'Ambedkar Jayanti','2030-04-14','14','Sunday','APR','Ambedkar Jayanti','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:59:48','2026-09-29 16:59:48','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(50,'Good Friday','2030-04-19','19','Friday','APR','Good Friday','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:59:48','2026-09-29 16:59:48','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(51,'Independence Day','2030-08-15','15','Thursday','AUG','Independence Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:59:48','2026-09-29 16:59:48','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(52,'Gandhi Jayanti','2030-10-02','02','Wednesday','OCT','Gandhi Jayanti','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:59:48','2026-09-29 16:59:48','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(53,'Christmas Day','2030-12-25','25','Wednesday','DEC','Christmas Day','National Holiday','calendar_provider','IN','INDIA (NATIONAL & GAZETTED)',0,0,'ACTIVE','2026-09-29 16:59:48','2026-09-29 16:59:48','Public Holiday','State / Province',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(55,'International Women\'s Day','2026-03-08','08','Sunday','MAR','Global celebration of economic, political, and social achievements of women (UN Observance)','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(56,'World Health Day','2026-04-07','07','Tuesday','APR','Global health awareness day under the sponsorship of the World Health Organization (WHO)','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(57,'Earth Day','2026-04-22','22','Wednesday','APR','Worldwide event demonstrating support for environmental protection','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(58,'International Workers\' Day','2026-05-01','01','Friday','MAY','Celebration of labourers and the working classes (May Day)','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(59,'World Environment Day','2026-06-05','05','Friday','JUN','United Nations day for encouraging worldwide awareness and action for the environment','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(60,'International Day of Yoga','2026-06-21','21','Sunday','JUN','UN recognized celebration of ancient physical, mental and spiritual practice','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(61,'International Youth Day','2026-08-12','12','Wednesday','AUG','Designated by the UN to draw attention to youth issues worldwide','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(62,'International Day of Peace','2026-09-21','21','Monday','SEP','UN designated day devoted to strengthening the ideals of peace','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(63,'World Mental Health Day','2026-10-10','10','Saturday','OCT','Global mental health education, awareness and advocacy','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(64,'United Nations Day','2026-10-24','24','Saturday','OCT','Marks anniversary of the entry into force of the UN Charter in 1945','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(65,'Human Rights Day','2026-12-10','10','Thursday','DEC','Commemorates the day the UN adopted the Universal Declaration of Human Rights','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(66,'Makar Sankranti / Uttarayan','2026-01-14','14','Wednesday','JAN','Famous Gujarat Kite Flying festival and harvest celebration','Public Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','Public Holiday','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(67,'Vasi Uttarayan','2026-01-15','15','Thursday','JAN','Second day of Uttarayan kite celebrations in Gujarat','Regional/State Holiday','system','IN','GJ',1,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','Regional and State Holidays','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(68,'Dr. B.R. Ambedkar Jayanti','2026-04-14','14','Tuesday','APR','Commemorating the father of Indian Constitution','Public Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','Public Holiday','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(69,'Gujarat Day / Labour Day','2026-05-01','01','Friday','MAY','Foundation of Gujarat state & International Labour Day','Regional/State Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:37','2026-10-22 06:59:37','Regional and State Holidays','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(70,'Mahatma Gandhi Jayanti','2026-10-02','02','Friday','OCT','National holiday honoring the father of the nation','National Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','National Holiday','Country','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(71,'Christmas','2026-12-25','25','Friday','DEC','Worldwide celebration of Christmas','Public Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','Public Holiday','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(72,'International Women\'s Day','2027-03-08','08','Monday','MAR','Global celebration of economic, political, and social achievements of women (UN Observance)','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(73,'World Health Day','2027-04-07','07','Wednesday','APR','Global health awareness day under the sponsorship of the World Health Organization (WHO)','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(74,'Earth Day','2027-04-22','22','Thursday','APR','Worldwide event demonstrating support for environmental protection','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(75,'International Workers\' Day','2027-05-01','01','Saturday','MAY','Celebration of labourers and the working classes (May Day)','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(76,'World Environment Day','2027-06-05','05','Saturday','JUN','United Nations day for encouraging worldwide awareness and action for the environment','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(77,'International Day of Yoga','2027-06-21','21','Monday','JUN','UN recognized celebration of ancient physical, mental and spiritual practice','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(78,'International Youth Day','2027-08-12','12','Thursday','AUG','Designated by the UN to draw attention to youth issues worldwide','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(79,'International Day of Peace','2027-09-21','21','Tuesday','SEP','UN designated day devoted to strengthening the ideals of peace','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(80,'World Mental Health Day','2027-10-10','10','Sunday','OCT','Global mental health education, awareness and advocacy','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(81,'United Nations Day','2027-10-24','24','Sunday','OCT','Marks anniversary of the entry into force of the UN Charter in 1945','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(82,'Human Rights Day','2027-12-10','10','Friday','DEC','Commemorates the day the UN adopted the Universal Declaration of Human Rights','International Observance','un_observance','GLOBAL','ALL',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','International Observance','Global / International',NULL,NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(83,'Makar Sankranti / Uttarayan','2027-01-14','14','Thursday','JAN','Famous Gujarat Kite Flying festival and harvest celebration','Public Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','Public Holiday','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(84,'Vasi Uttarayan','2027-01-15','15','Friday','JAN','Second day of Uttarayan kite celebrations in Gujarat','Regional/State Holiday','system','IN','GJ',1,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','Regional and State Holidays','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(85,'Dr. B.R. Ambedkar Jayanti','2027-04-14','14','Wednesday','APR','Commemorating the father of Indian Constitution','Public Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','Public Holiday','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(86,'Gujarat Day / Labour Day','2027-05-01','01','Saturday','MAY','Foundation of Gujarat state & International Labour Day','Regional/State Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','Regional and State Holidays','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(87,'Mahatma Gandhi Jayanti','2027-10-02','02','Saturday','OCT','National holiday honoring the father of the nation','National Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','National Holiday','Country','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL),(88,'Christmas','2027-12-25','25','Saturday','DEC','Worldwide celebration of Christmas','Public Holiday','system','IN','GJ',0,0,'ACTIVE','2026-10-22 06:59:38','2026-10-22 06:59:38','Public Holiday','State / Province','Gujarat',NULL,'FIXED','VERIFIED','PUBLISHED',0,NULL);
/*!40000 ALTER TABLE `holidays` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_types`
--

DROP TABLE IF EXISTS `leave_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_types` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` text,
  `default_days` int DEFAULT '12',
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_types`
--

LOCK TABLES `leave_types` WRITE;
/*!40000 ALTER TABLE `leave_types` DISABLE KEYS */;
INSERT INTO `leave_types` VALUES (1,'Casual Leave (CL)','General personal or casual time off',12,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,'Sick Leave (SL)','Medical recovery & health absence',10,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(3,'Earned / Paid Leave (PL)','Annual privileged leave entitlement',15,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(4,'Maternity / Paternity Leave','Parental leave',90,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(5,'Compensatory Off','Comp-off against overtime work',5,'ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59');
/*!40000 ALTER TABLE `leave_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leaves`
--

DROP TABLE IF EXISTS `leaves`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leaves` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `leave_type_id` int NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `total_days` int DEFAULT '1',
  `reason` text NOT NULL,
  `status` varchar(20) DEFAULT 'Pending',
  `approved_by` int DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `rejection_reason` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `leave_type_id` (`leave_type_id`),
  KEY `approved_by` (`approved_by`),
  KEY `leaves_employee_id` (`employee_id`),
  KEY `leaves_status` (`status`),
  KEY `leaves_start_date` (`start_date`),
  CONSTRAINT `leaves_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `leaves_ibfk_2` FOREIGN KEY (`leave_type_id`) REFERENCES `leave_types` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `leaves_ibfk_3` FOREIGN KEY (`approved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leaves`
--

LOCK TABLES `leaves` WRITE;
/*!40000 ALTER TABLE `leaves` DISABLE KEYS */;
/*!40000 ALTER TABLE `leaves` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `login_logs`
--

DROP TABLE IF EXISTS `login_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `login_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `user_email` varchar(150) DEFAULT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `device_information` varchar(255) DEFAULT NULL,
  `login_status` varchar(20) DEFAULT 'SUCCESS',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `login_logs_user_id` (`user_id`),
  KEY `login_logs_login_status` (`login_status`),
  KEY `login_logs_created_at` (`created_at`),
  CONSTRAINT `login_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `login_logs`
--

LOCK TABLES `login_logs` WRITE;
/*!40000 ALTER TABLE `login_logs` DISABLE KEYS */;
INSERT INTO `login_logs` VALUES (1,1,'admin@hrm.com','::1','Mozilla/5.0 (Windows NT; Windows NT 10.0; en-IN) WindowsPowerShell/5.1.26100.9444','SUCCESS','2026-09-27 16:36:04'),(2,1,'admin@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:36:28'),(3,4,'hr@example.com','::1','Web Browser','SUCCESS','2026-09-27 16:36:28'),(4,2,'alex@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:36:28'),(5,1,'admin@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:37:53'),(6,4,'hr@example.com','::1','Web Browser','SUCCESS','2026-09-27 16:37:54'),(7,2,'alex@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:37:54'),(8,1,'admin@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:38:32'),(9,4,'hr@example.com','::1','Web Browser','SUCCESS','2026-09-27 16:38:32'),(10,2,'alex@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:38:32'),(11,1,'admin@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:40:10'),(12,4,'hr@example.com','::1','Web Browser','SUCCESS','2026-09-27 16:40:11'),(13,2,'alex@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:40:11'),(14,4,'hr@example.com','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36','SUCCESS','2026-09-27 16:41:26'),(15,1,'admin@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:54:31'),(16,1,'admin@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:56:38'),(17,4,'hr@example.com','::1','Web Browser','SUCCESS','2026-09-27 16:56:38'),(18,2,'alex@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 16:56:39'),(19,1,'admin@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 17:03:49'),(20,1,'admin@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 17:05:05'),(21,4,'hr@example.com','::1','Web Browser','SUCCESS','2026-09-27 17:05:06'),(22,2,'alex@hrm.com','::1','Web Browser','SUCCESS','2026-09-27 17:05:06'),(23,1,'admin@hrm.com','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36','SUCCESS','2026-09-29 15:58:18'),(24,1,'admin@hrm.com','::1','node','SUCCESS','2026-09-29 16:56:13'),(25,2,'alex@hrm.com','::1','node','SUCCESS','2026-09-29 16:56:20'),(26,4,'hr@example.com','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36','SUCCESS','2026-09-29 16:58:09'),(27,1,'admin@hrm.com','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36','SUCCESS','2026-10-22 06:34:03'),(28,4,'hr@example.com','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36','SUCCESS','2026-10-22 06:38:06'),(29,2,'alex@hrm.com','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36','SUCCESS','2026-10-22 06:38:59'),(30,6,'user_0196@gmail.com','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/155.0.0.0 Safari/537.36','SUCCESS','2026-10-22 07:17:30');
/*!40000 ALTER TABLE `login_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `title` varchar(150) NOT NULL,
  `message` text NOT NULL,
  `type` varchar(50) DEFAULT 'INFO',
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `category` varchar(50) DEFAULT 'GENERAL',
  `priority` varchar(20) DEFAULT 'NORMAL',
  `target_type` varchar(50) DEFAULT 'ALL_EMPLOYEES',
  `sender_id` int DEFAULT NULL,
  `sender_name` varchar(100) DEFAULT NULL,
  `sender_role` varchar(50) DEFAULT NULL,
  `recipient_employee_code` varchar(50) DEFAULT NULL,
  `recipient_name` varchar(100) DEFAULT NULL,
  `read_at` datetime DEFAULT NULL,
  `related_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `notifications_user_id` (`user_id`),
  KEY `notifications_is_read` (`is_read`),
  KEY `notifications_created_at` (`created_at`),
  KEY `notifications_target_type` (`target_type`),
  KEY `notifications_category` (`category`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (1,1,'Welcome to Smart Attendance','The Smart Employee Attendance System is operational.','INFO',1,'2026-09-27 16:32:59','2026-10-22 07:26:36','GENERAL','NORMAL','ALL_EMPLOYEES',NULL,NULL,NULL,NULL,NULL,'2026-10-22 07:26:36',NULL),(2,2,'Check-In Reminder','Remember to check-in using Manual, QR, or GPS Geofence today.','ATTENDANCE',1,'2026-09-27 16:32:59','2026-10-22 07:26:36','GENERAL','NORMAL','ALL_EMPLOYEES',NULL,NULL,NULL,NULL,NULL,'2026-10-22 07:26:36',NULL);
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payroll`
--

DROP TABLE IF EXISTS `payroll`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payroll` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int NOT NULL,
  `month` varchar(20) NOT NULL,
  `year` int NOT NULL,
  `basic_salary` decimal(12,2) NOT NULL,
  `present_days` int DEFAULT '22',
  `absent_days` int DEFAULT '0',
  `late_days` int DEFAULT '0',
  `overtime_hours` decimal(5,2) DEFAULT '0.00',
  `overtime_amount` decimal(12,2) DEFAULT '0.00',
  `bonus` decimal(12,2) DEFAULT '0.00',
  `leave_deduction` decimal(12,2) DEFAULT '0.00',
  `late_penalty` decimal(12,2) DEFAULT '0.00',
  `other_deduction` decimal(12,2) DEFAULT '0.00',
  `net_salary` decimal(12,2) NOT NULL,
  `payment_method` varchar(50) DEFAULT 'Direct Bank Deposit',
  `status` varchar(20) DEFAULT 'Generated',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_employee_payroll_month_year` (`employee_id`,`month`,`year`),
  UNIQUE KEY `payroll_employee_id_month_year` (`employee_id`,`month`,`year`),
  KEY `payroll_month_year` (`month`,`year`),
  KEY `payroll_status` (`status`),
  CONSTRAINT `payroll_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payroll`
--

LOCK TABLES `payroll` WRITE;
/*!40000 ALTER TABLE `payroll` DISABLE KEYS */;
INSERT INTO `payroll` VALUES (1,1,'September',2026,95000.00,0,0,0,0.00,0.00,0.00,0.00,0.00,0.00,95000.00,'Direct Bank Deposit','Generated','2026-09-29 15:59:47','2026-09-29 15:59:47'),(2,2,'September',2026,75000.00,0,0,0,0.00,0.00,0.00,0.00,0.00,0.00,75000.00,'Direct Bank Deposit','Generated','2026-09-29 15:59:47','2026-09-29 15:59:47'),(3,3,'September',2026,70000.00,1,0,0,0.00,0.00,0.00,0.00,0.00,0.00,70000.00,'Direct Bank Deposit','Generated','2026-09-29 15:59:47','2026-09-29 15:59:47'),(4,4,'September',2026,85000.00,0,0,0,0.00,0.00,0.00,0.00,0.00,0.00,85000.00,'Direct Bank Deposit','Generated','2026-09-29 15:59:47','2026-09-29 15:59:47'),(5,5,'September',2026,78000.00,0,0,0,0.00,0.00,0.00,0.00,0.00,0.00,78000.00,'Direct Bank Deposit','Generated','2026-09-29 15:59:47','2026-09-29 15:59:47');
/*!40000 ALTER TABLE `payroll` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `module` varchar(50) NOT NULL,
  `description` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=34 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `permissions`
--

LOCK TABLES `permissions` WRITE;
/*!40000 ALTER TABLE `permissions` DISABLE KEYS */;
INSERT INTO `permissions` VALUES (1,'view_admin_dashboard','Dashboard','Access Admin KPI Summary & Org Overview','2026-09-27 16:53:39','2026-09-27 16:53:39'),(2,'view_employee_dashboard','Dashboard','Access Employee Self-Service Dashboard','2026-09-27 16:53:39','2026-09-27 16:53:39'),(3,'view_employees','Employees','View Employee Directory','2026-09-27 16:53:39','2026-09-27 16:53:39'),(4,'create_employee','Employees','Register New Employees','2026-09-27 16:53:39','2026-09-27 16:53:39'),(5,'edit_employee','Employees','Edit Employee Profiles & Job Data','2026-09-27 16:53:39','2026-09-27 16:53:39'),(6,'delete_employee','Employees','Delete Employee Accounts','2026-09-27 16:53:39','2026-09-27 16:53:39'),(7,'import_employees','Employees','Bulk Import Employees from CSV','2026-09-27 16:53:39','2026-09-27 16:53:39'),(8,'view_attendance','Attendance','View Real-Time Attendance Monitoring','2026-09-27 16:53:39','2026-09-27 16:53:39'),(9,'punch_attendance','Attendance','Punch Attendance (Manual/QR/GPS/RFID)','2026-09-27 16:53:39','2026-09-27 16:53:39'),(10,'override_attendance','Attendance','Override / Correct Attendance Punches','2026-09-27 16:53:39','2026-09-27 16:53:39'),(11,'manage_qr','Attendance','Generate Dynamic Branch QR Codes','2026-09-27 16:53:39','2026-09-27 16:53:39'),(12,'manage_rfid','Attendance','Assign & Manage RFID Smart Badges','2026-09-27 16:53:39','2026-09-27 16:53:39'),(13,'view_leaves','Leaves','View All Organization Leave Requests','2026-09-27 16:53:39','2026-09-27 16:53:39'),(14,'apply_leave','Leaves','Submit Personal Leave Applications','2026-09-27 16:53:39','2026-09-27 16:53:39'),(15,'approve_leave','Leaves','Review, Approve or Reject Leave Applications','2026-09-27 16:53:39','2026-09-27 16:53:39'),(16,'manage_departments','Organization','Configure Organizational Departments','2026-09-27 16:53:39','2026-09-27 16:53:39'),(17,'manage_designations','Organization','Configure Job Designations','2026-09-27 16:53:39','2026-09-27 16:53:39'),(18,'manage_branches','Organization','Configure Branch Campuses & GPS Geofences','2026-09-27 16:53:39','2026-09-27 16:53:39'),(19,'manage_shifts','Organization','Configure Shift Timings & Grace Periods','2026-09-27 16:53:39','2026-09-27 16:53:39'),(20,'view_holidays','Holidays','View Holiday Calendar','2026-09-27 16:53:39','2026-09-27 16:53:39'),(21,'manage_holidays','Holidays','Add & Modify Company Holidays','2026-09-27 16:53:39','2026-09-27 16:53:39'),(22,'view_payroll','Payroll','View All Staff Payroll & Salary Sheets','2026-09-27 16:53:39','2026-09-27 16:53:39'),(23,'generate_payroll','Payroll','Calculate & Generate Monthly Salaries','2026-09-27 16:53:39','2026-09-27 16:53:39'),(24,'view_my_payroll','Payroll','View & Download Personal Payslips','2026-09-27 16:53:39','2026-09-27 16:53:39'),(25,'view_ai_analytics','AI Analytics','Access AI Absenteeism Forecasts & Patterns','2026-09-27 16:53:39','2026-09-27 16:53:39'),(26,'use_ai_chatbot','AI Analytics','Use AI Natural Language HR Assistant','2026-09-27 16:53:39','2026-09-27 16:53:39'),(27,'view_reports','Reports','View Attendance, Leave & Payroll Reports','2026-09-27 16:53:39','2026-09-27 16:53:39'),(28,'export_reports','Reports','Export Operational Reports to CSV/Excel','2026-09-27 16:53:39','2026-09-27 16:53:39'),(29,'view_announcements','Communication','View Company Announcements','2026-09-27 16:53:39','2026-09-27 16:53:39'),(30,'post_announcements','Communication','Publish Company Announcements & Alerts','2026-09-27 16:53:39','2026-09-27 16:53:39'),(31,'manage_settings','System Controls','Configure Global System Settings & Policies','2026-09-27 16:53:39','2026-09-27 16:53:39'),(32,'view_audit_logs','System Controls','Inspect Security Audit Logs & Login Trails','2026-09-27 16:53:39','2026-09-27 16:53:39'),(33,'manage_roles_permissions','System Controls','Configure Role Access & Page Permissions','2026-09-27 16:53:39','2026-09-27 16:53:39');
/*!40000 ALTER TABLE `permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `qr_tokens`
--

DROP TABLE IF EXISTS `qr_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `qr_tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int DEFAULT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `token` (`token`),
  KEY `qr_tokens_token` (`token`),
  KEY `qr_tokens_branch_id` (`branch_id`),
  KEY `qr_tokens_expires_at` (`expires_at`),
  CONSTRAINT `qr_tokens_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `qr_tokens`
--

LOCK TABLES `qr_tokens` WRITE;
/*!40000 ALTER TABLE `qr_tokens` DISABLE KEYS */;
/*!40000 ALTER TABLE `qr_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rfid_cards`
--

DROP TABLE IF EXISTS `rfid_cards`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `rfid_cards` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int DEFAULT NULL,
  `card_uid` varchar(100) NOT NULL,
  `status` varchar(20) DEFAULT 'ACTIVE',
  `assigned_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `card_uid` (`card_uid`),
  KEY `rfid_cards_card_uid` (`card_uid`),
  KEY `rfid_cards_employee_id` (`employee_id`),
  CONSTRAINT `rfid_cards_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rfid_cards`
--

LOCK TABLES `rfid_cards` WRITE;
/*!40000 ALTER TABLE `rfid_cards` DISABLE KEYS */;
INSERT INTO `rfid_cards` VALUES (1,2,'RFID-98472-X','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,3,'RFID-11234-Y','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59','2026-09-27 16:32:59');
/*!40000 ALTER TABLE `rfid_cards` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `permission_id` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `role_id` (`role_id`),
  KEY `permission_id` (`permission_id`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=68 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `role_permissions`
--

LOCK TABLES `role_permissions` WRITE;
/*!40000 ALTER TABLE `role_permissions` DISABLE KEYS */;
INSERT INTO `role_permissions` VALUES (1,3,1,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(2,3,2,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(3,3,3,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(4,3,4,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(5,3,5,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(6,3,6,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(7,3,7,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(8,3,8,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(9,3,9,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(10,3,10,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(11,3,11,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(12,3,12,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(13,3,13,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(14,3,14,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(15,3,15,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(16,3,16,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(17,3,17,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(18,3,18,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(19,3,19,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(20,3,20,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(21,3,21,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(22,3,22,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(23,3,23,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(24,3,24,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(25,3,25,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(26,3,26,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(27,3,27,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(28,3,28,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(29,3,29,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(30,3,30,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(31,3,31,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(32,3,32,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(33,3,33,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(34,1,1,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(35,1,3,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(36,1,4,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(37,1,5,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(38,1,7,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(39,1,8,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(40,1,10,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(41,1,11,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(42,1,12,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(43,1,13,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(44,1,14,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(45,1,15,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(46,1,16,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(47,1,17,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(48,1,18,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(49,1,19,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(50,1,20,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(51,1,21,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(52,1,22,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(53,1,23,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(54,1,24,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(55,1,25,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(56,1,26,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(57,1,27,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(58,1,28,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(59,1,29,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(60,1,30,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(61,2,2,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(62,2,9,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(63,2,14,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(64,2,20,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(65,2,24,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(66,2,26,'2026-09-27 16:53:39','2026-09-27 16:53:39'),(67,2,29,'2026-09-27 16:53:39','2026-09-27 16:53:39');
/*!40000 ALTER TABLE `role_permissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) NOT NULL,
  `description` text,
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'hr_admin','HR & Administrative Officer with full management access','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,'employee','Standard Employee with attendance and self-service access','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(3,'admin','System Super Administrator','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sequelizemeta`
--

DROP TABLE IF EXISTS `sequelizemeta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sequelizemeta` (
  `name` varchar(255) COLLATE utf8mb3_unicode_ci NOT NULL,
  PRIMARY KEY (`name`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `SequelizeMeta_name_unique` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3 COLLATE=utf8mb3_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sequelizemeta`
--

LOCK TABLES `sequelizemeta` WRITE;
/*!40000 ALTER TABLE `sequelizemeta` DISABLE KEYS */;
INSERT INTO `sequelizemeta` VALUES ('001-create-roles.js'),('002-create-permissions.js'),('003-create-role-permissions.js'),('004-create-departments.js'),('005-create-designations.js'),('006-create-branches.js'),('007-create-shifts.js'),('008-create-employees.js'),('009-create-users.js'),('010-create-attendance.js'),('011-create-attendance-logs.js'),('012-create-attendance-corrections.js'),('013-create-leave-types.js'),('014-create-leaves.js'),('015-create-holidays.js'),('016-create-payroll.js'),('017-create-notifications.js'),('018-create-announcements.js'),('019-create-employee-documents.js'),('020-create-rfid-cards.js'),('021-create-qr-tokens.js'),('022-create-settings.js'),('023-create-audit-logs.js'),('024-create-login-logs.js');
/*!40000 ALTER TABLE `sequelizemeta` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text NOT NULL,
  `category` varchar(50) DEFAULT 'GENERAL',
  `description` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_key` (`setting_key`),
  KEY `settings_setting_key` (`setting_key`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES (1,'company_name','Smart HRM Enterprise','GENERAL','Company legal title','2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,'company_email','hr@smartattendance.internal','GENERAL','Primary HR email','2026-09-27 16:32:59','2026-09-27 16:32:59'),(3,'company_phone','+91 79 4000 1234','GENERAL','Corporate contact line','2026-09-27 16:32:59','2026-09-27 16:32:59'),(4,'default_shift','1','ATTENDANCE','Default shift ID','2026-09-27 16:32:59','2026-09-27 16:32:59'),(5,'grace_period','15','ATTENDANCE','Grace period in minutes before marking late','2026-09-27 16:32:59','2026-09-27 16:32:59'),(6,'default_geofence_radius','300','ATTENDANCE','Default GPS geofence radius in meters','2026-09-27 16:32:59','2026-09-27 16:32:59'),(7,'holiday_calendar','IN','HOLIDAYS','Calendar holiday region code','2026-09-27 16:32:59','2026-09-27 16:32:59'),(8,'holiday_region','India (National & Gazetted)','HOLIDAYS','Active holiday calendar name','2026-09-27 16:32:59','2026-09-27 16:32:59'),(9,'payroll_cutoff_day','28','PAYROLL','Day of the month to calculate payroll','2026-09-27 16:32:59','2026-09-27 16:32:59');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shifts`
--

DROP TABLE IF EXISTS `shifts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shifts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `type` varchar(50) DEFAULT 'Morning',
  `start_time` varchar(10) NOT NULL,
  `end_time` varchar(10) NOT NULL,
  `grace_minutes` int DEFAULT '15',
  `break_minutes` int DEFAULT '60',
  `half_day_time` varchar(10) NOT NULL DEFAULT '13:00:00',
  `absent_cutoff_time` varchar(10) NOT NULL DEFAULT '10:00:00',
  `overtime_start_time` varchar(10) NOT NULL DEFAULT '18:30:00',
  `status` varchar(20) DEFAULT 'ACTIVE',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shifts`
--

LOCK TABLES `shifts` WRITE;
/*!40000 ALTER TABLE `shifts` DISABLE KEYS */;
INSERT INTO `shifts` VALUES (1,'Standard Morning Shift','Morning','09:00:00','18:00:00',15,60,'13:00:00','10:30:00','18:30:00','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59'),(2,'Flexible Tech Shift','Flexible','10:00:00','19:00:00',30,60,'14:00:00','11:30:00','19:30:00','ACTIVE','2026-09-27 16:32:59','2026-09-27 16:32:59');
/*!40000 ALTER TABLE `shifts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `employee_id` int DEFAULT NULL,
  `role_id` int DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(50) NOT NULL DEFAULT 'employee',
  `status` varchar(20) DEFAULT 'ACTIVE',
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `employee_id` (`employee_id`),
  KEY `users_email` (`email`),
  KEY `users_role_id` (`role_id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`employee_id`) REFERENCES `employees` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `users_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,1,3,'Super Administrator','admin@hrm.com','$2a$10$8ArF59zH1Lc60bScf2OKDuS4Dd9LgL8YVfyUmr3UflcWXv/GBTluC','admin','ACTIVE','2026-10-22 06:34:03','2026-09-27 16:32:59','2026-10-22 06:34:03'),(2,2,2,'Alex Rivera','alex@hrm.com','$2a$10$8ArF59zH1Lc60bScf2OKDuS4Dd9LgL8YVfyUmr3UflcWXv/GBTluC','employee','ACTIVE','2026-10-22 06:38:59','2026-09-27 16:32:59','2026-10-22 06:38:59'),(3,3,2,'Priya Sharma','priya@hrm.com','$2a$10$8ArF59zH1Lc60bScf2OKDuS4Dd9LgL8YVfyUmr3UflcWXv/GBTluC','employee','ACTIVE',NULL,'2026-09-27 16:32:59','2026-09-27 16:32:59'),(4,4,1,'John Doe (HR Manager)','hr@example.com','$2a$10$8ArF59zH1Lc60bScf2OKDuS4Dd9LgL8YVfyUmr3UflcWXv/GBTluC','hr_admin','ACTIVE','2026-10-22 06:38:06','2026-09-27 16:32:59','2026-10-22 06:38:06'),(5,5,2,'Alex Johnson','emp@example.com','$2a$10$8ArF59zH1Lc60bScf2OKDuS4Dd9LgL8YVfyUmr3UflcWXv/GBTluC','employee','ACTIVE',NULL,'2026-09-27 16:32:59','2026-09-27 16:32:59'),(6,6,1,'Google Member','user_0196@gmail.com','$2a$10$Cc2XekyzehkCZyDNvDhkjuBAdx1misqqSPIsvMZNS./vfJZ0mXRj2','hr_admin','ACTIVE','2026-10-22 07:17:30','2026-10-22 07:17:30','2026-10-22 07:17:30');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'attendance_system'
--

--
-- Dumping routines for database 'attendance_system'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-10-22 13:55:40

--
-- Table structure for table `user_permissions`
--

DROP TABLE IF EXISTS `user_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `permission_id` int NOT NULL,
  `effect` varchar(10) NOT NULL DEFAULT 'ALLOW',
  `granted_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_permission` (`user_id`,`permission_id`),
  KEY `user_permissions_user_id` (`user_id`),
  KEY `user_permissions_permission_id` (`permission_id`),
  CONSTRAINT `user_permissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `user_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
