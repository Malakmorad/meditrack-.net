export interface ClientBooking {
  id: string | number;
  dependentId?: number;
  dependentName: string;
  employeeId: number;
  employeeName: string;
  employeeSpecialty: string;
  employeeImage: string;
  date: string;
  time: string;
  hours: number;
  pricePerHour: number;
  status: 'pending' | 'accepted' | 'rejected' | 'in_progress';
  faceVerified?: boolean;
  createdAt: string;
}
