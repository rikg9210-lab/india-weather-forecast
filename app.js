const API = "https://api.open-meteo.com/v1/forecast";
const GEO = "https://geocoding-api.open-meteo.com/v1/search";
const LGD = "https://india-lgd-index-api.vercel.app/v1";

const $ = (id) => document.getElementById(id);
const stateSelect = $("stateSelect");
const districtSelect = $("districtSelect");
const statusBox = $("status");
let selectedPlace = null;

const weatherCodes = {
  0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],
  45:["Fog","🌫️"],48:["Depositing rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Dense drizzle","🌧️"],
  56:["Freezing drizzle","🌧️"],57:["Dense freezing drizzle","🌧️"],61:["Slight rain","🌦️"],63:["Moderate rain","🌧️"],65:["Heavy rain","🌧️"],
  66:["Freezing rain","🌧️"],67:["Heavy freezing rain","🌧️"],71:["Slight snow","🌨️"],73:["Moderate snow","🌨️"],75:["Heavy snow","❄️"],
  77:["Snow grains","🌨️"],80:["Rain showers","🌦️"],81:["Moderate showers","🌧️"],82:["Violent showers","⛈️"],85:["Snow showers","🌨️"],86:["Heavy snow showers","❄️"],
  95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],99:["Thunderstorm with heavy hail","⛈️"]
};
function weatherInfo(code){ return weatherCodes[code] || ["Weather unavailable","🌡️"]; }
function setStatus(message, error=false){statusBox.textContent=message;statusBox.classList.toggle("error",error);}
function option(select,label,value=""){const o=document.createElement("option");o.value=value;o.textContent=label;select.appendChild(o);}

async function loadStates(){
  try{
    const r=await fetch(`${LGD}/states`);
    if(!r.ok) throw new Error("Directory service unavailable");
    const data=await r.json();
    const items=Array.isArray(data)?data:(data.states||data.data||data.results||[]);
    stateSelect.innerHTML=""; option(stateSelect,"Select a state / UT","");
    items.sort((a,b)=>(a.stateNameEnglish||a.name||"").localeCompare(b.stateNameEnglish||b.name||""));
    items.forEach(s=>option(stateSelect,s.stateNameEnglish||s.name,s.stateCode||s.code||s.id));
    if(items.length===0) throw new Error("No states returned");
  }catch(e){
    stateSelect.innerHTML="";option(stateSelect,"State list unavailable — use place search","");
    setStatus("The state directory could not load. You can still search any city or village below.",true);
  }
}
stateSelect.addEventListener("change",async()=>{
  districtSelect.disabled=true;$("districtSearch").disabled=true;
  districtSelect.innerHTML="";option(districtSelect,"Loading districts…","");
  if(!stateSelect.value){districtSelect.innerHTML="";option(districtSelect,"Choose a state first","");return;}
  try{
    const r=await fetch(`${LGD}/districts?state=${encodeURIComponent(stateSelect.value)}`);
    if(!r.ok) throw new Error("Could not load districts");
    const data=await r.json();const items=Array.isArray(data)?data:(data.districts||data.data||data.results||[]);
    districtSelect.innerHTML="";option(districtSelect,"Select a district","");
    items.sort((a,b)=>(a.districtNameEnglish||a.name||"").localeCompare(b.districtNameEnglish||b.name||""));
    items.forEach(d=>option(districtSelect,d.districtNameEnglish||d.name,d.districtCode||d.code||d.id));
    districtSelect.disabled=false;
  }catch(e){districtSelect.innerHTML="";option(districtSelect,"District list unavailable","");setStatus("District list unavailable. Search for the place by name instead.",true);}
});
districtSelect.addEventListener("change",()=>{$("districtSearch").disabled=!districtSelect.value;});
$("districtSearch").addEventListener("click",async()=>{
  const stateName=stateSelect.options[stateSelect.selectedIndex]?.text||"";
  const districtName=districtSelect.options[districtSelect.selectedIndex]?.text||"";
  await searchPlace(`${districtName}, ${stateName}, India`);
});

