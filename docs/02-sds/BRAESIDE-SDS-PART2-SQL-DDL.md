# BRAESIDE SDS — PART 2: DATABASE SCHEMA (SQL DDL)
## Complete MySQL 8.0 Schema for Laravel Rewrite

**Version:** 2.0 | **Date:** 2026-03-09  
**Engine:** InnoDB | **Charset:** utf8mb4 | **Collation:** utf8mb4_unicode_ci

> [!NOTE]
> In the Laravel rewrite, these tables will be created via **Laravel Migrations**. This DDL serves as the canonical schema reference. Each `CREATE TABLE` maps to one migration file.

---

## DOMAIN 1: MEMBER MANAGEMENT

```sql
-- ============================================================
-- REFERENCE TABLES (Create first — no foreign key deps)
-- ============================================================

CREATE TABLE tb_title (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    title_name    VARCHAR(20) NOT NULL UNIQUE COMMENT 'Mr, Mrs, Dr, Pastor, Elder, etc.',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Personal titles (Mr, Mrs, Dr, etc.)';

CREATE TABLE nationality (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    nationality   VARCHAR(100) NOT NULL UNIQUE,
    country_id    INT COMMENT 'FK to tb_country',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Nationalities lookup';

CREATE TABLE language (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    language      VARCHAR(100) NOT NULL UNIQUE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Languages spoken';

CREATE TABLE church_title (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    church_title    VARCHAR(100) NOT NULL UNIQUE COMMENT 'Pastor, Elder, Deacon, Usher, etc.',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Roles within the church hierarchy';

CREATE TABLE department (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    department    VARCHAR(100) NOT NULL,
    country_id    INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Church departments (Music, Youth, etc.)';

CREATE TABLE membership_type (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    member_status   VARCHAR(50) NOT NULL UNIQUE COMMENT 'Full Member, New Believer, Visitor',
    country_id      INT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Membership categories';

CREATE TABLE payment_mode (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    payment_mode  VARCHAR(50) NOT NULL UNIQUE COMMENT 'Cash, EFT, Card, Mobile Money',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Payment method lookup';

CREATE TABLE speakers (
    speaker_id    INT AUTO_INCREMENT PRIMARY KEY,
    speaker       VARCHAR(200) NOT NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Guest speakers registry';

-- ============================================================
-- GEOGRAPHIC HIERARCHY (Country → Province → District → Region → Assembly)
-- ============================================================

CREATE TABLE tb_country (
    country_id      INT AUTO_INCREMENT PRIMARY KEY,
    country_name    VARCHAR(100) NOT NULL UNIQUE,
    country_leader  VARCHAR(200),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Countries';

CREATE TABLE tb_province (
    province_id      INT AUTO_INCREMENT PRIMARY KEY,
    country_id       INT NOT NULL,
    province_name    VARCHAR(100) NOT NULL,
    province_leader  VARCHAR(200),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_province_country FOREIGN KEY (country_id) REFERENCES tb_country(country_id) ON DELETE RESTRICT,
    UNIQUE KEY uk_province (country_id, province_name)
) COMMENT='Provinces within a country';

CREATE TABLE tb_district (
    district_id      INT AUTO_INCREMENT PRIMARY KEY,
    country_id       INT NOT NULL,
    province_id      INT NOT NULL,
    district_name    VARCHAR(100) NOT NULL,
    district_leader  VARCHAR(200),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_district_province FOREIGN KEY (province_id) REFERENCES tb_province(province_id) ON DELETE RESTRICT,
    UNIQUE KEY uk_district (province_id, district_name)
) COMMENT='Districts within a province';

CREATE TABLE tb_region (
    region_id      INT AUTO_INCREMENT PRIMARY KEY,
    country_id     INT NOT NULL,
    province_id    INT NOT NULL,
    district_id    INT NOT NULL,
    region_name    VARCHAR(100) NOT NULL,
    region_leader  VARCHAR(200),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_region_district FOREIGN KEY (district_id) REFERENCES tb_district(district_id) ON DELETE RESTRICT,
    UNIQUE KEY uk_region (district_id, region_name)
) COMMENT='Regions within a district';

CREATE TABLE tb_assembly (
    assembly_id      INT AUTO_INCREMENT PRIMARY KEY,
    country_id       INT NOT NULL,
    province_id      INT NOT NULL,
    district_id      INT NOT NULL,
    region_id        INT NOT NULL,
    assembly_name    VARCHAR(200) NOT NULL,
    assembly_leader  VARCHAR(200),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_assembly_region FOREIGN KEY (region_id) REFERENCES tb_region(region_id) ON DELETE RESTRICT,
    UNIQUE KEY uk_assembly (region_id, assembly_name)
) COMMENT='Local church assemblies';

-- ============================================================
-- CORE TABLES
-- ============================================================

CREATE TABLE people_info (
    member_id         INT AUTO_INCREMENT PRIMARY KEY,
    -- Personal
    title_id          INT COMMENT 'FK to tb_title',
    name              VARCHAR(100) NOT NULL COMMENT 'First name',
    surname           VARCHAR(100) NOT NULL COMMENT 'Last name',
    gender            ENUM('M','F','Other') COMMENT 'Gender',
    dob               DATE COMMENT 'Date of birth',
    marital           ENUM('Single','Married','Divorced','Widowed') COMMENT 'Marital status',
    -- Contact
    email             VARCHAR(254) COMMENT 'Email address, unique among active',
    cell              VARCHAR(20) COMMENT 'Mobile phone, E.164 format',
    telephone         VARCHAR(20) COMMENT 'Landline',
    address           TEXT COMMENT 'Physical address',
    -- Church
    join_date         DATE COMMENT 'Date joined church',
    membership_type   VARCHAR(50) DEFAULT 'Full Member' COMMENT 'FK name to membership_type.member_status',
    status_level      ENUM('Active','Inactive','Suspended') DEFAULT 'Active',
    church_title      VARCHAR(100) COMMENT 'FK name to church_title.church_title',
    department        VARCHAR(100) COMMENT 'FK name to department.department',
    assembly          VARCHAR(200) COMMENT 'Assembly name (denormalized)',
    cell_group        VARCHAR(100) COMMENT 'Cell group name (denormalized)',
    -- Demographics
    Nationality       VARCHAR(100) COMMENT 'FK name to nationality.nationality',
    native_language   VARCHAR(100) COMMENT 'FK name to language.language',
    -- Geographic FKs
    country_id        INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    -- Metadata
    `order`           INT DEFAULT 0 COMMENT 'Display sort order',
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at        TIMESTAMP NULL COMMENT 'Soft delete timestamp',
    created_by        INT COMMENT 'FK to administrators',
    updated_by        INT COMMENT 'FK to administrators',
    -- Indexes
    INDEX idx_email (email),
    INDEX idx_cell (cell),
    INDEX idx_assembly_id (assembly_id),
    INDEX idx_membership_type (membership_type),
    INDEX idx_status (status_level),
    INDEX idx_deleted (deleted_at),
    INDEX idx_name_surname (name, surname),
    -- Constraints
    CONSTRAINT fk_member_assembly FOREIGN KEY (assembly_id) REFERENCES tb_assembly(assembly_id) ON DELETE RESTRICT,
    CONSTRAINT fk_member_title FOREIGN KEY (title_id) REFERENCES tb_title(id) ON DELETE SET NULL,
    CONSTRAINT chk_dob CHECK (dob <= CURDATE()),
    CONSTRAINT chk_join_date CHECK (join_date <= CURDATE())
) COMMENT='Central registry of church members';

-- ============================================================
-- FINANCE TABLES
-- ============================================================

CREATE TABLE tithing (
    tithe_id       INT AUTO_INCREMENT PRIMARY KEY,
    member_id      INT NOT NULL COMMENT 'FK to people_info',
    firstname      VARCHAR(100) COMMENT 'Denormalized from people_info',
    surname        VARCHAR(100) COMMENT 'Denormalized from people_info',
    date_paid      DATE NOT NULL,
    amount         DECIMAL(10,2) NOT NULL COMMENT 'Tithe amount in ZAR',
    receipt        VARCHAR(50) COMMENT 'Receipt number: RCPT-XXXX-YYYY-MM-NNNNN',
    receipted_by   VARCHAR(200) COMMENT 'Name of admin who processed',
    payment_mode   VARCHAR(50) COMMENT 'FK name to payment_mode',
    sms_sent       BOOLEAN DEFAULT FALSE,
    email_sent     BOOLEAN DEFAULT FALSE,
    receipt_pdf    VARCHAR(500) COMMENT 'Path to generated PDF receipt',
    country_id     INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_member (member_id),
    INDEX idx_date (date_paid),
    INDEX idx_assembly (assembly_id),
    UNIQUE KEY uk_receipt (receipt),
    CONSTRAINT fk_tithe_member FOREIGN KEY (member_id) REFERENCES people_info(member_id) ON DELETE RESTRICT,
    CONSTRAINT chk_amount CHECK (amount > 0 AND amount <= 999999.99)
) COMMENT='Individual tithe payment records';

CREATE TABLE freewill_offering (
    offering_id       INT AUTO_INCREMENT PRIMARY KEY,
    date              DATE NOT NULL,
    amount_received   DECIMAL(10,2) NOT NULL,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_date (date),
    CONSTRAINT chk_offering_amt CHECK (amount_received > 0)
) COMMENT='Aggregate freewill offering per service';

CREATE TABLE offering_type (
    type_id    INT AUTO_INCREMENT PRIMARY KEY,
    type       VARCHAR(100) NOT NULL,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Types of offerings';

CREATE TABLE offering_towards (
    torwards          INT AUTO_INCREMENT PRIMARY KEY,
    offering_towards  VARCHAR(100) NOT NULL,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Offering destination/purpose';

CREATE TABLE pledge_status (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    pledge_status   VARCHAR(50) NOT NULL UNIQUE COMMENT 'Open, Honoured, Overdue, Cancelled',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Pledge fulfillment status';

CREATE TABLE pledge_towards (
    id               INT AUTO_INCREMENT PRIMARY KEY,
    pledge_towards   VARCHAR(100) NOT NULL,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Pledge destination/purpose';

CREATE TABLE pledges (
    pledge_id            INT AUTO_INCREMENT PRIMARY KEY,
    member_id            INT NOT NULL,
    firstname            VARCHAR(100),
    surname              VARCHAR(100),
    date                 DATE NOT NULL,
    amount_pledged       DECIMAL(10,2) NOT NULL,
    date_to_honour_pledge DATE,
    pledge_status        VARCHAR(50) DEFAULT 'Open',
    pledge_towards       VARCHAR(100),
    balance_due          DECIMAL(10,2) NOT NULL,
    payments_to_date     DECIMAL(10,2) DEFAULT 0,
    receipted_by         VARCHAR(200),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_member (member_id),
    CONSTRAINT fk_pledge_member FOREIGN KEY (member_id) REFERENCES people_info(member_id) ON DELETE RESTRICT,
    CONSTRAINT chk_pledge_amt CHECK (amount_pledged > 0)
) COMMENT='Pledge commitments from members';

CREATE TABLE honour_pledge (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    pledge_id      INT NOT NULL,
    member_id      INT NOT NULL,
    firstname      VARCHAR(100),
    surname        VARCHAR(100),
    date           DATE NOT NULL,
    amount_paid    DECIMAL(10,2) NOT NULL,
    receipt_no     VARCHAR(50),
    receipted_by   VARCHAR(200),
    title          VARCHAR(20),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_hp_pledge FOREIGN KEY (pledge_id) REFERENCES pledges(pledge_id) ON DELETE RESTRICT,
    CONSTRAINT fk_hp_member FOREIGN KEY (member_id) REFERENCES people_info(member_id) ON DELETE RESTRICT,
    CONSTRAINT chk_hp_amt CHECK (amount_paid > 0)
) COMMENT='Individual pledge payments';

CREATE TABLE talents (
    talents_id     INT AUTO_INCREMENT PRIMARY KEY,
    member_id      INT NOT NULL,
    firstname      VARCHAR(100),
    surname        VARCHAR(100),
    date_paid      DATE,
    receipted_by   VARCHAR(200),
    payment_mode   VARCHAR(50),
    amount         DECIMAL(10,2),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_talents_member FOREIGN KEY (member_id) REFERENCES people_info(member_id) ON DELETE RESTRICT
) COMMENT='Talents/special contributions';

CREATE TABLE tb_zvishandwa (
    project_id         INT AUTO_INCREMENT PRIMARY KEY,
    project_name       VARCHAR(200) NOT NULL,
    description        TEXT,
    date_launched      DATE,
    project_status     VARCHAR(50),
    closing_date       DATE,
    contribution_type  VARCHAR(50),
    total_cash_todate  DECIMAL(12,2) DEFAULT 0,
    pledges_accepted   BOOLEAN DEFAULT TRUE,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Special projects (Zvishandwa)';

CREATE TABLE tb_contributions (
    contribution_id        INT AUTO_INCREMENT PRIMARY KEY,
    member_id              INT NOT NULL,
    project_id             INT,
    contribution_type      VARCHAR(50),
    cash_contribution      DECIMAL(10,2) DEFAULT 0,
    kind_contribution      VARCHAR(200),
    is_pledge              BOOLEAN DEFAULT FALSE,
    pledge_amount          DECIMAL(10,2) DEFAULT 0,
    date                   DATE,
    date_to_honour_pledge  DATE,
    pledge_status          VARCHAR(50),
    pledge_paid_to_date    DECIMAL(10,2) DEFAULT 0,
    pledge_balance         DECIMAL(10,2) DEFAULT 0,
    project_name           VARCHAR(200),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_contrib_member FOREIGN KEY (member_id) REFERENCES people_info(member_id) ON DELETE RESTRICT
) COMMENT='General project contributions';

CREATE TABLE tb_pledgecontributions (
    pledge_contribution_id          INT AUTO_INCREMENT PRIMARY KEY,
    member_id                       INT NOT NULL,
    project_id                      INT,
    project_name                    VARCHAR(200),
    contribution_id                 INT,
    date_contribution_received      DATE,
    amount_received                 DECIMAL(10,2),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at                      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Pledge contribution payments for projects';

-- ============================================================
-- CELL GROUP TABLES
-- ============================================================

CREATE TABLE cell_group_area (
    area_id          INT AUTO_INCREMENT PRIMARY KEY,
    cell_group_area  VARCHAR(200) NOT NULL,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='Geographic areas for cell groups';

CREATE TABLE cell_groups (
    group_id         INT AUTO_INCREMENT PRIMARY KEY,
    group_name       VARCHAR(200) NOT NULL,
    leader_name      VARCHAR(100),
    leader_surname   VARCHAR(100),
    cell_group_area  VARCHAR(200),
    member_id        INT COMMENT 'Leader member_id FK',
    area_id          INT COMMENT 'FK to cell_group_area',
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at       TIMESTAMP NULL,
    CONSTRAINT fk_cg_area FOREIGN KEY (area_id) REFERENCES cell_group_area(area_id) ON DELETE SET NULL
) COMMENT='Cell group definitions';

CREATE TABLE cell_group_activities (
    activities_id        INT AUTO_INCREMENT PRIMARY KEY,
    group_id             INT NOT NULL,
    date                 DATE NOT NULL,
    theme                VARCHAR(200),
    summary              TEXT,
    `attendance register` INT DEFAULT 0 COMMENT 'Attendance count',
    cell_group_name      VARCHAR(200),
    new_believers        INT DEFAULT 0,
    visitors             INT DEFAULT 0,
    freewill_offering    DECIMAL(10,2) DEFAULT 0,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cga_group FOREIGN KEY (group_id) REFERENCES cell_groups(group_id) ON DELETE CASCADE
) COMMENT='Cell group meeting activity records';

CREATE TABLE tb_cellgroupmembers (
    cellgm_id    INT AUTO_INCREMENT PRIMARY KEY,
    member_id    INT NOT NULL,
    group_id     INT NOT NULL,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cgm_member FOREIGN KEY (member_id) REFERENCES people_info(member_id) ON DELETE CASCADE,
    CONSTRAINT fk_cgm_group FOREIGN KEY (group_id) REFERENCES cell_groups(group_id) ON DELETE CASCADE,
    UNIQUE KEY uk_member_group (member_id, group_id)
) COMMENT='Cell group membership assignments';

-- ============================================================
-- SMS & COMMUNICATIONS TABLES
-- ============================================================

CREATE TABLE announcement_to (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    announcement_to   VARCHAR(100) NOT NULL,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Target groups for announcements';

CREATE TABLE announcement_from (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    announcement_from   VARCHAR(100) NOT NULL,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Announcement sender types';

CREATE TABLE announcement_type (
    id                  INT AUTO_INCREMENT PRIMARY KEY,
    announcement_type   VARCHAR(100) NOT NULL,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Types of announcements';

CREATE TABLE announcements (
    announcement_id   INT AUTO_INCREMENT PRIMARY KEY,
    date              DATE NOT NULL,
    announcement      TEXT NOT NULL COMMENT 'Message body',
    announcement_to   VARCHAR(500) COMMENT 'Comma-separated target church titles',
    posted_by         VARCHAR(200),
    assembly          VARCHAR(200),
    total_recipients  INT DEFAULT 0,
    total_sent        INT DEFAULT 0,
    total_failed      INT DEFAULT 0,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (date)
) COMMENT='SMS announcement records';

CREATE TABLE tb_messagetype (
    messagetype_id   INT AUTO_INCREMENT PRIMARY KEY,
    message_type     VARCHAR(100) NOT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Message type classification (SMS, Email)';

CREATE TABLE tb_messagenames (
    message_name_id   INT AUTO_INCREMENT PRIMARY KEY,
    message_name      VARCHAR(100) NOT NULL,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Named message templates';

CREATE TABLE tb_messages (
    message_id       INT AUTO_INCREMENT PRIMARY KEY,
    message_type_id  INT NOT NULL,
    message_name_id  INT NOT NULL,
    message          TEXT NOT NULL COMMENT 'Template with {$variable} placeholders',
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_msg_type FOREIGN KEY (message_type_id) REFERENCES tb_messagetype(messagetype_id) ON DELETE RESTRICT,
    CONSTRAINT fk_msg_name FOREIGN KEY (message_name_id) REFERENCES tb_messagenames(message_name_id) ON DELETE RESTRICT
) COMMENT='Message templates for SMS/email';

CREATE TABLE tb_serviceprovider (
    service_provider_id   INT AUTO_INCREMENT PRIMARY KEY,
    service_provider      VARCHAR(100) NOT NULL COMMENT 'Clickatell, BulkSMS, Twilio',
    login_name            VARCHAR(200),
    other_parameters      TEXT COMMENT 'JSON: API keys, etc.',
    connection_url        VARCHAR(500),
    login_password        VARCHAR(200) COMMENT 'Encrypted',
    created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='SMS provider configuration';

CREATE TABLE tb_clienttype (
    client_type_id   INT AUTO_INCREMENT PRIMARY KEY,
    client_type      VARCHAR(100) NOT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Client type classification';

CREATE TABLE tb_subscriptions (
    subscription_type_id   INT AUTO_INCREMENT PRIMARY KEY,
    sms_qty                INT NOT NULL,
    subscription_fee       DECIMAL(10,2),
    subscription_name      VARCHAR(100),
    created_at             TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='SMS subscription packages';

CREATE TABLE tb_clients (
    client_id             INT AUTO_INCREMENT PRIMARY KEY,
    client_name           VARCHAR(200) NOT NULL,
    subscription_type_id  INT,
    client_type_id        INT,
    is_active             BOOLEAN DEFAULT TRUE,
    created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_client_sub FOREIGN KEY (subscription_type_id) REFERENCES tb_subscriptions(subscription_type_id) ON DELETE SET NULL,
    CONSTRAINT fk_client_type FOREIGN KEY (client_type_id) REFERENCES tb_clienttype(client_type_id) ON DELETE SET NULL
) COMMENT='Client organizations using SMS';

CREATE TABLE tb_smsconnectionmap (
    connection_id         INT AUTO_INCREMENT PRIMARY KEY,
    client_id             INT,
    username              VARCHAR(200),
    password              VARCHAR(200) COMMENT 'Encrypted',
    is_active             BOOLEAN DEFAULT TRUE,
    url                   VARCHAR(500),
    service_provider_id   INT,
    created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sms_provider FOREIGN KEY (service_provider_id) REFERENCES tb_serviceprovider(service_provider_id) ON DELETE SET NULL
) COMMENT='Per-user SMS provider credentials';

CREATE TABLE tb_contactdetails (
    contact_id     INT AUTO_INCREMENT PRIMARY KEY,
    address1       VARCHAR(200), address2 VARCHAR(200),
    surbub         VARCHAR(100) COMMENT 'Suburb',
    city           VARCHAR(100),
    telephone1     VARCHAR(20), telephone2 VARCHAR(20),
    email_address  VARCHAR(254),
    website        VARCHAR(300),
    facebooklink   VARCHAR(300),
    twitter        VARCHAR(300),
    youtube        VARCHAR(300),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Assembly contact details';

-- ============================================================
-- ADMIN & SECURITY TABLES
-- ============================================================

CREATE TABLE access_level (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    access_level  VARCHAR(50) NOT NULL UNIQUE COMMENT 'Admin, User, Guest',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='User access level definitions';

CREATE TABLE administrators (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    firstname     VARCHAR(100) NOT NULL,
    surname       VARCHAR(100) NOT NULL,
    username      VARCHAR(100) NOT NULL UNIQUE,
    password      VARCHAR(255) NOT NULL COMMENT 'bcrypt hash, cost=12',
    access_level  VARCHAR(50) NOT NULL DEFAULT 'User',
    email         VARCHAR(254),
    active        BOOLEAN DEFAULT TRUE,
    client_id     INT COMMENT 'FK to tb_clients',
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    remember_token VARCHAR(100) COMMENT 'Laravel remember me',
    email_verified_at TIMESTAMP NULL,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_active (active)
) COMMENT='System users (login accounts)';

CREATE TABLE security_audit (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    datetime      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip            VARCHAR(45) COMMENT 'IPv4 or IPv6',
    user          VARCHAR(100),
    `table`       VARCHAR(100),
    action        VARCHAR(50) COMMENT 'login, failed login, logout, add, edit, delete',
    description   TEXT COMMENT 'Field-level change details',
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    INDEX idx_datetime (datetime),
    INDEX idx_user (user),
    INDEX idx_action (action),
    INDEX idx_table (`table`)
) COMMENT='Immutable audit trail — no UPDATE or DELETE allowed';

CREATE TABLE record_locking (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    `table`         VARCHAR(100) NOT NULL,
    start_datetime  TIMESTAMP,
    confirm_datetime TIMESTAMP NULL,
    `keys`          TEXT COMMENT 'Serialized record keys',
    session_id      VARCHAR(128),
    user_id         VARCHAR(100),
    action          VARCHAR(50),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    INDEX idx_table_keys (`table`)
) COMMENT='Optimistic record locking for concurrent edit prevention';

-- Dynamic permissions (RBAC)
CREATE TABLE zaoga_uggroups (
    group_id    INT AUTO_INCREMENT PRIMARY KEY,
    label       VARCHAR(100) NOT NULL UNIQUE
) COMMENT='User permission groups';

CREATE TABLE zaoga_ugmembers (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(100) NOT NULL,
    group_id    INT NOT NULL,
    CONSTRAINT fk_ugm_group FOREIGN KEY (group_id) REFERENCES zaoga_uggroups(group_id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_group (username, group_id)
) COMMENT='User-to-group assignments';

CREATE TABLE zaoga_ugrights (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    table_name   VARCHAR(100) NOT NULL,
    group_id     INT NOT NULL,
    access_mask  INT NOT NULL COMMENT 'Bitmask: 1=List, 2=Add, 4=Edit, 8=Delete, 16=Export, 32=Import, 64=Print',
    CONSTRAINT fk_ugr_group FOREIGN KEY (group_id) REFERENCES zaoga_uggroups(group_id) ON DELETE CASCADE,
    UNIQUE KEY uk_table_group (table_name, group_id)
) COMMENT='Per-table per-group permission matrix';

CREATE TABLE admin_rights (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    table_name   VARCHAR(100),
    access_level VARCHAR(50),
    access_mask  INT,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Role-based access rights';

CREATE TABLE admin_members (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100),
    group_name VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Admin group membership';

CREATE TABLE admin_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100),
    access_level VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Admin user quick-add';

-- ============================================================
-- SERVICES TABLES
-- ============================================================

CREATE TABLE sunday_services (
    service_id         INT AUTO_INCREMENT PRIMARY KEY,
    date               DATE NOT NULL,
    speaker            VARCHAR(200),
    topic              VARCHAR(300),
    summary_of_topic   TEXT,
    assembly           VARCHAR(200),
    new_believers      INT DEFAULT 0,
    visitors           INT DEFAULT 0,
    attendance         INT DEFAULT 0,
    tithes             DECIMAL(10,2) DEFAULT 0,
    freewill_offering  DECIMAL(10,2) DEFAULT 0,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (date)
) COMMENT='Sunday service records';

CREATE TABLE register (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    member      VARCHAR(200),
    cell_group  VARCHAR(200),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='General attendance register';

CREATE TABLE assembly (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    assembly    VARCHAR(200) NOT NULL,
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Assembly lookup (legacy)';

CREATE TABLE conf_delegates (
    member_id      INT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100), surname VARCHAR(100),
    email          VARCHAR(254), cell VARCHAR(20), telephone VARCHAR(20),
    address        TEXT, join_date DATE,
    marital        VARCHAR(50), gender VARCHAR(10), dob DATE,
    church_title   VARCHAR(100), status VARCHAR(50),
    Nationality    VARCHAR(100), native_language VARCHAR(100),
    department     VARCHAR(100), assembly VARCHAR(200),
    cell_group     VARCHAR(100), status_level VARCHAR(50),
    country_id INT, province_id INT, district_id INT, region_id INT, assembly_id INT,
    title          VARCHAR(20),
    member_ref                      INT COMMENT 'FK to people_info.member_id',
    deeper_life_attendance_status   VARCHAR(50),
    deeper_life_vip_status          VARCHAR(50),
    deeper_life_tag_status          VARCHAR(50),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) COMMENT='Conference delegate registration';

-- ============================================================
-- NEW: SMS DELIVERY TRACKING
-- ============================================================

CREATE TABLE announcement_sms_log (
    id                INT AUTO_INCREMENT PRIMARY KEY,
    announcement_id   INT NOT NULL,
    member_id         INT NOT NULL,
    phone             VARCHAR(20) NOT NULL COMMENT 'E.164 format',
    status            ENUM('queued','sent','delivered','failed') DEFAULT 'queued',
    provider_id       INT COMMENT 'FK to tb_serviceprovider',
    provider_msg_id   VARCHAR(100) COMMENT 'Message ID from SMS provider for DLR tracking',
    sent_at           TIMESTAMP NULL,
    delivered_at      TIMESTAMP NULL,
    failed_reason     TEXT,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_smslog_ann FOREIGN KEY (announcement_id) REFERENCES announcements(announcement_id) ON DELETE CASCADE,
    CONSTRAINT fk_smslog_mem FOREIGN KEY (member_id) REFERENCES people_info(member_id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_announcement (announcement_id),
    INDEX idx_sent_at (sent_at)
) COMMENT='Per-recipient SMS delivery tracking for announcements';

-- ============================================================
-- NEW: POPIA CONSENT MANAGEMENT
-- ============================================================

CREATE TABLE consents (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    member_id     INT NOT NULL,
    type          ENUM('sms','email','data_processing','marketing') NOT NULL,
    given_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    given_via     VARCHAR(100) COMMENT 'web_form, import, admin_override',
    given_ip      VARCHAR(45) COMMENT 'IP address for audit',
    revoked_at    TIMESTAMP NULL,
    revoked_via   VARCHAR(100),
    terms_version VARCHAR(10) DEFAULT '1.0' COMMENT 'Version of privacy policy accepted',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_consent_member FOREIGN KEY (member_id) REFERENCES people_info(member_id) ON DELETE CASCADE,
    UNIQUE KEY uk_consent (member_id, type),
    INDEX idx_type (type),
    INDEX idx_revoked (revoked_at)
) COMMENT='POPIA consent tracking per member per communication channel';

-- ============================================================
-- NEW: SOFT DELETE SCHEDULER
-- ============================================================

CREATE TABLE deletion_schedules (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    table_name      VARCHAR(100) NOT NULL COMMENT 'Table containing the soft-deleted record',
    record_id       INT NOT NULL COMMENT 'PK of the soft-deleted record',
    scheduled_for   TIMESTAMP NOT NULL COMMENT 'When hard delete should occur',
    executed_at     TIMESTAMP NULL COMMENT 'When hard delete actually ran',
    created_by      INT COMMENT 'FK to administrators',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_scheduled (scheduled_for),
    INDEX idx_table_record (table_name, record_id)
) COMMENT='Tracks scheduled hard deletions for soft-deleted records (90-day retention)';

-- ============================================================
-- NEW: EDITABLE SMS/EMAIL TEMPLATES
-- ============================================================

CREATE TABLE sms_templates (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL COMMENT 'Identifier: tithe_receipt, welcome_sms, pledge_confirm',
    message_type  ENUM('sms','email') NOT NULL DEFAULT 'sms',
    subject       VARCHAR(200) COMMENT 'Email subject line (null for SMS)',
    content       TEXT NOT NULL COMMENT 'Template with {{name}}, {{amount}}, {{date}} placeholders',
    max_length    INT DEFAULT 160 COMMENT 'Max chars for SMS (160 single, 480 concatenated)',
    active        BOOLEAN DEFAULT TRUE,
    assembly_id   INT COMMENT 'NULL = global template, set = assembly-specific override',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_type (message_type),
    INDEX idx_assembly (assembly_id)
) COMMENT='Editable SMS/email templates with placeholder variables';

-- ============================================================
-- NEW: ENHANCED AUDIT LOG (JSON change tracking)
-- ============================================================

CREATE TABLE audit_logs (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT COMMENT 'FK to administrators',
    user_name     VARCHAR(100) COMMENT 'Denormalized for query without join',
    action        VARCHAR(50) NOT NULL COMMENT 'create, update, delete, login, failed_login, export, erasure',
    table_name    VARCHAR(100),
    record_id     INT,
    old_values    JSON COMMENT 'Previous field values (null for create)',
    new_values    JSON COMMENT 'New field values (null for delete)',
    ip_address    VARCHAR(45),
    user_agent    TEXT,
    assembly_id   INT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user (user_id),
    INDEX idx_action (action),
    INDEX idx_table (table_name),
    INDEX idx_record (table_name, record_id),
    INDEX idx_created (created_at),
    INDEX idx_assembly (assembly_id)
) COMMENT='Enhanced immutable audit trail with JSON change tracking — no UPDATE or DELETE allowed';

-- Views
CREATE OR REPLACE VIEW vw_select_leader AS
SELECT t.title_name, p.name, p.surname, p.cell, p.member_id,
       p.country_id, p.district_id, p.region_id, p.province_id, p.assembly_id
FROM people_info p
LEFT JOIN tb_title t ON p.title_id = t.id
WHERE p.deleted_at IS NULL AND p.status_level = 'Active';
```

