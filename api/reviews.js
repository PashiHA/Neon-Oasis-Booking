// Optional Google Places integration, independent from the booking API.
// Configure server-only GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID.
module.exports = async function reviews(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type','application/json; charset=utf-8');
 const send=(status,data)=>{res.statusCode=status;res.end(JSON.stringify(data));};
 if(req.method!=='GET')return send(405,{error:'Method not allowed'});
 const key=process.env.GOOGLE_PLACES_API_KEY, id=process.env.GOOGLE_PLACE_ID;
 if(!key||!id)return send(503,{error:'Google reviews not configured'});
 try{
  const result=await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=ru`,{headers:{'X-Goog-Api-Key':key,'X-Goog-FieldMask':'rating,userRatingCount,reviews,attributions'},signal:AbortSignal.timeout(8000)});
  if(!result.ok)return send(502,{error:'Google reviews unavailable'});
  const data=await result.json();return send(200,{rating:data.rating,userRatingCount:data.userRatingCount,reviews:data.reviews||[],attributions:data.attributions||[]});
 }catch{return send(502,{error:'Google reviews unavailable'});}
};
