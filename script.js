// Fundo de estrelas
const starsContainer = document.getElementById('stars');
for(let i=0;i<100;i++){
  let star=document.createElement('div');
  star.className='star';
  star.style.top=Math.random()*100+'%';
  star.style.left=Math.random()*100+'%';
  star.style.width=(1+Math.random()*2)+'px';
  star.style.height=star.style.width;
  star.style.opacity=(0.3+Math.random()*0.7);
  starsContainer.appendChild(star);
}

// Meteoros passando atrás
function createMeteor(){
  let meteor=document.createElement('div');
  meteor.className='meteor';
  meteor.style.top=Math.random()*50+'%';
  meteor.style.left='-10%';
  meteor.style.zIndex=0;
  document.body.appendChild(meteor);
  let duration = 3000 + Math.random()*2000;
  meteor.animate([{transform: 'translate(0,0) rotate(45deg)'},{transform: 'translate(110vw,100vh) rotate(45deg)'}], {duration:duration, easing:'linear'});
  setTimeout(()=>{meteor.remove()},duration);
}
setInterval(createMeteor, 4000);

// Hora
const horaBox=document.getElementById('hora-box');
function updateHora(){
  const now=new Date();
  horaBox.textContent=`${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}`;
}
setInterval(updateHora,1000);
updateHora();

// Kp Chart
const kpDiv=document.getElementById('kpDiv');
const kpScale=document.getElementById('kpScale');
const alertSound=document.getElementById('alertSound');
const kpLabels=[],kpData=[];
const ctx=document.getElementById('kpChart').getContext('2d');
const kpChart=new Chart(ctx,{
  type:'line',
  data:{labels:kpLabels,datasets:[{label:'Kp Index',data:kpData,borderColor:'#66fcf1',backgroundColor:'rgba(102,252,241,0.2)',tension:0.3}]},
  options:{responsive:true,maintainAspectRatio:false,scales:{y:{min:0,max:9}}}
});
function triggerAlert(){ alertSound.play().catch(()=>{}); kpDiv.classList.add('pulse'); setTimeout(()=>{kpDiv.classList.remove('pulse');},2000);}
function updateKpScale(kp){for(let i=0;i<=9;i++){kpScale.children[i].style.opacity=i<=kp?1:0.3;}}
async function loadKp(){
  try{
    const res=await fetch('https://services.swpc.noaa.gov/json/planetary_k_index_1m.json');
    const data=await res.json();
    const latest=data[data.length-1];
    const kp=Math.round(parseFloat(latest.kp)||0);
    let nivel='kp-low',aviso='';
    if(kp>=5){nivel='kp-high';aviso=' ⚠️ INTERFERÊNCIA GRAVE';triggerAlert();}
    else if(kp>=4){nivel='kp-medium';aviso=' ⚠️ Possível interferência';triggerAlert();}
    kpDiv.className=`card ${nivel}`;
    kpDiv.innerHTML=`<div class="kp-header"><div class="sun-icon"></div><div class="kp-index">${kp}${aviso}</div></div><div><small>${latest.time_tag}</small></div>`;
    kpDiv.appendChild(kpScale);
    updateKpScale(kp);
    const time=new Date(latest.time_tag).toLocaleTimeString();
    kpLabels.push(time); kpData.push(kp);
    if(kpLabels.length>60){kpLabels.shift(); kpData.shift();}
    kpChart.update();
  }catch(e){ console.error(e); kpDiv.innerHTML=`<div class="kp-index">Erro</div>`;}
}

// Weather
const weatherIcon=document.getElementById('weather-icon');
const weatherTemp=document.getElementById('weather-temp');
const weatherDesc=document.getElementById('weather-desc');
const weatherDetails=document.getElementById('weather-details');
const weatherDatetime=document.getElementById('weather-datetime');
async function loadWeather(){
  const apiKey='6e808b909e55286ca5ec51680df7e054';
  const cidade='Fortaleza,BR';
  try{
    const res=await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${apiKey}&units=metric&lang=pt`);
    const data=await res.json();
    const agora=new Date();
    const dias=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
    const dia=dias[agora.getDay()];
    const dataFormatada=`${agora.getDate()}/${agora.getMonth()+1}/${agora.getFullYear()}`;
    const horaFormatada=`${agora.getHours()}:${agora.getMinutes().toString().padStart(2,'0')}`;
    weatherIcon.src=`https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    weatherIcon.alt=data.weather[0].description;
    weatherTemp.textContent=`${Math.round(data.main.temp)}°C`;
    weatherDesc.textContent=data.weather[0].description;
    weatherDetails.textContent=`Sensação: ${Math.round(data.main.feels_like)}°C | Vento: ${data.wind.speed} m/s | Umidade: ${data.main.humidity}%`;
    weatherDatetime.textContent=`${dia}, ${dataFormatada} ${horaFormatada}`;
  }catch(e){ console.error(e); weatherDesc.textContent='Erro ao carregar previsão';}
}

// Solar events
const flaresDiv=document.getElementById('flares');
const cmesDiv=document.getElementById('cmes');
async function loadSolarEvents(){
  flaresDiv.innerHTML=''; cmesDiv.innerHTML='';
  const flares=[{class:'C',time:'12:30'},{class:'M',time:'13:05'},{class:'X',time:'14:20'}];
  flares.forEach(f=>{ 
    const div=document.createElement('div'); 
    div.className='event-item flare-'+f.class; 
    div.innerHTML=`<span>Flare ${f.class}</span><span>${f.time}</span>`; 
    if(f.class==='M'||f.class==='X'){ div.classList.add('highlight'); } 
    flaresDiv.appendChild(div); 
  });
  const cmes=[{speed:550,time:'12:00'},{speed:1200,time:'13:45'}];
  cmes.forEach(c=>{
    const div=document.createElement('div'); 
    div.className='event-item'; 
    div.innerHTML=`<span>CME</span><span>${c.speed} km/s - ${c.time}</span>`; 
    if(c.speed>1000){ div.classList.add('highlight'); } 
    cmesDiv.appendChild(div); 
  });
}

// Atualização geral
async function updateAll(){
  await loadKp();
  await loadWeather();
  await loadSolarEvents();
}
updateAll();
setInterval(updateAll,60000);
