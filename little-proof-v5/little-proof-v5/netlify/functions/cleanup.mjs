import { getStore } from '@netlify/blobs';
export default async ()=>{const s=getStore({name:'little-proof-sessions-v3',consistency:'strong'});const now=Date.now();for await(const page of s.list({paginate:true})){for(const {key} of page.blobs){if(/^[a-z0-9]{8,10}-[a-f0-9]{48}$/.test(key)&&parseInt(key.split('-')[0],36)<=now)await s.delete(key)}}return new Response('OK')};
export const config={schedule:'@hourly'};