---

## SEEDER REFERENCE DATA

```sql
-- Membership types
INSERT INTO membership_type (member_status) VALUES ('Full Member'), ('New Believer'), ('Visitor');

-- Access levels
INSERT INTO access_level (access_level) VALUES ('Admin'), ('User'), ('Guest');

-- Payment modes
INSERT INTO payment_mode (payment_mode) VALUES ('Cash'), ('EFT'), ('Card'), ('Mobile Money');

-- Pledge statuses
INSERT INTO pledge_status (pledge_status) VALUES ('Open'), ('Honoured'), ('Overdue'), ('Cancelled');

-- Titles
INSERT INTO tb_title (title_name) VALUES ('Mr'), ('Mrs'), ('Ms'), ('Dr'), ('Pastor'), ('Elder'), ('Deacon');

-- Message types
INSERT INTO tb_messagetype (message_type) VALUES ('SMS'), ('Email');

-- SMS providers
INSERT INTO tb_serviceprovider (service_provider, connection_url) VALUES
('Clickatell', 'https://api.clickatell.com/rest/message'),
('BulkSMS', 'https://api.bulksms.com/v1/messages');
```

---

## DATA RETENTION & SOFT DELETE POLICY

| Table | Strategy | Retention |
|-------|----------|-----------|
| `people_info` | Soft delete (`deleted_at`) | 90 days, then hard delete |
| `tithing` | Never delete | Permanent (financial records) |
| `pledges` | Never delete | Permanent |
| `security_audit` | Never delete | Permanent (compliance) |
| `announcements` | Soft delete | 365 days |
| `cell_groups` | Soft delete | 90 days |
| All reference tables | Hard delete (admin only) | N/A |

## NORMALIZATION NOTES

- **Denormalized fields**: `tithing.firstname`, `tithing.surname`, `pledges.firstname`, `pledges.surname` are denormalized copies from `people_info` for historical accuracy (if member changes name, old receipts retain original)
- **Geographic fields** (`country_id` through `assembly_id`) are repeated across most tables for session-based filtering. These should be normalized in the rewrite to use JOIN-based filtering where possible, but kept on transaction tables for historical records.
