export enum DriverStatus {
  DRIVING = 'Driving',
  PARKED = 'Parked',
  ON_TIME = 'On time',
  DELAYED = 'Delayed',
  ISSUE = 'Issue'
}

export interface Coordinate {
  lat: number;
  lng: number;
}

export interface Order {
  id: string;
  time: string;
  distance: string;
  duration: string;
  pickup: string;
  dropoff: string;
  status: 'active' | 'completed' | 'cancelled' | 'issue';
  issueDescription?: string;
}

export interface Driver {
  id: string;
  name: string;
  avatar: string; // URL
  plateNumber: string;
  status: DriverStatus;
  timeOnline: string;
  location: Coordinate;
  rotation: number; // Heading in degrees
  currentOrder?: Order;
  phoneNumber: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'info' | 'warning' | 'success';
  read: boolean;
}