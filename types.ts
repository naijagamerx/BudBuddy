export interface Effects {
  [key: string]: string;
}

export interface Strain {
  name: string;
  img_url: string;
  type: string;
  thc_level: string;
  most_common_terpene?: string;
  description: string;
  effects: Effects;
}

export enum AppState {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  DETAILS = 'DETAILS'
}

export interface User {
  username: string;
  role: 'admin' | 'user';
}