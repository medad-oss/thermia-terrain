/** Routes typées de la pile de navigation (maquette : S1 → S10). */
export type RootStackParamList = {
  Login: undefined;
  Today: undefined;
  Intervention: { id: string };
  Report: { id: string };
  Photos: { id: string };
  Signature: { id: string };
  Recap: { id: string };
  ClientAbsent: { id: string };
  SyncQueue: undefined;
  Help: undefined;
  Success: { id: string; enAttente: number };
};

export type Ecran = keyof RootStackParamList;
