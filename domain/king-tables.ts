export type KingTable = {id:string; name:string; token:string; createdAt:string};
export type KingWaiterCall = {
  id:string; requestId:string; tableId:string; tableName:string;
  createdAt:string; acknowledgedAt?:string;
};
export const validTableToken = (token:unknown):token is string =>
  typeof token==='string' && /^[a-f0-9]{64}$/.test(token);
export const tablePath = (token:string) => '/mesa/'+token;
