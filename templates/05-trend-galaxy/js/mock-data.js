// volume 为七天搜索量，change7d 为相对前七天的变化率；links 的第三列为关联强度。
window.TREND_MOCK = (() => {
 const clusters=[
  ['折叠水杯','硅胶水杯','口袋杯','随行咖啡杯','露营杯','便携茶杯'],
  ['桌面收纳','抽屉分隔','桌面洞洞板','透明收纳盒','文件架','桌下置物架'],
  ['便携风扇','挂脖风扇','桌面循环扇','折叠风扇','静音风扇','手持小风扇'],
  ['氛围台灯','蘑菇灯','充电阅读灯','折纸灯','床头灯','触控夜灯'],
  ['旅行压缩袋','行李收纳袋','防水干袋','折叠托特包','分装瓶','洗漱包'],
  ['咖啡滤杯','冷萃壶','手冲壶','便携磨豆器','咖啡秤','滤纸收纳']
 ];
 const gains=[.38,.31,.27,.46,.34,.24,.29,.22];
 const words=clusters.flatMap((names,c)=>names.map((text,k)=>{
  const i=c*6+k;
  const change7d=k===0?gains[c]:i===1?gains[6]:i===7?gains[7]:k===5&&c<5?-.04-c*.023:k===4?0:.03+(i%8)*.018;
  const volume=i===0?124000:k===0?97000-c*5300:Math.round(49000/(k*.68+1)+c*340);
  const trend=Array.from({length:7},(_,day)=>Math.round(volume/7*(1+change7d*(day-3)/4+Math.sin(day*2+i)*.035)));
  return {id:'w'+(i+1),text,volume,change7d,trend,cluster:c};
 }));
 const links=[];
 clusters.forEach((_,c)=>{
  const base=c*6;
  for(let k=1;k<=5;k++)links.push([words[base].id,words[base+k].id,.9-k*.06]);
  links.push([words[base+1].id,words[base+2].id,.56],[words[base+3].id,words[base+4].id,.54]);
  links.push([words[base].id,words[((c+1)%6)*6].id,.47]);
 });
 links.push(['w2','w28',.59],['w13','w25',.55]);
 return {window:{endsAt:'+12d23h'},words,links};
})();
