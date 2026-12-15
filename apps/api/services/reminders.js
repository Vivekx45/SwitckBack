const {model,User,RoadmapTask,mongoose}=require('./workspace')
const {Job,Application}=require('../routes/employment')
const Reminder=model('Reminder',{key:String,title:String,due:Date,tab:String,dismissed:Boolean},[[{userId:1,key:1},{unique:true}],[{due:1},{expireAfterSeconds:2592000}]])
const pending=new Map()
function sync(userId){
 const key=String(userId)
 if(!pending.has(key)) pending.set(key,reconcile(userId).finally(()=>pending.delete(key)))
 return pending.get(key)
}
async function reconcile(userId){
 const q={userId}
 const [tasks,jobs,applications]=await Promise.all([
 RoadmapTask.find({...q,isCompleted:false,remindAt:{$ne:null}}),
 Job.find(q),Application.find(q)])
 const current=[]
 function add(source,title,date,tab){
 if(!date||+date<Date.now()-30*86400000)return
 current.push({key:source+'-'+date.getTime(),title,due:date,tab})
 }
 for(const t of tasks)add(t.id,t.title,t.remindAt,'Planner')
 for(const job of jobs){
 const a=applications.find(a=>a.job===job.id)
 const label=job.title+' · '+job.employer
 if(!a||['Saved','Preparing'].includes(a.stage))add(job.id,'Application deadline · '+label,job.deadline,'Jobs')
 if(a&&!['Rejected','Withdrawn','Offer'].includes(a.stage))add(a.id,'Follow up · '+label,a.next,'Jobs')
 }
 const saved=await Reminder.find(q)
 const active=new Set(current.map(r=>r.key))
 const stale=saved.filter(r=>!active.has(r.key)).map(r=>r._id)
 if(stale.length)await Reminder.deleteMany({...q,_id:{$in:stale}})
 const changes=current.filter(r=>!saved.some(s=>s.key===r.key&&s.title===r.title))
 if(changes.length)await Reminder.bulkWrite(changes.map(r=>({updateOne:{filter:{...q,key:r.key},update:{$set:r},upsert:true}})))
}
let running=false
async function sweep(){
 if(running||mongoose.connection.readyState!==1)return
 running=true
 try{
 const ids=new Set((await Promise.all([RoadmapTask.distinct('userId',{remindAt:{$ne:null}}),Job.distinct('userId'),Reminder.distinct('userId')])).flat().map(String))
 for(const id of ids)if(await User.exists({_id:id,deleting:{$ne:true}}))await sync(id)
 }finally{running=false}
}
function start(){
 const run=()=>sweep().catch(()=>console.warn('Reminder reconciliation will retry'))
 run()
 setInterval(run,60000).unref()
}
module.exports={Reminder,sync,start}
