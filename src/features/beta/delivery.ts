import { prisma } from "@/lib/prisma";

// The delivery service deduplicates retries using the notice ID.
export async function deliver(enquiry:string) {
  const endpoint=process.env.BKK_MESSAGE_ENDPOINT;
  const token=process.env.BKK_MESSAGE_TOKEN;
  if(!endpoint?.startsWith("https://") || !token) return;
  const row=await prisma.enquiry.findUniqueOrThrow({where:{id:enquiry}});
  const contact=row.details as Record<string,string>;
  const pending=await prisma.notice.findMany({where:{enquiry,sent:null}});
  await Promise.allSettled(pending.map(async notice=>{
    if(notice.message.includes('/api/link/') && (row.status!=='Confirmed'||row.payment==='Paid'||!notice.message.endsWith(contact.token)||!row.expires||row.expires<=new Date()))return;
    if(notice.message.includes('Awaiting confirmation')&&row.status!=='New')return;
    const response=await fetch(endpoint,{method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+token,'Idempotency-Key':notice.id},body:JSON.stringify({channel:notice.channel,to:notice.channel==='Email'?contact.email:contact.phone,message:notice.message})});
    if(response.ok)await prisma.notice.update({where:{id:notice.id},data:{sent:new Date()}});
  }));
}
