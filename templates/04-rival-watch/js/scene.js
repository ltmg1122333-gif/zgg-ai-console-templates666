// 六件原创灯具，光源、金属表面和投影共享画布坐标。
window.RivalScene = (() => {
 let serial=0;
 function render(r,version=0){
  const id='s'+(++serial),ref=k=>'url(#'+id+k+')';
  const gradient=(k,stops)=>'<linearGradient id="'+id+k+'">'+stops.map(([n,c])=>'<stop offset="'+n+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const m=ref('metal'), b=ref('brass'), pearl=ref('pearl');
  const ellipse=(cx,cy,rx,ry,fill)=>'<ellipse cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
  const path=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
  const wire=(d,color,width)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
  const rib=Array.from({length:31},(_,i)=>{const a=(i-15)/15;return wire('M'+(280+a*14)+' 67 Q'+(280+a*60)+' 100 '+(280+a*83)+' 146',i%2?'#ffffff50':'#16121b66',2);}).join('');
  const stand=path('M276 126h8v74h-8z',b)+ellipse(280,202,36,7,m)+ellipse(280,200,35,5,b);
  const framing=['translate(-25 10) scale(.94)','translate(36 -16) rotate(6 280 138)','translate(-57 -22) scale(1.16)'];
  const designs={
   nova:stand+path('M195 137Q200 66 264 57Q335 45 357 137Z',m)+ellipse(276,137,81,9,'#ede3c9')+ellipse(276,138,65,5,'#fff7d7'),
   lumo:wire('M280 0V67','#4a3732',3)+path('M265 65Q227 84 197 146Q280 169 363 146Q332 84 295 65Z',b)+rib+ellipse(280,146,83,8,'#ffeac2'),
   orbi:wire('M278 67v100',b,11)+'<g transform="rotate(-26 280 138)">'+wire('M280 65a55 73 0 1 1-.1 0',m,13)+wire('M281 69a50 68 0 1 1-.1 0','#f9eacc',3)+'</g><g transform="rotate(28 286 132)">'+wire('M286 89a34 54 0 1 1-.1 0',b,10)+'</g>',
   vale:path('M264 119h30l12 79q-28 17-54 0z',m)+path('M199 128q4-77 80-79 72 0 83 79z',pearl)+ellipse(280,128,81,9,'#c2c4a8')+ellipse(280,129,73,5,'#f5e7cb'),
   kivo:ellipse(280,204,57,7,b)+path('m223 197 36-133 59 14 26 121z',m)+Array.from({length:15},(_,i)=>wire('M'+(259+i*4)+' '+(64+i)+' L'+(224+i*8)+' 197',i%2?'#fff0c1':'#704944',2)).join(''),
   aera:stand+ellipse(282,101,54,55,pearl)+path('M264 151q16 7 33-1l-2 12q-15 6-29 0z',m)
  };
  return '<svg aria-hidden="true" viewBox="0 0 410 260" preserveAspectRatio="xMidYMid slice"><defs>'+gradient('metal',[[0,'#22232b'],[16,r.hue],[42,'#e6e2d9'],[59,r.hue],[83,'#55555f'],[100,'#282933']])+gradient('brass',[[0,'#6a5040'],[26,'#ae8764'],[51,'#fff0c7'],[76,'#b69b72'],[100,'#68564a']])+'<radialGradient id="'+id+'pearl" cx=".32" cy=".25" r=".8"><stop stop-color="#fffae9"/><stop offset=".58" stop-color="'+r.hue+'"/><stop offset="1" stop-color="#68626b"/></radialGradient><radialGradient id="'+id+'room" cx=".74" cy=".33" r=".87"><stop stop-color="'+r.hue+'"/><stop offset=".46" stop-color="'+r.hue+'" stop-opacity=".64"/><stop offset="1" stop-color="#242129"/></radialGradient><filter id="'+id+'soft"><feGaussianBlur stdDeviation="5"/></filter></defs><rect width="410" height="260" fill="#28262d"/><rect width="410" height="260" fill="'+ref('room')+'"/><path d="M220 -18L398 -20 256 210 83 210z" fill="#fff" opacity=".065"/><path d="M0 217l410-24v67H0z" fill="#14151a" opacity=".17"/><g transform="'+framing[version%3]+'"><g opacity=".35" filter="'+ref('soft')+'">'+ellipse(284,208,74,7,'#15121b')+'</g>'+designs[r.id]+'</g></svg>';
 }
 return {render};
})();
