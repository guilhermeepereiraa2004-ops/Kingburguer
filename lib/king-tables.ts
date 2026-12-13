import { randomBytes, randomUUID } from 'node:crypto';
import { KingOrderError } from '../domain/king-checkout.ts';
import { adminText } from '../domain/king-admin.ts';
import { validTableToken, type KingTable, type KingWaiterCall } from '../domain/king-tables.ts';
import type { KingPersistence, KingState } from './king-store.ts';

function findTable(state:KingState, token:unknown) {
  if(!validTableToken(token)) throw new KingOrderError('Mesa não encontrada.',404);
  const table=state.tables?.find(item=>item.token===token);
  if(!table) throw new KingOrderError('Mesa não encontrada.',404);
  return table;
}
function tableView(state:KingState, token:unknown) {
  const table=findTable(state,token);
  const call=state.waiterCalls?.find(item=>item.tableId===table.id&&!item.acknowledgedAt);
  return {name:table.name, pending:!!call};
}
function acknowledgeCall(state:KingState, call:KingWaiterCall, now:string) {
  if(call.acknowledgedAt) return;
  call.acknowledgedAt=now;
  state.pushEvents=(state.pushEvents??[]).filter(event=>event.id!==call.id);
  state.pushEvents.push({
    id:randomUUID(), code:call.tableName, kind:'waiter-ack', callId:call.id,
    createdAt:Date.parse(now), delivered:[], attempts:0, nextAttemptAt:0,
  });
}
export function createKingTables(persistence:KingPersistence) {
  return {
    async table(token:unknown) { return tableView(await persistence.read(),token); },
    callWaiter(token:unknown,input:unknown) {
      return persistence.transaction(async({read,write})=>{
        const state=await read(), table=findTable(state,token);
        const requestId=(input as {requestId?:unknown}|null)?.requestId;
        if(typeof requestId!=='string'||!/^[a-f0-9-]{36}$/i.test(requestId)) throw new KingOrderError('Chamado inválido.');
        state.waiterCalls??=[];
        const previous=state.waiterCalls.find(call=>call.requestId===requestId);
        if(previous){
          if(previous.tableId!==table.id) throw new KingOrderError('Chamado de outra mesa.',409);
          return tableView(state,token);
        }
        if(state.waiterCalls.some(call=>call.tableId===table.id&&!call.acknowledgedAt)) return tableView(state,token);
        const call:KingWaiterCall={id:randomUUID(),requestId,tableId:table.id,tableName:table.name,createdAt:new Date().toISOString()};
        state.waiterCalls.unshift(call);
        state.pushEvents??=[];
        state.pushEvents.push({
          id:call.id, code:table.name, kind:'waiter', callId:call.id,
          createdAt:Date.parse(call.createdAt), delivered:[], attempts:0, nextAttemptAt:0,
        });
        await write(state);
        return tableView(state,token);
      });
    },
    manageTable(input:unknown) {
      return persistence.transaction(async({read,write})=>{
        if(!input||typeof input!=='object'||Array.isArray(input)) throw new KingOrderError('Operação inválida.');
        const body=input as Record<string,unknown>, state=await read(), now=new Date().toISOString();
        state.tables??=[];state.waiterCalls??=[];
        if(body.action==='acknowledge'){
          const call=state.waiterCalls.find(call=>call.id===body.id);
          if(!call) throw new KingOrderError('Chamado não encontrado.',404);
          acknowledgeCall(state,call,now);
        }else if(body.action==='create'){
          const id=adminText(body.id,'o identificador',36);
          if(!/^[a-f0-9-]{36}$/i.test(id)) throw new KingOrderError('Identificador inválido.');
          const name=adminText(body.name,'o nome da mesa',40);
          if(state.deletedTableIds?.includes(id)) throw new KingOrderError('Este cadastro foi excluído. Atualize o painel para criar outra mesa.',409);
          const previous=state.tables.find(table=>table.id===id);
          if(previous){
            if(previous.name!==name) throw new KingOrderError('A mesa já foi cadastrada com outro nome.',409);
            return previous;
          }
          if(state.tables.some(table=>table.name.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))) throw new KingOrderError('Já existe uma mesa com esse nome.',409);
          const table:KingTable={id,name,token:randomBytes(32).toString('hex'),createdAt:now};
          state.tables.push(table);
          await write(state);
          return table;
        }else{
          const table=state.tables.find(table=>table.id===body.id);
          if(!table){
            if(body.action==='delete'&&state.deletedTableIds?.includes(String(body.id))) return {ok:true};
            throw new KingOrderError('Mesa não encontrada.',404);
          }
          if(body.action==='delete'){
            state.deletedTableIds??=[];
            state.deletedTableIds.push(table.id);
            for(const call of state.waiterCalls.filter(call=>call.tableId===table.id&&!call.acknowledgedAt)) acknowledgeCall(state,call,now);
            state.tables=state.tables.filter(item=>item.id!==table.id);
          }else if(body.action==='rename'){
            const name=adminText(body.name,'o nome da mesa',40);
            if(state.tables.some(item=>item.id!==table.id&&item.name.toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))) throw new KingOrderError('Já existe uma mesa com esse nome.',409);
            table.name=name;
          }else throw new KingOrderError('Operação de mesa inválida.');
        }
        await write(state);
        return {ok:true};
      });
    },
  };
}
