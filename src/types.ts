/**
 * Types representing data in the OT Facile application.
 */

export interface Alert {
  id: string;
  source: string;
  detectedDate: string;
  category: string;
  title: string;
  datesText: string;
  dateDebut: string;
  dateFin: string;
  description: string;
  location: string;
  tag: string;
  images: string[];
  links: string[];
  status: 'pending' | 'completed' | 'validated' | 'rejected';
}

export interface User {
  name: string;
  role: string;
  email: string;
  avatar: string;
  organisation: string;
  initials: string;
}

export type ScreenType = 'login' | 'dashboard' | 'edit' | 'complete';
export type DashboardTab = 'dashboard' | 'updates' | 'contact' | 'profile';
