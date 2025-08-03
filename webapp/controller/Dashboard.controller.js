sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast"
], function (Controller, JSONModel, MessageToast) {
    "use strict";

    return Controller.extend("asset360.controller.Dashboard", {

        onInit: function () {
            // Create dashboard model for KPIs
            var oDashboardModel = new JSONModel({
                totalAssets: 0,
                activeAssets: 0,
                maintenanceAssets: 0,
                criticalAssets: 0
            });
            this.getView().setModel(oDashboardModel, "dashboardModel");

            // Load dashboard data
            this._loadDashboardData();
        },

        _loadDashboardData: function () {
            var oModel = this.getView().getModel();
            var oDashboardModel = this.getView().getModel("dashboardModel");

            // Get total assets count
            oModel.bindList("/Assets").requestContexts().then(function (aContexts) {
                var iTotalAssets = aContexts.length;
                var iActiveAssets = 0;
                var iMaintenanceAssets = 0;
                var iCriticalAssets = 0;

                // Count different asset types
                aContexts.forEach(function (oContext) {
                    var oAsset = oContext.getObject();
                    if (oAsset.Status === "Active") {
                        iActiveAssets++;
                    } else if (oAsset.Status === "UnderMaintenance") {
                        iMaintenanceAssets++;
                    }
                    if (oAsset.Criticality === "Critical") {
                        iCriticalAssets++;
                    }
                });

                // Update dashboard model
                oDashboardModel.setData({
                    totalAssets: iTotalAssets,
                    activeAssets: iActiveAssets,
                    maintenanceAssets: iMaintenanceAssets,
                    criticalAssets: iCriticalAssets
                });
            });
        },

        onRefresh: function () {
            this._loadDashboardData();
            this.getView().getModel().refresh();
            MessageToast.show("Dashboard refreshed");
        },

        onSettings: function () {
            MessageToast.show("Settings functionality coming soon");
        },

        onTilePress: function (oEvent) {
            var sTitle = oEvent.getSource().getTitle();
            MessageToast.show("Tile pressed: " + sTitle);
            // TODO: Navigate to detailed view
        },

        onAssetPress: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();
            var sAssetId = oContext.getProperty("ID");
            MessageToast.show("Asset selected: " + sAssetId);
            // TODO: Navigate to asset detail view
        },

        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("query");
            var oTable = this.byId("assetsTable");
            var oBinding = oTable.getBinding("items");

            if (sQuery) {
                var aFilters = [
                    new sap.ui.model.Filter("SerialNumber", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Type", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Brand", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("Model", sap.ui.model.FilterOperator.Contains, sQuery)
                ];
                var oFilter = new sap.ui.model.Filter({
                    filters: aFilters,
                    and: false
                });
                oBinding.filter(oFilter);
            } else {
                oBinding.filter([]);
            }
        },

        onViewAllAssets: function () {
            MessageToast.show("Navigate to Assets List view");
            // TODO: Navigate to assets list view
        },

        formatStatus: function (sStatus) {
            switch (sStatus) {
                case "Active":
                    return "Success";
                case "UnderMaintenance":
                    return "Warning";
                case "Retired":
                    return "Error";
                default:
                    return "None";
            }
        },

        formatCriticality: function (sCriticality) {
            switch (sCriticality) {
                case "Critical":
                    return "Error";
                case "High":
                    return "Warning";
                case "Medium":
                    return "Information";
                case "Low":
                    return "Success";
                default:
                    return "None";
            }
        }
    });
});
