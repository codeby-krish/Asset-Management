const cds = require('@sap/cds');

module.exports = cds.service.impl(async function() {
  const { Assets, Assignments, Employees, Maintenances, Decommissions } = this.entities;

  // Before creating an asset, validate required fields
  this.before('CREATE', 'Assets', async (req) => {
    const asset = req.data;

    // Validate serial number uniqueness
    const existing = await SELECT.one.from(Assets).where({ SerialNumber: asset.SerialNumber });
    if (existing) {
      req.error(400, `Asset with serial number ${asset.SerialNumber} already exists`);
    }

    // Set default values
    if (!asset.Status) asset.Status = 'Active';
    if (!asset.PurchaseDate) asset.PurchaseDate = new Date().toISOString().split('T')[0];
  });

  // Before updating asset status, validate business rules
  this.before('UPDATE', 'Assets', async (req) => {
    const asset = req.data;

    if (asset.Status) {
      // Check if asset has active assignments when trying to retire
      if (asset.Status === 'Retired') {
        const activeAssignment = await SELECT.one.from(Assignments)
          .where({ AssetID_ID: req.params[0], ReturnedDate: null });

        if (activeAssignment) {
          req.error(400, 'Cannot retire asset with active assignments');
        }
      }
    }
  });

  // Custom action: Decommission Asset
  this.on('decommissionAsset', async (req) => {
    const { assetID } = req.data;

    // Check if asset exists
    const asset = await SELECT.one.from(Assets).where({ ID: assetID });
    if (!asset) {
      req.error(404, 'Asset not found');
    }

    // Check for active assignments
    const activeAssignment = await SELECT.one.from(Assignments)
      .where({ AssetID_ID: assetID, ReturnedDate: null });

    if (activeAssignment) {
      req.error(400, 'Cannot decommission asset with active assignments');
    }

    // Update asset status to Retired
    await UPDATE(Assets).set({ Status: 'Retired' }).where({ ID: assetID });

    // Create decommission record
    await INSERT.into(Decommissions).entries({
      AssetID_ID: assetID,
      DecommDate: new Date().toISOString().split('T')[0],
      Reason: 'Decommissioned via action',
      ScrapValue: 0
    });

    return 'Asset decommissioned successfully';
  });

});
