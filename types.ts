
export interface FlooringSample {
  styleName: string;
  colorName: string;
  imageUrl?: string;
}

export interface Transaction {
  id: string;
  sample: FlooringSample;
  customerName: string;
  customerPhone: string;
  checkoutDate: string;
  checkinDate?: string;
  status: 'checked-out' | 'returned';
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  SCANNER = 'SCANNER',
  HISTORY = 'HISTORY'
}
