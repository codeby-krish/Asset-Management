const cds = require('@sap/cds');
require('dotenv').config();

async function deploySchema() {
    try {
        console.log('🚀 Starting HANA schema deployment...');
        
        // Configure CDS for HANA
        cds.env.requires.db = {
            kind: 'hana',
            credentials: {
                host: process.env.CDS_DB_HOST,
                port: process.env.CDS_DB_PORT,
                user: process.env.CDS_DB_USER,
                password: process.env.CDS_DB_PASSWORD,
                database: process.env.CDS_DB_DATABASE,
                encrypt: process.env.CDS_DB_ENCRYPT === 'true',
                trustServerCertificate: process.env.CDS_DB_TRUST_SERVER_CERTIFICATE === 'true'
            }
        };
        
        console.log('📊 Connecting to HANA...');
        console.log('🏠 Host:', process.env.CDS_DB_HOST);
        console.log('👤 User:', process.env.CDS_DB_USER);
        
        // Connect to database
        const db = await cds.connect.to('db');
        console.log('✅ Connected to HANA successfully!');
        
        // Create schema manually
        console.log('📋 Creating Asset360 tables...');
        
        // Create Asset table
        await db.run(`
            CREATE TABLE IF NOT EXISTS ASSET360_ASSET (
                ID INTEGER PRIMARY KEY,
                SERIALNUMBER NVARCHAR(50),
                TYPE NVARCHAR(50),
                BRAND NVARCHAR(50),
                MODEL NVARCHAR(100),
                STATUS NVARCHAR(20) DEFAULT 'Active',
                LOCATION NVARCHAR(100),
                CRITICALITY NVARCHAR(20),
                ASSIGNEDTO NVARCHAR(100),
                EMPLOYEEID NVARCHAR(20),
                DEPARTMENT NVARCHAR(100),
                PURCHASEDATE DATE,
                PURCHASEPRICE DECIMAL(15,2),
                WARRANTYUNTIL DATE,
                DESCRIPTION NVARCHAR(1000),
                ISREMOTE BOOLEAN DEFAULT FALSE,
                LOCATIONTYPE NVARCHAR(50),
                CURRENCY NVARCHAR(3) DEFAULT 'INR'
            )
        `);
        console.log('✅ Asset table created');
        
        // Create Employee table
        await db.run(`
            CREATE TABLE IF NOT EXISTS ASSET360_EMPLOYEE (
                ID NVARCHAR(10) PRIMARY KEY,
                EMPNAME NVARCHAR(100),
                ROLE NVARCHAR(50),
                DEPARTMENT NVARCHAR(100),
                EMAIL NVARCHAR(100),
                PHONE NVARCHAR(20)
            )
        `);
        console.log('✅ Employee table created');
        
        // Create Assignment table
        await db.run(`
            CREATE TABLE IF NOT EXISTS ASSET360_ASSIGNMENT (
                ID INTEGER PRIMARY KEY,
                ASSETID INTEGER,
                ASSIGNEDTO NVARCHAR(10),
                ASSIGNEDDATE DATE,
                RETURNEDDATE DATE,
                NOTES NVARCHAR(500),
                ASSIGNMENTTYPE NVARCHAR(50),
                FOREIGN KEY (ASSETID) REFERENCES ASSET360_ASSET(ID),
                FOREIGN KEY (ASSIGNEDTO) REFERENCES ASSET360_EMPLOYEE(ID)
            )
        `);
        console.log('✅ Assignment table created');
        
        // Create Maintenance table
        await db.run(`
            CREATE TABLE IF NOT EXISTS ASSET360_MAINTENANCE (
                ID INTEGER PRIMARY KEY,
                ASSETID INTEGER,
                STARTDATE DATE,
                ENDDATE DATE,
                DESCRIPTION NVARCHAR(1000),
                SERVICECOST DECIMAL(10,2),
                CURRENCY NVARCHAR(3) DEFAULT 'INR',
                VENDOR NVARCHAR(100),
                VENDORCONTACT NVARCHAR(100),
                MAINTENANCETYPE NVARCHAR(50),
                STATUS NVARCHAR(20),
                PRIORITY NVARCHAR(20),
                TECHNICIANNOTES NVARCHAR(2000),
                PARTSREPLACED NVARCHAR(1000),
                FOREIGN KEY (ASSETID) REFERENCES ASSET360_ASSET(ID)
            )
        `);
        console.log('✅ Maintenance table created');
        
        // Verify tables
        const tables = await db.run(`
            SELECT TABLE_NAME 
            FROM SYS.TABLES 
            WHERE SCHEMA_NAME = CURRENT_SCHEMA 
            AND TABLE_NAME LIKE 'ASSET360%'
        `);
        
        console.log('📋 Created tables:');
        tables.forEach(table => {
            console.log(`   - ${table.TABLE_NAME}`);
        });
        
        console.log('🎉 HANA schema deployment completed successfully!');
        return true;
        
    } catch (error) {
        console.error('❌ Schema deployment failed:', error);
        console.log('');
        console.log('💡 Error details:', error.message);
        return false;
    }
}

// Run deployment if called directly
if (require.main === module) {
    deploySchema()
        .then((success) => process.exit(success ? 0 : 1))
        .catch(() => process.exit(1));
}

module.exports = { deploySchema };
