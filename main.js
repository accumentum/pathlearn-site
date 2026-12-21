document.documentElement.classList.remove('no-js');
const hdr=document.getElementById('hdr');
const btn=document.querySelector('.menu-btn');
const mn=document.getElementById('mnav');
let compact=false;
function apply(){
  const on=compact || (btn && btn.getAttribute('aria-expanded')==='true');
  hdr.classList.toggle('compact', on);
  hdr.classList.toggle('menu-open', btn && btn.getAttribute('aria-expanded')==='true');
}
function onScroll(){
  const y=window.scrollY;
  // MeritSOLV hysteresis: compact past 40px, expand under 12px
  const next=compact ? y>12 : y>40;
  if(next!==compact){compact=next;apply();}
}
let raf=0;
addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(onScroll);},{passive:true});
compact=window.scrollY>40;apply();
// Match the reference's expanded side offsets without changing row geometry.
const outer=document.getElementById('hdr-outer');
const row=hdr.querySelector('.hdr-row');
function measureHeader(){
  outer.style.setProperty('--nav-dx',`${Math.max(0,(outer.clientWidth-row.offsetWidth)/2-16)}px`);
}
measureHeader();
addEventListener('resize',measureHeader);
requestAnimationFrame(()=>requestAnimationFrame(()=>hdr.classList.add('ready')));

const background=[document.querySelector('main'),document.querySelector('footer'),document.querySelector('.skip'),hdr.querySelector('.brand')].filter(Boolean);
let previousOverflow='';
let previousFocus=null;
function setMenu(o,{restoreFocus=true}={}){
  const wasOpen=btn.getAttribute('aria-expanded')==='true';
  if(o===wasOpen)return;
  if(o){previousOverflow=document.body.style.overflow;previousFocus=document.activeElement;}
  mn.classList.toggle('open',o);
  btn.setAttribute('aria-expanded',String(o));
  btn.setAttribute('aria-label',o?'Close menu':'Open menu');
  mn.hidden=!o;
  background.forEach(el=>{el.inert=o;});
  document.body.style.overflow=o?'hidden':previousOverflow;
  apply();
  if(o)mn.querySelector('a').focus({preventScroll:true});
  else if(restoreFocus)(previousFocus && previousFocus.isConnected ? previousFocus : btn).focus({preventScroll:true});
}
btn.addEventListener('click',()=>setMenu(btn.getAttribute('aria-expanded')!=='true'));
mn.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  setMenu(false,{restoreFocus:false});
  // Keep keyboard focus at an in-page destination, not inside the now-hidden menu.
  const target=a.hash && document.getElementById(a.hash.slice(1));
  if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});}
  else btn.focus({preventScroll:true});
}));
addEventListener('keydown',e=>{
  if(btn.getAttribute('aria-expanded')!=='true')return;
  if(e.key==='Escape'){e.preventDefault();setMenu(false);return;}
  if(e.key==='Tab'){
    const stops=[btn,...mn.querySelectorAll('a[href]')];
    const first=stops[0],last=stops[stops.length-1];
    if(e.shiftKey && (document.activeElement===first || !stops.includes(document.activeElement))){e.preventDefault();last.focus();}
    else if(!e.shiftKey && (document.activeElement===last || !stops.includes(document.activeElement))){e.preventDefault();first.focus();}
  }
});
matchMedia('(min-width:1024px)').addEventListener('change',e=>{
  if(e.matches && btn.getAttribute('aria-expanded')==='true'){
    setMenu(false,{restoreFocus:false});hdr.querySelector('.brand').focus({preventScroll:true});
  }
});
addEventListener('pagehide',()=>setMenu(false,{restoreFocus:false}));
document.querySelectorAll('.q button').forEach(b=>b.addEventListener('click',()=>{
  const q=b.closest('.q'),o=!q.hasAttribute('data-open'),answer=document.getElementById(b.getAttribute('aria-controls'));
  q.toggleAttribute('data-open',o);b.setAttribute('aria-expanded',String(o));
  answer.inert=!o;answer.setAttribute('aria-hidden',String(!o));
}));
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('.reveal').forEach(el=>io.observe(el))}else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
const yr=document.getElementById('yr'); if(yr) yr.textContent=new Date().getFullYear();

