namespace asset360;

type ID : Integer;

entity Asset {
      key ID        : ID         @title: 'Asset ID';
      Type          : String     @title: 'Asset Type' @mandatory;
      SerialNumber  : String     @title: 'Serial Number' @mandatory;
      Brand         : String;
      Model         : String;
      Description   : String(1000) @title: 'Asset Description';
      PurchaseDate  : Date      @title: 'Purchased On' @mandatory;
      PurchasePrice : Decimal(15,2) @title: 'Purchase Price';
      Currency      : String(3) default 'USD';
      WarrantyUntil : Date     @title : 'Warranty Upto';
      Status        : String default 'Active';
    Location      : String;
    LocationType : String;

    isRemote      : Boolean    @title: 'Is Remote?';
    Criticality   : String;

    // Current Assignment Info (for quick access)
    AssignedTo    : String     @title: 'Currently Assigned To';
    EmployeeID    : String     @title: 'Employee ID';
    Department    : String     @title: 'Department';

    Assignments   : Composition of many Assignment on Assignments.AssetID = $self;
    Maintenances  : Composition of many Maintenance on Maintenances.AssetID = $self;
    Decommission  : Composition of one Decommission on Decommission.AssetID = $self;
}


entity Assignment {
  key ID            : ID;
      AssetID       : Association to Asset;
      AssignedTo    : Association to Employee;
      AssignedDate  : Date;
      ReturnedDate  : Date;
      Notes         : String(500);
      AssignmentType: String;
}

entity Employee {
    key ID          : String(10);  // Changed to support more digits like EMP0001234
    EmpName         : String;
    Role            : String;
    Department      : String;
    Email           : String;
    Phone           : String;
}

entity Maintenance {
  key ID            : ID;
      AssetID       : Association to Asset;
      StartDate     : Date;
      EndDate       : Date;
      Description   : String(1000);
      ServiceCost   : Decimal(10,2) @title : 'Service Cost';
      Currency      : String(3) default 'USD';
      Vendor        : String;
      VendorContact : String;
      MaintenanceType: String;
      Status        : String;
      Priority      : String;
      TechnicianNotes: String(2000);
      PartsReplaced : String(1000);
}

entity Decommission {
  key ID            : ID;
      AssetID       : Association to Asset;
      DecommDate    : Date @title : 'Decommisioned Date';
      Reason        : String;
      ScrapValue    : Decimal(10,2);
}
