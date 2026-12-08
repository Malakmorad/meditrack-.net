-- ============================================================
-- اسكريبت إضافة عمود FaceEmbedding لجدول Employees الموجود
-- شغّله مرة واحدة بس في SQL Server Management Studio
-- ============================================================

USE CareConnect;
GO

-- إضافة عمود FaceEmbedding لو مش موجود
IF NOT EXISTS (
    SELECT 1
    FROM sys.columns
    WHERE object_id = OBJECT_ID('dbo.Employees')
      AND name = 'FaceEmbedding'
)
BEGIN
    ALTER TABLE dbo.Employees
    ADD FaceEmbedding NVARCHAR(MAX) NULL;

    PRINT '✅ Column FaceEmbedding added to Employees table.';
END
ELSE
BEGIN
    PRINT 'ℹ️  Column FaceEmbedding already exists — nothing changed.';
END
GO

-- تحقق إن الـ column اتضاف
SELECT
    c.name        AS ColumnName,
    t.name        AS DataType,
    c.is_nullable AS IsNullable
FROM sys.columns c
JOIN sys.types   t ON c.user_type_id = t.user_type_id
WHERE c.object_id = OBJECT_ID('dbo.Employees')
ORDER BY c.column_id;
GO
