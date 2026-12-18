(function(){
var R=document.documentElement,B=document.body,$=function(s,e){return(e||document).querySelector(s)},$$=function(s,e){return[].slice.call((e||document).querySelectorAll(s))};
var LABS={};LABS[14]=function(document){(function(){var r=document.getElementById('r'),v=document.getElementById('rv'),t=document.getElementById('labtxt');
function d(){var x=+r.value;v.textContent=x;var m=x<=10?'Almost no effect on ABP or COP: the reflexes barely need to act.':x<=20?'COP falls first. The baroreflex and CNS ischaemic response raise peripheral resistance and heart rate to hold ABP.':x<=30?'Compensation is strained. Capillary fluid shift and the delayed ADH and renin–angiotensin reactions must now help.':'Above 30% the loss is fatal unless promptly treated, because of circulatory and respiratory failure.';t.textContent='Blood loss '+x+'%. '+m;}
r.oninput=d;d()})();};
LABS[15]=function(document){(function(){var r=document.getElementById('r'),v=document.getElementById('rv'),t=document.getElementById('labtxt');
function d(){var names=['cardiac depression','vasomotor failure','capillary leak','sludged blood','toxin release','cellular degeneration'];var x=+r.value;v.textContent=x;var s=x===0?'No loops active: compensatory reflexes can still correct the shock (non-progressive stage).':x<=2?'Progressive shock: the loops start to reinforce each other; early therapy is essential.':'Refractory stage: vasoconstrictors stop working, and CO stays low even after the blood volume is restored.';t.textContent=s+(x>0?' Active: '+names.slice(0,x).join(', ')+'.':'');}
r.oninput=d;d()})();};
LABS[16]=function(document){(function(){var r=document.getElementById('r'),v=document.getElementById('rv'),t=document.getElementById('labtxt');
function d(){var x=+r.value;v.textContent=x;var s=x<=100?'Frank–Starling: stroke volume rises as the end-diastolic volume rises.':x<=130?'Dilatation compensates: the heart works higher on the Frank–Starling curve and stroke volume is maintained.':'The Frank–Starling limit is passed: overdistension reduces stroke volume, and decompensation begins.';t.textContent='EDV '+x+'% of normal. '+s;}
r.oninput=d;d()})();};
LABS[17]=function(document){(function(){var r=document.getElementById('r'),v=document.getElementById('rv'),t=document.getElementById('labtxt');
function d(){var x=+r.value;v.textContent=x;var s=x<20?'Usually no symptoms: the brain keeps enough flow.':x<40?'Dizziness, light-headedness and blurred vision appear as the brain is under-perfused.':'Loss of consciousness and postural tone. Recovery is spontaneous once the patient is lying down and the flow returns.';t.textContent='Fall of '+x+'%. '+s;}
r.oninput=d;d()})();};
LABS[1]=function(document){(function(){var svg=document.getElementById('lab'),sl=document.getElementById('sl'),lt=document.getElementById('labtxt');
function draw(){var s=sl.value/100,P=230*(1-.38*s),y0=150+(s<0?-s*22:0),d='',x=0;while(x<600){d+=(d?'L':'M')+x+','+y0+' C'+(x+.3*P)+','+y0+' '+(x+.5*P)+','+(y0-.35*(y0-100))+' '+(x+.62*P)+',100 C'+(x+.65*P)+',70 '+(x+.68*P)+',35 '+(x+.72*P)+',18 C'+(x+.84*P)+',16 '+(x+.95*P)+','+(y0-30)+' '+(x+P)+','+y0+' ';x+=P}
svg.innerHTML='<line x1="0" y1="100" x2="600" y2="100"/><text x="6" y="94">−45 mV threshold</text><path d="'+d+'"/>';
lt.textContent=s<-.15?'Vagal drive: K⁺ channels open (hyperpolarization) and Ca²⁺ channels close, so the slope is flatter and the rate is slower.':s>.15?'Sympathetic drive: K⁺ efflux falls and Ca²⁺ influx rises, so the slope is steeper and the rate is faster.':'At rest vagal inhibition predominates, which keeps the heart rate slow.'}
sl.oninput=draw;draw();
})();};LABS[3]=function(document){(function(){var svg=document.getElementById('lab'),sl=document.getElementById('sl'),tx=document.getElementById('labtxt'),st=1,A=[.5,.78,1],N=['Decreased contractility','Normal contractility','Increased contractility'],bs=[].slice.call(document.querySelectorAll('#ci button'));
function f(x,i){var v=A[i]*(1-Math.exp(-3.4*x));if(i===0&&x>.7)v-=1.6*(x-.7)*(x-.7);return v}
function P(i){var d='';for(var k=0;k<=50;k++){var x=k/50;d+=(k?'L':'M')+(50+x*520)+','+(230-f(x,i)*190)+' '}return d}
function draw(){var x=sl.value/100,h='<line x1="50" y1="230" x2="580" y2="230"/><line x1="50" y1="20" x2="50" y2="230"/><text x="580" y="250" text-anchor="end">Preload (EDV)</text><text x="56" y="16">Stroke volume</text>';
for(var i=0;i<3;i++)h+='<path d="'+P(i)+'"'+(i===st?'':' stroke-opacity=".3" stroke-width="2"')+'/>';
h+='<circle cx="'+(50+x*520)+'" cy="'+(230-f(x,st)*190)+'" r="7" style="fill:var(--r);stroke:none"/>';svg.innerHTML=h;
tx.textContent=N[st]+': '+(x<.25?'low preload gives a small stroke volume.':x<.7?'as preload (EDV) rises, the fibers stretch and the stroke volume increases (Frank–Starling law).':'the curve flattens at high preload'+(st===0?', and a failing ventricle can even fall off.':'.'))+' Higher contractility lifts the whole curve.'}
bs.forEach(function(b,i){b.onclick=function(){st=i;bs.forEach(function(c,j){c.setAttribute('aria-pressed',String(j===i))});draw()}});sl.oninput=draw;draw()})();};LABS[4]=function(document){(function(){var r=document.getElementById('hr'),n=document.getElementById('hrn'),c=document.getElementById('hrc'),t=document.getElementById('labtxt');
function d(){var h=+r.value;n.textContent=h;c.textContent=(60/h).toFixed(2);
t.textContent=h<=100?'Normal range: the filling phases and the diastasis are present. At 75 beats/min about 80% of ventricular filling is passive and 20% comes from atrial systole.':h<125?'The diastasis is shrinking (it is inversely proportional to heart rate).':h<150?'At about 125 beats/min the diastasis disappears, but the filling volume is not significantly decreased.':h<180?'The filling phases are shortened and the filling volume decreases.':'The filling phases disappear: isometric relaxation may be followed directly by atrial systole, so the ventricular volume falls a lot; the atrial booster pump action may correct this.'}
r.oninput=d;d()})();};LABS[5]=function(document){(function(){var r=document.getElementById('rr'),p=document.getElementById('pr'),sq=document.getElementById('sq'),sm=document.getElementById('sm'),t=document.getElementById('labtxt');
function d(){var s=+r.value,m=+p.value,hr=Math.round(300/s),pr=(m*0.04).toFixed(2);sq.textContent=s;sm.textContent=m;
var c=pr>0.21?'longer than 0.21 s: prolonged, suggesting first degree heart block.':pr<0.12?'shorter than 0.12 s: short (as in AV nodal rhythm).':'within the normal 0.12–0.21 s.';
var h=hr>100?'sinus tachycardia range (>100/min).':hr<60?'sinus bradycardia range (<60/min).':'normal range.';
t.textContent='Heart rate = 300 ÷ '+s+' = about '+hr+' beats/min ('+h+') P–R interval = '+m+' × 0.04 = '+pr+' s ('+c+')'}
r.oninput=d;p.oninput=d;d()})();};LABS[6]=function(document){(function(){var r=document.getElementById('abp'),v=document.getElementById('abv'),t=document.getElementById('labtxt');
function d(){var a=+r.value;v.textContent=a;
t.textContent=a>110?'High ABP: the baroreceptors of the carotid sinus and aortic arch fire more (sinus and aortic nerves) → CIC stimulated, VCC inhibited → heart rate DECREASES, vasodilatation, and ABP falls back (Marey’s law).':a<90?'Low ABP (e.g. hemorrhage): fewer baroreceptor impulses → less inhibition → heart rate INCREASES with vasoconstriction, so ABP rises (McDowall’s reflex adds to this).':'Resting ABP: the baroreceptors discharge continuously to the CIC, producing the vagal tone that holds the SA node at about 70/min instead of about 110/min.'}
r.oninput=d;d()})();};LABS[7]=function(document){(function(){var e=document.getElementById('edv'),s=document.getElementById('esv'),h=document.getElementById('hr7'),ev=document.getElementById('edvv'),sv=document.getElementById('esvv'),hv=document.getElementById('hrv'),t=document.getElementById('labtxt');
function d(){var a=+e.value,b=+s.value,r=+h.value;ev.textContent=a;sv.textContent=b;hv.textContent=r;
if(b>=a){t.textContent='ESV must be smaller than EDV: the ventricle cannot eject more blood than it holds.';return}
var q=a-b,f=Math.round(100*q/a),c=(r*q/1000).toFixed(1);
t.textContent='SV = '+a+' − '+b+' = '+q+' mL · EF = '+q+' ÷ '+a+' = '+f+'% · COP = '+r+' × '+q+' = '+c+' L/min.'+(r>200?' Above 200/min the filling time is too short, so in life SV and COP would fall.':r<50?' A very slow rate allows more filling, but it cannot fully compensate for the low rate.':'')}
e.oninput=d;s.oninput=d;h.oninput=d;d()})();};LABS[8]=function(document){(function(){var r=document.getElementById('rr8'),p=document.getElementById('pp8'),e=document.getElementById('ee8'),rv=document.getElementById('rv'),pv=document.getElementById('pv8'),ev=document.getElementById('ev'),t=document.getElementById('labtxt');
function d(){var a=+r.value,b=+p.value,c=+e.value;rv.textContent=a.toFixed(1);pv.textContent=b.toFixed(1);ev.textContent=c.toFixed(1);
var R=c/Math.pow(a,4),F=b*Math.pow(a,4)/c;
t.textContent='Resistance = '+c.toFixed(1)+' ÷ '+a.toFixed(1)+'⁴ = ×'+R.toFixed(2)+' of normal · Flow = '+b.toFixed(1)+' × '+a.toFixed(1)+'⁴ ÷ '+c.toFixed(1)+' = ×'+F.toFixed(2)+' of normal.'+(a===2&&b===0.5&&c===1?' This is MCQ 10: radius doubled and pressure halved gives 8 times.':'')}
r.oninput=d;p.oninput=d;e.oninput=d;d()})();};LABS[9]=function(document){(function(){var s=document.getElementById('sc'),t=document.getElementById('labtxt');
var X=['Systolic ↑, diastolic unchanged → pulse pressure ↑. The ↑ SV raises the velocity of flow, so an amount equal to the SV leaves the arteries by the end of systole, and the reflex vasodilatation keeps diastolic pressure unchanged.','Systolic ↓, minimal effect on diastolic pressure → pulse pressure ↓.','Diastolic ↑, systolic unchanged → pulse pressure ↓. Diastole is shorter, so blood accumulates in the arteries; the shortened filling lowers EDV and SV, which returns the systolic pressure to normal.','Diastolic ↓, systolic unchanged → pulse pressure ↑.','Diastolic ↓ (blood leaves the arteries faster); systolic stays stable because VR and SV rise.','Diastolic ↑ (blood flow restricted); systolic stays stable because VR and SV fall.','Systolic ↑ (the aorta cannot distend), diastolic ↓ or normal (less recoil) → wide pulse pressure, as in an old person with 160/80 and a normal heart rate (standard physiology).','No change in ABP: ↑ MSFP → ↑ VR → ↑ SV and COP → ↑ ABP, but the ↑ ABP triggers reflex vasodilatation (↓ MSFP) that opposes it. Only an excessive increase raises ABP.','ABP ↓ (shock): the circulatory capacity increases, MSFP ↓ → VR ↓ → EDV ↓ → SV ↓ → COP and ABP ↓; warm red limbs and a pressure of about 80/40 (MCQ 1).'];
function d(){t.textContent=X[+s.value]}s.onchange=d;s.oninput=d;d()})();};LABS[10]=function(document){(function(){var r=document.getElementById('pp10'),v=document.getElementById('ppv'),t=document.getElementById('labtxt');
function d(){var p=+r.value;v.textContent=p;var f=p<70?Math.round(100*p/100):p>170?Math.round(100*p/100):100;
var m=p<70?'Below 70 mmHg autoregulation fails: flow follows the pressure (about '+Math.round(100*p/100)+'% of normal; the tissue is short of flow and the vasodilator metabolites have already dilated the arterioles).':p>170?'Above 170 mmHg autoregulation is overwhelmed: flow rises with the pressure (about '+Math.round(100*p/100)+'% of normal).':'Within 70–170 mmHg the flow stays about 100% of normal: a rise of pressure stretches the arterioles → ↑ Ca²⁺ influx → constriction (myogenic), and a fall lets metabolites accumulate → dilatation (metabolic). A vessel without autoregulation would carry '+Math.round(100*p/100)+'% of the normal flow.';
t.textContent='Regulated organ: relative flow ≈ '+f+'%. '+m}
r.oninput=d;d()})();};LABS[11]=function(document){(function(){var I=['pc','pp','pi','po'],E=I.map(function(i){return document.getElementById(i)}),V=['pcv','ppv2','piv','pov'].map(function(i){return document.getElementById(i)}),t=document.getElementById('labtxt');
function d(){var a=E.map(function(e){return +e.value});V.forEach(function(v,i){v.textContent=a[i]});
var out=a[0]+a[3],inn=a[1]+a[2],n=out-inn;
t.textContent='Net = ('+a[0]+' + '+a[3]+') − ('+a[1]+' + '+a[2]+') = '+(n>0?'+':'')+n+' mmHg → '+(n>0?'filtration (fluid leaves the capillary).':n<0?'reabsorption (fluid enters the capillary).':'no net movement.')+(a[0]>=45?' A high capillary pressure (heart failure, ↑ venous pressure) favours edema.':'')+(a[1]<=18?' A low plasma protein osmotic pressure (cirrhosis, nephrotic syndrome) favours edema.':'')}
E.forEach(function(e){e.oninput=d});d()})();};LABS[12]=function(document){(function(){var r=document.getElementById('dd'),v=document.getElementById('ddv'),t=document.getElementById('labtxt');
function d(){var x=+r.value;v.textContent=x;var p=11+0.77*(x-7);
t.textContent='Venous pressure ≈ 11 + 0.77 × ('+x+' − 7) = '+p.toFixed(2)+' mmHg. '+(x===7?'This is the hydrostatic indifferent level (about 7 cm below the diaphragm): the pressure is always 11 mmHg whatever the posture.':x>7?'Below the indifferent level gravity raises the venous pressure by 0.77 mmHg for each cm.':'Above the indifferent level the venous pressure is lower (0.77 mmHg less for each cm).')+(x===8?' This is MCQ 4: 11.77 mmHg.':'')}
r.oninput=d;d()})();};LABS[13]=function(document){(function(){var r=document.getElementById('xi'),v=document.getElementById('xiv'),t=document.getElementById('labtxt');
function d(){var p=+r.value/100;v.textContent=r.value;
var cop=(5.5+p*(35-5.5)).toFixed(1),mus=Math.round(17.5+p*(82.5-17.5)),sbp=Math.round(120+p*(212-120));
t.textContent='COP ≈ '+cop+' L/min · muscles receive ≈ '+mus+'% of the COP · systolic pressure ≈ '+sbp+' mmHg · diastolic pressure unchanged or lower (total peripheral resistance falls) · cerebral blood flow constant · coronary blood flow up to 5 times.'+(p>=0.95?' Severe exercise: O₂ consumption up to 20 times and muscle blood flow up to 30 times the resting values.':p<=0.05?' At rest: muscles receive 15–20% of the COP.':'')}
r.oninput=d;d()})();};
(function(){var mq=matchMedia('(prefers-color-scheme:dark)');
function thCur(){return R.dataset.theme||(mq.matches?'dark':'light')}
function thLabel(){$('#theme .tl').textContent=thCur()==='dark'?'Day mode':'Night mode'}
function thApply(t){if(t==='dark'||t==='light'){R.dataset.theme=t}else{delete R.dataset.theme}}
mq.addEventListener('change',function(){try{localStorage.removeItem('cvs_theme')}catch(e){}thApply(null);thLabel()});
$('#theme').onclick=function(){var n=thCur()==='dark'?'light':'dark';thApply(n);try{localStorage.setItem('cvs_theme',n)}catch(e){}thLabel()};thLabel()})();
var PR={};try{PR=JSON.parse(localStorage.getItem('cvs_prog')||'{}')}catch(e){}
function paint(){$$('.pr').forEach(function(e){var p=PR[e.dataset.p];e.textContent=p&&p.a?'Answered '+p.a+' of '+p.n+' · '+p.k+' correct':''})}
function save(){try{localStorage.setItem('cvs_prog',JSON.stringify(PR))}catch(e){}paint()}paint();
function sdoc(P){return{getElementById:function(i){return document.getElementById(P+i)},querySelectorAll:function(s){return document.querySelectorAll(s.replace(/#([\w-]+)/g,'#'+P+'$1'))}}}
var LEC=$$('.lec'),SEQ=[];
LEC.forEach(function(L){var n=+L.id.slice(1),P=L.id+'-',st={};
 $$('section',L).forEach(function(s){SEQ.push(s)});
 if(LABS[n])LABS[n](sdoc(P));
 var t=0,a=0,k=0,groups=['fmq','mq'].map(function(i){return document.getElementById(P+i)}).filter(Boolean);
 groups.forEach(function(g){t+=$$('.q',g).length});
 var sync=function(){PR[L.id]={a:a,k:k,n:t};save()};
 groups.forEach(function(el){var qs=$$('.q',el),ga=0,gk=0,w=document.createElement('div'),c=document.createElement('span'),r=document.createElement('button');w.className='tally';r.type='button';r.textContent='Reset answers';w.append(c,r);el.before(w);
  var u=function(){c.textContent=ga+' of '+qs.length+' answered · '+gk+' correct'};u();
  qs.forEach(function(d){var x=+d.dataset.a;d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||d.classList.contains('done'))return;var bs=d.querySelectorAll('button');bs[x].classList.add('ok');bs[x].querySelector('.l').textContent='✓';ga++;a++;if(+b.dataset.j===x){gk++;k++}else{b.classList.add('no');b.querySelector('.l').textContent='✗'}d.classList.add('done');u();sync()})});
  r.onclick=function(){a-=ga;k-=gk;ga=gk=0;qs.forEach(function(d){d.classList.remove('done');d.querySelectorAll('button').forEach(function(b){b.classList.remove('ok','no');var l=b.querySelector('.l');l.textContent=l.dataset.l})});u();sync()}});
 var wq=document.getElementById(P+'wq');if(wq){var ct=document.createElement('div'),se=document.createElement('input'),tb=document.createElement('button');ct.className='ctl';se.type='search';se.placeholder='Filter written questions';se.setAttribute('aria-label','Filter written questions');tb.type='button';tb.textContent='Expand all answers';ct.append(se,tb);wq.before(ct);
  tb.onclick=function(){var o=tb.dataset.o!=='1';$$('details',wq).forEach(function(x){x.open=o});tb.dataset.o=o?'1':'';tb.textContent=o?'Collapse all answers':'Expand all answers'};
  se.oninput=function(){var v=se.value.toLowerCase(),any=false;[].slice.call(wq.children).reverse().forEach(function(e){if(e.tagName==='H3'){e.hidden=!any;any=false}else{var m=e.textContent.toLowerCase().indexOf(v)>-1;e.hidden=!m;if(m)any=true}})}}
});
var NAME={};LEC.forEach(function(L){NAME[L.id]=$('h1',L).lastChild.textContent});
SEQ.forEach(function(s,i){var d=document.createElement('div');d.className='pn';var p=SEQ[i-1],n=SEQ[i+1],lab=function(x,cur){var a=$('.pills a[href="#'+x.id+'"]',x.parentNode).textContent;return x.parentNode===cur.parentNode?a:'Lecture '+x.parentNode.id.slice(1)+': '+a},mk=function(t,x){var b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=function(){location.hash=x.id};return b};
 d.append(p?mk('← '+lab(p,s),p):document.createElement('span'),n?mk(lab(n,s)+' →',n):document.createElement('span'));s.append(d)});
var home=$('#home'),cur=null;
function go(){var h=location.hash.slice(1)||'home',m=h.match(/^(L\d+)(?:-(.+))?$/),L=m&&document.getElementById(m[1]),S=null;
 if(L&&m[2])S=document.getElementById(h);if(S&&S.parentNode!==L)S=null;
 home.classList.toggle('on',!L);LEC.forEach(function(x){x.classList.toggle('on',x===L)});
 $$('#toc a').forEach(function(a){a.classList.toggle('cur',!!L&&a.dataset.l===L.id)});
 if(L){S=S||$('section',L);$$('section',L).forEach(function(s){s.classList.toggle('on',s===S)});$$('.pills a',L).forEach(function(a){a.setAttribute('aria-current',a.getAttribute('href')==='#'+S.id?'page':'false')});var a=$('.pills a[aria-current=page]',L);a.scrollIntoView&&a.scrollIntoView({block:'nearest',inline:'center'});
  $('#crumb').innerHTML='';var b=document.createElement('b');b.textContent='L'+L.id.slice(1)+' · '+NAME[L.id];$('#crumb').append(b,' › '+a.textContent)}else $('#crumb').textContent='Cardiovascular system';
 B.classList.remove('nav');
 if(L!==cur)scrollTo(0,0);else if(L){var p=$('.pills',L);scrollTo(0,Math.min(scrollY,p.offsetTop-52)>0?p.offsetTop-52:scrollY)}
 cur=L}
addEventListener('hashchange',go);go();
$('#menu').onclick=function(){B.classList.toggle('nav')};$('#veil').onclick=function(){B.classList.remove('nav')};
var bar=$('#bar'),up=function(){bar.style.transform='scaleX('+Math.min(1,scrollY/Math.max(1,R.scrollHeight-innerHeight))+')'};addEventListener('scroll',up,{passive:true});up();
addEventListener('beforeprint',function(){$$('details').forEach(function(x){x.open=true})});
/* global search */
var IX=null,so=$('#srch'),si=$('#sq'),sr=$('#sres');
function build(){IX=[];SEQ.forEach(function(s){var L=s.parentNode,lab=$('.pills a[href="#'+s.id+'"]',L).textContent,cr='L'+L.id.slice(1)+' · '+lab;
 $$('.card,details,.q,.mm,[role=row]:not(.gh)',s).forEach(function(e){var ti=(e.matches('.card')?$('h3',e):e.matches('details')?$('summary',e):e.matches('.q')?$('p',e):e.matches('.mm')?$('.core',e):e.firstElementChild);ti=ti?ti.textContent.trim():'';var tx=e.textContent.replace(/\s+/g,' ').trim();if(e.matches('[role=row]')&&e.closest('details,.card'))return;IX.push({e:e,s:s,cr:cr,ti:ti,tx:tx,lc:tx.toLowerCase()})})})}
function find(){var q=si.value.toLowerCase().trim().split(/\s+/).filter(Boolean);sr.textContent='';if(!q.length||q.join('').length<2){var p=document.createElement('p');p.textContent='Type at least two letters.';sr.append(p);return}
 var n=0;for(var i=0;i<IX.length&&n<40;i++){var x=IX[i];if(q.every(function(w){return x.lc.indexOf(w)>-1}))n++,add(x,q[0])}
 if(!n){var p2=document.createElement('p');p2.textContent='No match. Try a shorter or different word.';sr.append(p2)}}
function add(x,w){var b=document.createElement('button'),t=document.createElement('b'),sm=document.createElement('small'),i=x.lc.indexOf(w),sn=x.tx.slice(Math.max(0,i-50),i+90);b.type='button';t.textContent=x.ti.slice(0,110)||x.cr;sm.textContent=x.cr;b.append(t,document.createTextNode((i>50?'…':'')+sn+'…'),sm);
 b.onclick=function(){close();var f=function(){if(x.e.tagName==='DETAILS')x.e.open=true;x.e.scrollIntoView({block:'center'});x.e.classList.add('flash');setTimeout(function(){x.e.classList.remove('flash')},1700)};if(location.hash.slice(1)===x.s.id)f();else{location.hash=x.s.id;setTimeout(f,60)}};sr.append(b)}
function open(){if(!IX)build();so.hidden=false;si.focus();si.select();find()}function close(){so.hidden=true}
$('#sbtn').onclick=open;$('#sx').onclick=close;si.oninput=find;so.onclick=function(e){if(e.target===so)close()};
addEventListener('keydown',function(e){if(e.key==='Escape'&&!so.hidden)close();else if(e.key==='/'&&so.hidden&&!/input|textarea/i.test(e.target.tagName)){e.preventDefault();open()}});
})();
