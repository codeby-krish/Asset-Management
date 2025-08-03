const Database = require('better-sqlite3');
const path = require('path');

class SQLiteSetup {
    constructor() {
        this.dbPath = path.join(__dirname, 'asset360.db');
        this.db = null;
    }

    initialize() {
        console.log('🚀 Initializing SQLite database...');
        
        // Create database connection
        this.db = new Database(this.dbPath);
        console.log(`📁 Database file: ${this.dbPath}`);
        
        // Enable foreign keys
        this.db.pragma('foreign_keys = ON');
        
        // Create tables
        this.createTables();
        
        // Create indexes
        this.createIndexes();
        
        console.log('✅ SQLite database initialized successfully!');
        return this.db;
    }

    createTables() {
        console.log('📊 Creating database tables...');
        
        // Assets table
        const createAssetsTable = `
            CREATE TABLE IF NOT EXISTS assets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                serial_number TEXT NOT NULL UNIQUE,
                type TEXT NOT NULL,
                brand TEXT,
                model TEXT,
                status TEXT NOT NULL DEFAULT 'Active',
                location TEXT,
                criticality TEXT,
                assigned_to TEXT,
                employee_id TEXT,
                department TEXT,
                purchase_date DATE,
                purchase_price DECIMAL(15,2),
                warranty_until DATE,
                description TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        this.db.exec(createAssetsTable);
        console.log('✅ Assets table created');
        
        // Employees table
        const createEmployeesTable = `
            CREATE TABLE IF NOT EXISTS employees (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                role TEXT,
                department TEXT,
                email TEXT,
                phone TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;
        
        this.db.exec(createEmployeesTable);
        console.log('✅ Employees table created');
        
        // Assignments table (for tracking assignment history)
        const createAssignmentsTable = `
            CREATE TABLE IF NOT EXISTS assignments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                asset_id INTEGER NOT NULL,
                employee_id TEXT,
                assigned_date DATE NOT NULL,
                returned_date DATE,
                notes TEXT,
                assignment_type TEXT DEFAULT 'Regular',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE,
                FOREIGN KEY (employee_id) REFERENCES employees(id)
            )
        `;
        
        this.db.exec(createAssignmentsTable);
        console.log('✅ Assignments table created');
        
        // Maintenance table
        const createMaintenanceTable = `
            CREATE TABLE IF NOT EXISTS maintenance (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                asset_id INTEGER NOT NULL,
                start_date DATE NOT NULL,
                end_date DATE,
                description TEXT NOT NULL,
                service_cost DECIMAL(10,2),
                currency TEXT DEFAULT 'INR',
                vendor TEXT,
                vendor_contact TEXT,
                maintenance_type TEXT,
                status TEXT DEFAULT 'Completed',
                priority TEXT,
                technician_notes TEXT,
                parts_replaced TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE CASCADE
            )
        `;
        
        this.db.exec(createMaintenanceTable);
        console.log('✅ Maintenance table created');
    }

    createIndexes() {
        console.log('🔍 Creating database indexes...');
        
        const indexes = [
            'CREATE INDEX IF NOT EXISTS idx_assets_status ON assets(status)',
            'CREATE INDEX IF NOT EXISTS idx_assets_type ON assets(type)',
            'CREATE INDEX IF NOT EXISTS idx_assets_criticality ON assets(criticality)',
            'CREATE INDEX IF NOT EXISTS idx_assets_location ON assets(location)',
            'CREATE INDEX IF NOT EXISTS idx_assets_assigned ON assets(assigned_to, employee_id)',
            'CREATE INDEX IF NOT EXISTS idx_assignments_asset ON assignments(asset_id)',
            'CREATE INDEX IF NOT EXISTS idx_assignments_employee ON assignments(employee_id)',
            'CREATE INDEX IF NOT EXISTS idx_maintenance_asset ON maintenance(asset_id)',
            'CREATE INDEX IF NOT EXISTS idx_maintenance_date ON maintenance(start_date)'
        ];
        
        indexes.forEach(indexSQL => {
            this.db.exec(indexSQL);
        });
        
        console.log('✅ Database indexes created');
    }

    insertSampleData() {
        console.log('📥 Inserting sample data...');
        
        // Sample assets data
        const assets = [
            {
                serial_number: 'BLR-LT001', type: 'Laptop', brand: 'Dell', model: 'Latitude 5520',
                status: 'Active', location: 'Bangalore Office', criticality: 'Medium',
                assigned_to: 'Rajesh Kumar', employee_id: 'EMP001234', department: 'Software Development',
                purchase_date: '2023-01-15', purchase_price: 85000, warranty_until: '2026-01-15',
                description: 'High-performance laptop for software development'
            },
            {
                serial_number: 'MUM-LT002', type: 'Laptop', brand: 'HP', model: 'EliteBook 840',
                status: 'Active', location: 'Mumbai Office', criticality: 'Medium',
                assigned_to: 'Priya Sharma', employee_id: 'EMP002156', department: 'Finance',
                purchase_date: '2023-02-20', purchase_price: 78000, warranty_until: '2026-02-20',
                description: 'Business laptop with security features'
            },
            {
                serial_number: 'DEL-VH001', type: 'Vehicle', brand: 'Tata', model: 'Nexon EV',
                status: 'Active', location: 'Delhi Fleet Center', criticality: 'High',
                assigned_to: 'Amit Singh', employee_id: 'EMP003789', department: 'Sales',
                purchase_date: '2023-03-10', purchase_price: 1650000, warranty_until: '2026-03-10',
                description: 'Electric vehicle for sales team'
            },
            {
                serial_number: 'CHN-MC001', type: 'Machinery', brand: 'L&T', model: 'Excavator 320D',
                status: 'UnderMaintenance', location: 'Chennai Construction Site', criticality: 'Critical',
                assigned_to: 'Unassigned', employee_id: '', department: 'Construction',
                purchase_date: '2022-06-15', purchase_price: 9500000, warranty_until: '2025-06-15',
                description: 'Heavy-duty excavator for construction'
            },
            {
                serial_number: 'BLR-SV001', type: 'Server', brand: 'Dell', model: 'PowerEdge R750',
                status: 'Active', location: 'Bangalore Data Center', criticality: 'Critical',
                assigned_to: 'IT Infrastructure Team', employee_id: 'TEAM001', department: 'IT Operations',
                purchase_date: '2023-09-10', purchase_price: 450000, warranty_until: '2026-09-10',
                description: 'High-performance server'
            },
            // Available Assets
            {
                serial_number: 'MUM-LT005', type: 'Laptop', brand: 'Dell', model: 'Inspiron 15',
                status: 'Available', location: 'Mumbai Warehouse', criticality: 'Medium',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-04-15', purchase_price: 65000, warranty_until: '2026-04-15',
                description: 'Available for assignment'
            },
            {
                serial_number: 'DEL-LT006', type: 'Laptop', brand: 'HP', model: 'Pavilion 14',
                status: 'Available', location: 'Delhi Warehouse', criticality: 'Medium',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-05-20', purchase_price: 58000, warranty_until: '2026-05-20',
                description: 'Compact laptop for office work'
            },
            {
                serial_number: 'BLR-PR002', type: 'Printer', brand: 'HP', model: 'LaserJet Pro',
                status: 'Available', location: 'Bangalore Warehouse', criticality: 'Low',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-06-10', purchase_price: 25000, warranty_until: '2026-06-10',
                description: 'Professional laser printer'
            },
            {
                serial_number: 'CHN-LT007', type: 'Laptop', brand: 'Lenovo', model: 'IdeaPad 5',
                status: 'Available', location: 'Chennai Warehouse', criticality: 'Medium',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-07-05', purchase_price: 62000, warranty_until: '2026-07-05',
                description: 'Versatile laptop for business use'
            },
            {
                serial_number: 'HYD-MN001', type: 'Monitor', brand: 'Samsung', model: '24 inch LED',
                status: 'Available', location: 'Hyderabad Warehouse', criticality: 'Low',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-08-01', purchase_price: 18000, warranty_until: '2026-08-01',
                description: '24-inch LED monitor'
            },
            {
                serial_number: 'PUN-LT008', type: 'Laptop', brand: 'Acer', model: 'Aspire 5',
                status: 'Available', location: 'Pune Warehouse', criticality: 'Medium',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-08-15', purchase_price: 55000, warranty_until: '2026-08-15',
                description: 'Budget-friendly laptop'
            },
            {
                serial_number: 'KOL-PR003', type: 'Printer', brand: 'Canon', model: 'PIXMA G3000',
                status: 'Available', location: 'Kolkata Warehouse', criticality: 'Low',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-09-01', purchase_price: 15000, warranty_until: '2026-09-01',
                description: 'Inkjet printer for office use'
            },
            {
                serial_number: 'BLR-MN002', type: 'Monitor', brand: 'LG', model: '22 inch IPS',
                status: 'Available', location: 'Bangalore Warehouse', criticality: 'Low',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-09-10', purchase_price: 16000, warranty_until: '2026-09-10',
                description: 'IPS monitor for design work'
            },
            {
                serial_number: 'MUM-KB001', type: 'Equipment', brand: 'Logitech', model: 'Wireless Keyboard',
                status: 'Available', location: 'Mumbai Warehouse', criticality: 'Low',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-09-15', purchase_price: 3000, warranty_until: '2026-09-15',
                description: 'Wireless keyboard and mouse combo'
            },
            {
                serial_number: 'DEL-MS001', type: 'Equipment', brand: 'Logitech', model: 'Wireless Mouse',
                status: 'Available', location: 'Delhi Warehouse', criticality: 'Low',
                assigned_to: 'Unassigned', employee_id: '', department: '',
                purchase_date: '2023-09-20', purchase_price: 1500, warranty_until: '2026-09-20',
                description: 'Ergonomic wireless mouse'
            }
        ];
        
        // Insert assets
        const insertAsset = this.db.prepare(`
            INSERT INTO assets (
                serial_number, type, brand, model, status, location, criticality,
                assigned_to, employee_id, department, purchase_date, purchase_price,
                warranty_until, description
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        let insertedCount = 0;
        for (const asset of assets) {
            try {
                insertAsset.run(
                    asset.serial_number, asset.type, asset.brand, asset.model,
                    asset.status, asset.location, asset.criticality, asset.assigned_to,
                    asset.employee_id, asset.department, asset.purchase_date,
                    asset.purchase_price, asset.warranty_until, asset.description
                );
                insertedCount++;
                console.log(`✅ Inserted: ${asset.serial_number}`);
            } catch (error) {
                if (error.message.includes('UNIQUE constraint failed')) {
                    console.log(`⚠️  Skipped (already exists): ${asset.serial_number}`);
                } else {
                    console.log(`❌ Failed: ${asset.serial_number} - ${error.message}`);
                }
            }
        }
        
        console.log(`📊 Inserted ${insertedCount} assets into SQLite database`);
        
        // Sample employees - More employees for proper assignment
        const employees = [
            { id: 'EMP001234', name: 'Rajesh Kumar', role: 'Senior Developer', department: 'Software Development', email: 'rajesh.kumar@company.com', phone: '+91-9876543210' },
            { id: 'EMP002156', name: 'Priya Sharma', role: 'Financial Analyst', department: 'Finance', email: 'priya.sharma@company.com', phone: '+91-9876543211' },
            { id: 'EMP003789', name: 'Amit Singh', role: 'Sales Manager', department: 'Sales', email: 'amit.singh@company.com', phone: '+91-9876543212' },
            { id: 'TEAM001', name: 'IT Infrastructure Team', role: 'System Admin', department: 'IT Operations', email: 'it-team@company.com', phone: '+91-9876543213' },
            { id: 'EMP004567', name: 'Arjun Reddy', role: 'Full Stack Developer', department: 'Software Development', email: 'arjun.reddy@company.com', phone: '+91-9876543214' },
            { id: 'EMP005678', name: 'Kavya Nair', role: 'UI/UX Designer', department: 'Design', email: 'kavya.nair@company.com', phone: '+91-9876543215' },
            { id: 'EMP006789', name: 'Rohit Gupta', role: 'Data Analyst', department: 'Analytics', email: 'rohit.gupta@company.com', phone: '+91-9876543216' },
            { id: 'EMP007890', name: 'Meera Joshi', role: 'HR Manager', department: 'Human Resources', email: 'meera.joshi@company.com', phone: '+91-9876543217' },
            { id: 'EMP008901', name: 'Vikram Yadav', role: 'Network Admin', department: 'Infrastructure', email: 'vikram.yadav@company.com', phone: '+91-9876543218' },
            { id: 'EMP009012', name: 'Anita Desai', role: 'Business Analyst', department: 'Business Development', email: 'anita.desai@company.com', phone: '+91-9876543219' }
        ];
        
        const insertEmployee = this.db.prepare(`
            INSERT OR IGNORE INTO employees (id, name, role, department, email, phone)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        
        employees.forEach(emp => {
            insertEmployee.run(emp.id, emp.name, emp.role, emp.department, emp.email, emp.phone);
        });
        
        console.log(`✅ Inserted ${employees.length} employees`);
    }

    getStats() {
        const assetCount = this.db.prepare('SELECT COUNT(*) as count FROM assets').get();
        const employeeCount = this.db.prepare('SELECT COUNT(*) as count FROM employees').get();
        
        const statusCounts = this.db.prepare(`
            SELECT status, COUNT(*) as count 
            FROM assets 
            GROUP BY status 
            ORDER BY status
        `).all();
        
        return {
            assets: assetCount.count,
            employees: employeeCount.count,
            statusBreakdown: statusCounts
        };
    }

    close() {
        if (this.db) {
            this.db.close();
            console.log('🔌 Database connection closed');
        }
    }
}

module.exports = SQLiteSetup;

// Run setup if called directly
if (require.main === module) {
    const setup = new SQLiteSetup();
    try {
        setup.initialize();
        setup.insertSampleData();
        
        const stats = setup.getStats();
        console.log('\n📊 Database Statistics:');
        console.log(`   Assets: ${stats.assets}`);
        console.log(`   Employees: ${stats.employees}`);
        console.log('\n📋 Assets by Status:');
        stats.statusBreakdown.forEach(item => {
            console.log(`   ${item.status}: ${item.count}`);
        });
        
        console.log('\n🎉 SQLite setup completed successfully!');
        
    } catch (error) {
        console.error('❌ Setup failed:', error);
    } finally {
        setup.close();
    }
}