// Security+ (SY0-701) readiness check and optional study plan request.
(function(){
  const quiz=document.getElementById('quiz');
  if(!quiz)return;
  const QUESTIONS=[
    {domain:'General Security Concepts',
     q:'A company wants every employee to prove identity with a password plus a one-time code from an authenticator app before signing in. Which control category does the one-time code belong to?',
     options:['Something you know','Something you have','Something you are','Somewhere you are'],answer:1,
     why:'A one-time code from an authenticator app or token is a possession factor, something you have. A password is something you know, and a fingerprint is something you are.'},
    {domain:'Threats, Vulnerabilities, and Mitigations',
     q:'An employee gets a text message that claims to be from the IT help desk and asks them to sign in at a link to keep their account active. What is this attack called?',
     options:['Vishing','Smishing','Whaling','Pharming'],answer:1,
     why:'Smishing is phishing delivered by SMS text message. Vishing uses voice calls, whaling targets senior executives, and pharming redirects users by manipulating name resolution.'},
    {domain:'Security Architecture',
     q:'An administrator places the public web servers in a screened subnet between the internet and the internal LAN, with firewalls filtering traffic on both sides. What is this network area called?',
     options:['DMZ','VLAN','Air gap','Jump server'],answer:0,
     why:'A DMZ, or screened subnet, holds public-facing systems and keeps them separated from the internal network so a compromised web server does not give direct access to internal hosts.'},
    {domain:'Security Operations',
     q:'An analyst collects firewall logs, endpoint alerts, and sign-in records in one platform that correlates events and raises alerts for the security team. Which tool is this?',
     options:['SIEM','DLP','NAC','HSM'],answer:0,
     why:'A SIEM, or security information and event management platform, aggregates and correlates logs from many sources. DLP protects data from leaving, NAC controls network admission, and an HSM stores cryptographic keys.'},
    {domain:'Security Program Management and Oversight',
     q:'Which governance document sets high-level management intent and direction for protecting information, while leaving the detailed steps to standards and procedures?',
     options:['Procedure','Policy','Playbook','Guideline'],answer:1,
     why:'A policy states management intent at a high level. Standards, procedures, and playbooks then describe the specific requirements and steps that put the policy into practice.'}
  ];
  const LETTERS=['A','B','C','D'];
  const TRACK='security-plus';
  const ENDPOINT='https://training.accumentum.net/api/public/pathlearn-lead';
  const FALLBACK='https://accumentum.net/registration/?utm_source=pathlearn&utm_medium=site&utm_campaign=quiz_fallback';
  const $=id=>document.getElementById(id);
  const intro=$('quiz-intro'),step=$('quiz-step'),results=$('quiz-results');
  const answers=new Array(QUESTIONS.length).fill(null);
  let idx=0,started=false;

  function track(name,params){
    if(typeof window.gtag!=='function')return;
    window.gtag('event',name,Object.assign({page_path:location.pathname,transport_type:'beacon'},params||{}));
  }
  function show(el){[intro,step,results].forEach(x=>{x.hidden=x!==el;});}

  function renderQuestion(){
    const item=QUESTIONS[idx];
    $('quiz-count').textContent='Question '+(idx+1)+' of '+QUESTIONS.length;
    $('quiz-domain').textContent=item.domain;
    $('quiz-bar').style.width=Math.round(((idx+1)/QUESTIONS.length)*100)+'%';
    $('quiz-q').textContent=item.q;
    const box=$('quiz-options');
    box.textContent='';
    item.options.forEach((opt,i)=>{
      const label=document.createElement('label');
      label.className='quiz-opt';
      const input=document.createElement('input');
      input.type='radio';input.name='quiz-answer';input.value=String(i);
      input.checked=answers[idx]===i;
      input.addEventListener('change',()=>{answers[idx]=i;$('quiz-hint').textContent='';});
      const letter=document.createElement('span');
      letter.className='quiz-letter';letter.setAttribute('aria-hidden','true');letter.textContent=LETTERS[i];
      const text=document.createElement('span');
      text.textContent=opt;
      label.append(input,letter,text);
      box.appendChild(label);
    });
    $('quiz-hint').textContent='';
    $('quiz-back').hidden=idx===0;
    $('quiz-next').textContent=idx===QUESTIONS.length-1?'See my results':'Next question';
  }

  function start(){
    answers.fill(null);idx=0;
    if(!started){started=true;track('quiz_start',{quiz_name:'security_plus_readiness',track:TRACK});}
    show(step);renderQuestion();
    $('quiz-q').focus({preventScroll:true});
    quiz.scrollIntoView({block:'start',behavior:'smooth'});
  }

  function score(){return QUESTIONS.reduce((n,item,i)=>n+(answers[i]===item.answer?1:0),0);}

  function finish(){
    const s=score(),total=QUESTIONS.length;
    $('quiz-score-num').textContent=String(s);
    let title,copy,reco;
    if(s===5){
      title='Strong Security+ foundation';
      copy='You answered every question correctly across all five domains.';
      reco='Keep the momentum with full length practice quizzes and hands-on labs in PathLearn™, then add PathPass® exam-style practice before test day.';
    }else if(s>=3){
      title='Good start with a few gaps';
      copy='You have a solid base. The domain breakdown below shows where a focused review will help most.';
      reco='Review the domains you missed with Security+ modules and labs in PathLearn™, then check your progress with practice quizzes.';
    }else{
      title='Building your foundation';
      copy='Several domains need more study before exam day, and that is exactly what structured training is for.';
      reco='Start with Expert-led Security+ modules in PathLearn™, practice each topic in the labs, and use practice quizzes to track your readiness.';
    }
    $('quiz-result-title').textContent=title;
    $('quiz-result-copy').textContent=copy;
    $('quiz-reco').textContent=reco;
    $('quiz-score-live').textContent='You scored '+s+' out of '+total+'. '+title+'.';

    const bd=$('quiz-breakdown');bd.textContent='';
    QUESTIONS.forEach((item,i)=>{
      const li=document.createElement('li');
      const name=document.createElement('span');name.textContent=item.domain;
      const ok=answers[i]===item.answer;
      const tag=document.createElement('span');tag.className='quiz-tag '+(ok?'ok':'miss');tag.textContent=ok?'Correct':'Review';
      li.append(name,tag);bd.appendChild(li);
    });
    const rv=$('quiz-review');rv.textContent='';
    QUESTIONS.forEach((item,i)=>{
      const li=document.createElement('li');
      const q=document.createElement('strong');q.textContent=item.q;
      const yours=document.createElement('p');
      const ok=answers[i]===item.answer;
      yours.textContent=(ok?'Correct. ':'Your answer: '+item.options[answers[i]]+'. ')+'Right answer: '+item.options[item.answer]+'.';
      const why=document.createElement('p');why.textContent=item.why;
      li.append(q,yours,why);rv.appendChild(li);
    });
    show(results);
    track('quiz_complete',{quiz_name:'security_plus_readiness',track:TRACK,score:s,total:total});
    $('quiz-result-title').focus({preventScroll:true});
    quiz.scrollIntoView({block:'start',behavior:'smooth'});
  }

  $('quiz-start').addEventListener('click',start);
  $('quiz-restart').addEventListener('click',start);
  $('quiz-back').addEventListener('click',()=>{if(idx>0){idx--;renderQuestion();$('quiz-q').focus({preventScroll:true});}});
  $('quiz-next').addEventListener('click',()=>{
    if(answers[idx]===null){$('quiz-hint').textContent='Choose an answer to continue.';const first=$('quiz-options').querySelector('input');if(first)first.focus();return;}
    if(idx<QUESTIONS.length-1){idx++;renderQuestion();$('quiz-q').focus({preventScroll:true});}
    else finish();
  });

  // Optional lead capture
  const form=$('lead-form');
  if(!form)return;
  const email=$('lead-email'),msg=$('lead-msg'),submit=$('lead-submit'),hp=$('lead-company');
  const EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function setMsg(text,kind){msg.textContent='';msg.className='lead-msg'+(kind?' '+kind:'');if(text)msg.appendChild(document.createTextNode(text));}
  function fallbackMsg(){
    setMsg('We could not send your request right now. You can ','err');
    const a=document.createElement('a');a.href=FALLBACK;a.textContent='register for training here';
    msg.appendChild(a);msg.appendChild(document.createTextNode(' and an advisor will follow up.'));
  }
  email.addEventListener('input',()=>{email.removeAttribute('aria-invalid');if(msg.classList.contains('err'))setMsg('');});
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const value=email.value.trim();
    if(!value||value.length>254||!EMAIL_RE.test(value)){
      email.setAttribute('aria-invalid','true');
      setMsg('Enter a valid email address, like name@example.com.','err');
      email.focus();return;
    }
    email.removeAttribute('aria-invalid');
    if(hp&&hp.value){setMsg('Thanks. Your request was received.','ok');return;}
    const s=score(),total=QUESTIONS.length;
    submit.disabled=true;setMsg('Sending your request...');
    const ctrl='AbortController' in window?new AbortController():null;
    const timer=ctrl?setTimeout(()=>ctrl.abort(),10000):null;
    let ok=false,status=0;
    try{
      const res=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({email:value,source:'pathlearn-quiz',score:s,total:total,track:TRACK}),signal:ctrl?ctrl.signal:undefined});
      status=res.status;ok=res.ok;
    }catch(err){ok=false;}
    if(timer)clearTimeout(timer);
    submit.disabled=false;
    if(ok){
      setMsg('Thanks. Your request was received. An Accumentum advisor will follow up by email with your Security+ study plan and sample access details.','ok');
      email.value='';submit.disabled=true;
      track('lead_submit',{lead_source:'pathlearn-quiz',track:TRACK,score:s,total:total});
    }else{
      fallbackMsg();
      track('lead_submit_error',{lead_source:'pathlearn-quiz',status:status});
    }
  });
})();
