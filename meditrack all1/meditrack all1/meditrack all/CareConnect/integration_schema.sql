-- Integration tables for MediTrack unified app
USE CareConnect;
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.Employees') AND name = 'FaceEmbedding')
BEGIN
    ALTER TABLE dbo.Employees ADD FaceEmbedding NVARCHAR(MAX) NULL;
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'ClientDependentRecords')
BEGIN
    CREATE TABLE dbo.ClientDependentRecords (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ClientUserId NVARCHAR(450) NOT NULL,
        Name NVARCHAR(100) NOT NULL,
        Relation NVARCHAR(50) NULL,
        Age INT NULL,
        Gender NVARCHAR(20) NULL,
        IsActive BIT NOT NULL DEFAULT 1,
        CreatedAt DATETIME NOT NULL DEFAULT GETUTCDATE()
    );
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = 'CareSessionRecords')
BEGIN
    CREATE TABLE dbo.CareSessionRecords (
        Id INT IDENTITY(1,1) PRIMARY KEY,
        ClientUserId NVARCHAR(450) NOT NULL,
        EmployeeId INT NOT NULL,
        DependentId INT NULL,
        DependentName NVARCHAR(100) NULL,
        EmployeeName NVARCHAR(200) NULL,
        EmployeeSpecialty NVARCHAR(100) NULL,
        EmployeeImage NVARCHAR(500) NULL,
        BookingDate DATE NOT NULL,
        BookingTime NVARCHAR(20) NULL,
        Hours INT NOT NULL DEFAULT 1,
        PricePerHour DECIMAL(10,2) NOT NULL DEFAULT 0,
        Status NVARCHAR(50) NOT NULL DEFAULT 'pending',
        FaceVerified BIT NOT NULL DEFAULT 0,
        FaceVerifiedAt DATETIME NULL,
        CreatedAt DATETIME NOT NULL DEFAULT GETUTCDATE()
    );
END
GO

PRINT 'Integration schema ready.';
GO