$("placeForm").addEventListener("submit",async(e)=>{
  e.preventDefault();const q=$("placeInput").value.trim();if(q) await searchPlace(q.includes("India")?q:`${q}, India`);
});
async function searchPlace(query){
  setStatus("Finding the location…");$("suggestions").hidden=true;
  try{
    const url=`${GEO}?name=${encodeURIComponent(query)}&count=8&language=en&format=json`;
    const r=await fetch(url);if(!r.ok) throw new Error("Location search failed");
    const data=await r.json();
    const results=(data.results||[]).filter(x=>x.country_code==="IN");
    if(!results.length) throw new Error("No matching Indian place found. Try adding its district or state.");
    if(results.length===1){await loadWeather(results[0]);return;}
    const box=$("suggestions");box.innerHTML="";box.hidden=false;
    results.forEach(place=>{
      const b=document.createElement("button");b.type="button";b.className="suggestion";
      b.textContent=[place.name,place.admin2,place.admin1].filter(Boolean).join(", ");
      b.addEventListener("click",()=>{box.hidden=true;loadWeather(place);});box.appendChild(b);
    });
    setStatus("Select the correct place from the matching results.");
  }catch(e){setStatus(e.message||"Could not find that place.",true);}
}

async function loadWeather(place){
  selectedPlace=place;setStatus("Fetching live weather and tomorrow's forecast…");
  $("weather").hidden=true;
  try{
    const params=new URLSearchParams({
      latitude:place.latitude,longitude:place.longitude,
      current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
      daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max",
      forecast_days:"2",timezone:"auto"
    });
    const r=await fetch(`${API}?${params}`);if(!r.ok) throw new Error("Weather service unavailable");
    const data=await r.json();renderWeather(place,data);$("weather").hidden=false;
    setStatus("Weather updated successfully.");
  }catch(e){setStatus("Could not load weather right now. Please try again in a moment.",true);}
}
function renderWeather(place,data){
  const c=data.current,d=data.daily;
  const name=[place.name,place.admin2,place.admin1].filter(Boolean).join(", ");
  $("locationName").textContent=name;
  $("locationMeta").textContent=`India · ${Number(place.latitude).toFixed(2)}° N, ${Number(place.longitude).toFixed(2)}° E`;
  const nowInfo=weatherInfo(c.weather_code);
  $("currentIcon").textContent=nowInfo[1];$("currentDescription").textContent=nowInfo[0];
  $("currentTemp").textContent=`${Math.round(c.temperature_2m)}°`;
  $("feelsLike").textContent=`${Math.round(c.apparent_temperature)}°C`;
  $("humidity").textContent=`${c.relative_humidity_2m}%`;
  $("wind").textContent=`${Math.round(c.wind_speed_10m)} km/h`;
  $("currentTime").textContent=(c.time||"").replace("T"," ");
  const date=new Date(`${d.time[1]}T12:00:00`);
  $("tomorrowDate").textContent=date.toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});
  const nextInfo=weatherInfo(d.weather_code[1]);
  $("tomorrowIcon").textContent=nextInfo[1];$("tomorrowDescription").textContent=nextInfo[0];
  $("tomorrowMax").textContent=`${Math.round(d.temperature_2m_max[1])}°`;
  $("tomorrowMin").textContent=`${Math.round(d.temperature_2m_min[1])}°`;
  $("rainChance").textContent=`${d.precipitation_probability_max?.[1] ?? "—"}%`;
  $("tomorrowWind").textContent=`${Math.round(d.wind_speed_10m_max?.[1] ?? 0)} km/h`;
  $("uvIndex").textContent=`${Math.round(d.uv_index_max?.[1] ?? 0)}`;
}
$("refreshBtn").addEventListener("click",()=>{if(selectedPlace)loadWeather(selectedPlace);});
loadStates();
