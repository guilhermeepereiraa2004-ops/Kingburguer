import 'server-only';
import {QueueClient} from '@vercel/queue';
export const kingQueue=new QueueClient({region:'iad1'});
