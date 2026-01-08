
export enum Role {
  ADMIN = 'Admin',
  PURCHASE = 'Purchase',
  STORE = 'Storekeeper',
  WORKSHOP = 'Workshop',
  QC = 'QC Inspector',
  DISPATCH = 'Dispatch',
}

export interface PermissionSet {
  create: boolean;
  read: boolean;
  update: boolean;
  delete: boolean;
  approve: boolean;
  print: boolean;
}

export interface ModulePermissions {
  [moduleId: string]: PermissionSet;
}

export interface LoginAudit {
  id: string;
  timestamp: string;
  ip: string;
  device: string;
  status: 'Success' | 'Failed';
}

export interface User {
  id: string;
  username: string;
  role: Role;
  enabledModules: string[];
  permissions: ModulePermissions;
  is2FAEnabled: boolean;
  status: 'Active' | 'Suspended';
  lastLogin?: string;
}

export interface Item {
  id: string;
  sku: string;
  name: string;
  uom: string;
  stock: number;
  reorderLevel: number;
  unitPrice: number;
  type: 'Raw' | 'Finished' | 'Component';
  binLocation?: string;
}

export interface BOM {
  id: string;
  finishedGoodId: string;
  components: { itemId: string; qty: number }[];
}

export interface StockMovement {
  id: string;
  itemId: string;
  itemName: string;
  type: 'IN' | 'OUT';
  qty: number;
  reference: string;
  date: string;
  balanceAfter: number;
}

export interface Quotation {
  id: string;
  rfqId: string;
  supplier: string;
  price: number;
  leadTimeDays: number;
  status: 'Pending' | 'Selected' | 'Rejected';
}

export interface RFQ {
  id: string;
  rfqNumber: string;
  supplier: string;
  items: { name: string; qty: number }[];
  status: 'Sent' | 'Quoted' | 'Converted';
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  status: 'Draft' | 'Approved' | 'Received' | 'Closed';
  items: { itemId: string; name: string; qty: number; rate: number }[];
  totalValue: number;
  createdAt: string;
  expectedDate?: string;
  isEmergency?: boolean;
  requiresAdminApproval?: boolean;
}

export interface WorkOrder {
  id: string;
  woNumber: string;
  itemId: string;
  qty: number;
  status: 'Planned' | 'In Progress' | 'QC Pending' | 'Completed';
  bomId: string;
  operations: { name: string; status: 'Pending' | 'Done'; timeLogs?: number }[];
}

export interface QCReport {
  id: string;
  qcNumber: string;
  targetId: string;
  targetType: 'GRN' | 'WO';
  status: 'Pass' | 'Fail' | 'Hold';
  inspector: string;
  parameters: { name: string; value: string; result: 'Pass' | 'Fail' }[];
  date: string;
}

export interface Dispatch {
  id: string;
  dispatchNumber: string;
  customerId: string;
  status: 'Picking' | 'Packed' | 'Shipped' | 'Delivered';
  items: { itemId: string; qty: number }[];
  carrier?: string;
  trackingNo?: string;
}
