const admin = require('firebase-admin');
module.exports = async (req,res) => {
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json; charset=utf-8');
 const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data));};
 if(req.method!=='GET') return send(405,{error:'Method not allowed'});
 const date = new URL(req.url,'http://localhost').searchParams.get('date');
 if(!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return send(400,{error:'Invalid date'});
 try {
  if(!admin.apps.length) admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)),databaseURL:process.env.REACT_APP_FIREBASE_DATABASE_URL});
  const data=(await admin.database().ref('bookings').orderByChild('date').equalTo(date).once('value')).val()||{};
  const slots=new Map();
  for(const b of Object.values(data)) {if(!b || b.status==='cancelled' || !['VR','PS5','Billiard','Autosim','PC'].includes(b.service) || !/^(1[2-9]|2[0-3]):(00|30)$/.test(b.time)) continue; const key=`${b.service}/${b.time}`;const q=Math.max(1,Number(b.quantity)||1); const item=slots.get(key)||{service:b.service,date,time:b.time,quantity:0};item.quantity+=q;slots.set(key,item);}
  return send(200,{slots:[...slots.values()]});
 } catch(e){console.error('Availability failed:',e.code||e.name);return send(503,{error:'Availability unavailable'});}
};
