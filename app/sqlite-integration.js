// SQLite Integration for Asset360
// This will work with both localStorage and SQLite backend

class Asset360SQLiteIntegration {
    constructor() {
        this.baseURL = 'http://localhost:4004/api';
        this.sqliteAvailable = false;
        this.checkSQLiteAvailability();
    }

    async checkSQLiteAvailability() {
        try {
            const response = await fetch(`${this.baseURL}/health`);
            if (response.ok) {
                const data = await response.json();
                this.sqliteAvailable = data.database === 'sqlite';
                console.log('✅ SQLite backend available');
                this.showDatabaseStatus('SQLite Database Connected', 'success');
            }
        } catch (error) {
            this.sqliteAvailable = false;
            console.log('⚠️ SQLite backend not available, using localStorage');
            this.showDatabaseStatus('Using Local Storage', 'info');
        }
    }

    showDatabaseStatus(message, type) {
        // Create status indicator in the UI
        const statusDiv = document.createElement('div');
        statusDiv.id = 'db-status';
        statusDiv.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            padding: 8px 16px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            z-index: 9999;
            ${type === 'success' ? 'background: #4CAF50; color: white;' : 'background: #2196F3; color: white;'}
        `;
        statusDiv.textContent = message;
        
        // Remove existing status
        const existing = document.getElementById('db-status');
        if (existing) existing.remove();
        
        document.body.appendChild(statusDiv);
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            if (statusDiv.parentNode) {
                statusDiv.parentNode.removeChild(statusDiv);
            }
        }, 3000);
    }

    // Get all assets
    async getAllAssets() {
        if (this.sqliteAvailable) {
            try {
                const response = await fetch(`${this.baseURL}/assets`);
                if (response.ok) {
                    const data = await response.json();
                    return { data: data.data, source: 'sqlite' };
                }
            } catch (error) {
                console.log('SQLite fetch failed, falling back to localStorage');
                this.sqliteAvailable = false;
            }
        }
        
        // Fallback to localStorage
        const assets = JSON.parse(localStorage.getItem('asset360_data') || '[]');
        return { data: assets, source: 'localStorage' };
    }

    // Create asset
    async createAsset(asset) {
        if (this.sqliteAvailable) {
            try {
                const response = await fetch(`${this.baseURL}/assets`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(asset)
                });
                
                if (response.ok) {
                    const data = await response.json();
                    this.showDatabaseStatus('Asset saved to SQLite', 'success');
                    return { data: data.data, source: 'sqlite' };
                }
            } catch (error) {
                console.log('SQLite create failed, falling back to localStorage');
                this.sqliteAvailable = false;
            }
        }
        
        // Fallback to localStorage
        const assets = JSON.parse(localStorage.getItem('asset360_data') || '[]');
        const newAsset = { ...asset, ID: Date.now() };
        assets.push(newAsset);
        localStorage.setItem('asset360_data', JSON.stringify(assets));
        this.showDatabaseStatus('Asset saved to Local Storage', 'info');
        return { data: newAsset, source: 'localStorage' };
    }

    // Update asset
    async updateAsset(id, asset) {
        if (this.sqliteAvailable) {
            try {
                const response = await fetch(`${this.baseURL}/assets/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(asset)
                });
                
                if (response.ok) {
                    const data = await response.json();
                    this.showDatabaseStatus('Asset updated in SQLite', 'success');
                    return { data: data.data, source: 'sqlite' };
                }
            } catch (error) {
                console.log('SQLite update failed, falling back to localStorage');
                this.sqliteAvailable = false;
            }
        }
        
        // Fallback to localStorage
        const assets = JSON.parse(localStorage.getItem('asset360_data') || '[]');
        const index = assets.findIndex(a => a.ID == id);
        if (index !== -1) {
            assets[index] = { ...assets[index], ...asset, ID: parseInt(id) };
            localStorage.setItem('asset360_data', JSON.stringify(assets));
            this.showDatabaseStatus('Asset updated in Local Storage', 'info');
            return { data: assets[index], source: 'localStorage' };
        }
        throw new Error('Asset not found');
    }

    // Delete asset
    async deleteAsset(id) {
        if (this.sqliteAvailable) {
            try {
                const response = await fetch(`${this.baseURL}/assets/${id}`, {
                    method: 'DELETE'
                });
                
                if (response.ok) {
                    this.showDatabaseStatus('Asset deleted from SQLite', 'success');
                    return { source: 'sqlite' };
                }
            } catch (error) {
                console.log('SQLite delete failed, falling back to localStorage');
                this.sqliteAvailable = false;
            }
        }
        
        // Fallback to localStorage
        const assets = JSON.parse(localStorage.getItem('asset360_data') || '[]');
        const index = assets.findIndex(a => a.ID == id);
        if (index !== -1) {
            assets.splice(index, 1);
            localStorage.setItem('asset360_data', JSON.stringify(assets));
            this.showDatabaseStatus('Asset deleted from Local Storage', 'info');
            return { source: 'localStorage' };
        }
        throw new Error('Asset not found');
    }

    // Assign asset
    async assignAsset(id, assignmentData) {
        if (this.sqliteAvailable) {
            try {
                const response = await fetch(`${this.baseURL}/assets/${id}/assign`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(assignmentData)
                });
                
                if (response.ok) {
                    this.showDatabaseStatus(`Asset assigned in SQLite`, 'success');
                    return { source: 'sqlite' };
                }
            } catch (error) {
                console.log('SQLite assign failed, falling back to localStorage');
                this.sqliteAvailable = false;
            }
        }
        
        // Fallback to localStorage
        const assets = JSON.parse(localStorage.getItem('asset360_data') || '[]');
        const index = assets.findIndex(a => a.ID == id);
        if (index !== -1) {
            assets[index] = {
                ...assets[index],
                Status: 'Active',
                AssignedTo: assignmentData.AssignedTo,
                EmployeeID: assignmentData.EmployeeID,
                Department: assignmentData.Department,
                Location: assignmentData.Location || assets[index].Location
            };
            localStorage.setItem('asset360_data', JSON.stringify(assets));
            this.showDatabaseStatus(`Asset assigned in Local Storage`, 'info');
            return { source: 'localStorage' };
        }
        throw new Error('Asset not found');
    }

    // Get KPIs
    async getKPIs() {
        if (this.sqliteAvailable) {
            try {
                const response = await fetch(`${this.baseURL}/kpis`);
                if (response.ok) {
                    const data = await response.json();
                    return { data: data.data, source: 'sqlite' };
                }
            } catch (error) {
                console.log('SQLite KPI fetch failed, falling back to localStorage');
                this.sqliteAvailable = false;
            }
        }
        
        // Fallback to localStorage
        const assets = JSON.parse(localStorage.getItem('asset360_data') || '[]');
        const kpis = {
            totalAssets: assets.length,
            activeAssets: assets.filter(a => a.Status === 'Active').length,
            availableAssets: assets.filter(a => a.Status === 'Available').length,
            maintenanceAssets: assets.filter(a => a.Status === 'UnderMaintenance').length,
            criticalAssets: assets.filter(a => a.Criticality === 'Critical').length
        };
        return { data: kpis, source: 'localStorage' };
    }

    // Sync localStorage to SQLite (when SQLite becomes available)
    async syncToSQLite() {
        if (!this.sqliteAvailable) return false;
        
        try {
            const localAssets = JSON.parse(localStorage.getItem('asset360_data') || '[]');
            let syncCount = 0;
            
            for (const asset of localAssets) {
                try {
                    await this.createAsset(asset);
                    syncCount++;
                } catch (error) {
                    console.log(`Failed to sync asset ${asset.SerialNumber}`);
                }
            }
            
            this.showDatabaseStatus(`Synced ${syncCount} assets to SQLite`, 'success');
            return true;
        } catch (error) {
            console.error('Sync failed:', error);
            return false;
        }
    }

    // Get database status
    getStatus() {
        return {
            sqliteAvailable: this.sqliteAvailable,
            currentSource: this.sqliteAvailable ? 'sqlite' : 'localStorage'
        };
    }
}

// Global instance
window.Asset360DB = new Asset360SQLiteIntegration();
