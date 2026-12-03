export interface Account {
  credentialId: number;
  active: boolean;
}

export interface Accounts {
  list(): Account[];
}
