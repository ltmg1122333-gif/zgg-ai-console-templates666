// series 按 UTC 小时排序，price 单位元，sales 为小时销量，rating 为五星评分。
window.RIVAL_MOCK = (() => {
 let seed=421;
 function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
 const range={days:7,start:'2026-11-24'};
 const rows=[
  ['nova','NOVA','穹顶阅读灯','#7AA2F7',189,48],
  ['lumo','LUMO','褶面吊灯','#EBB577',249,96],
  ['orbi','ORBI','双环壁灯','#B6B4DC',329,-1],
  ['vale','VALE','蘑菇桌灯','#92C8A7',149,-1],
  ['kivo','KIVO','折页氛围灯','#DD9E9C',219,-1],
  ['aera','AERA','球形落地灯','#ACC8CF',289,-1]
 ];
 const rivals=rows.map(([id,name,title,hue,base,drop],i)=>{
  let price=base,rating=4.8,revision=0;
  const series=Array.from({length:168},(_,hour)=>{
   const imgChange=hour>0&&(hour===35+i*6||hour===118+i*3);
   if(imgChange)revision++;
   if(hour===drop)price=Math.round(price*.87);
   else if(hour>0&&(hour+i*3)%19===0)price+=random()>.5?3:-2;
   if(hour>0&&(hour+i)%31===0)rating=Math.min(5,Math.max(4,Math.round((rating+(random()>.5?.1:-.1))*10)/10));
   const sales=Math.max(1,Math.round(16+i*2+8*Math.sin(hour*.24+i)+random()*12+(drop>=0&&hour>=drop?12:0)));
   return {t:Date.parse(range.start+'T00:00:00Z')+hour*3600000,price,sales,rating,imgChange,revision};
  });
  return {id,name,title,hue,series};
 });
 return {range,rivals,failedId:'aera'};
})();
