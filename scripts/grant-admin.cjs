// Run only on a trusted administrator machine; never expose this as an HTTP endpoint.
require('dotenv').config();
const admin=require('firebase-admin');
(async()=>{
 const email=process.argv[2];if(!email)throw new Error('Usage: node scripts/grant-admin.cjs email@example.com');
 const key=process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
 admin.initializeApp({credential:key?admin.credential.cert(JSON.parse(key)):admin.credential.applicationDefault()});
 const user=await admin.auth().getUserByEmail(email);
 await admin.auth().setCustomUserClaims(user.uid,{...user.customClaims,admin:true});
 console.log('Admin role assigned. Sign out and sign in again.');
})().catch(e=>{console.error(e.code||e.message);process.exitCode=1;});
