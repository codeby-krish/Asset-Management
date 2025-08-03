using { asset360 as my } from '../db/schema';

service Asset360Service {
  entity Assets         as projection on my.Asset;
  entity Assignments    as projection on my.Assignment;
  entity Employees      as projection on my.Employee;
  entity Maintenances   as projection on my.Maintenance;
  entity Decommissions  as projection on my.Decommission;

  action decommissionAsset(assetID: Integer) returns String;

}
