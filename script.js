const $=id=>document.getElementById(id);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,1000);
const gl=new THREE.WebGLRenderer({antialias:true,alpha:true});
gl.setSize(innerWidth,innerHeight);
document.body.appendChild(gl.domElement);
scene.add(new THREE.AmbientLight(0xffffff,.55));
const sun=new THREE.DirectionalLight(0xffffff,.8);
sun.position.set(5,10,3);scene.add(sun);
const city=new THREE.Group();scene.add(city);
const colors={JavaScript:0xf7df1e,TypeScript:0x3178c6,Python:0x4ade80,HTML:0xff6b4a,CSS:0xa78bfa,Java:0xf59e0b,"C++":0xff5fa2};
let angle=.7,dist=30,down=null;

function build(repos){
  city.clear();
  const n=Math.ceil(Math.sqrt(repos.length));
  const ground=new THREE.Mesh(new THREE.BoxGeometry(n*3+2,.2,n*3+2),new THREE.MeshLambertMaterial({color:0x1b2256}));
  ground.position.y=-.1;city.add(ground);
  repos.forEach((r,i)=>{
    const h=1+Math.log2(1+r.size/50);
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.8,h,1.8),new THREE.MeshLambertMaterial({color:colors[r.language]||0x8b93b8}));
    b.position.set((i%n-(n-1)/2)*3,h/2,(Math.floor(i/n)-(n-1)/2)*3);
    b.userData=r;city.add(b);
    if(Date.now()-Date.parse(r.pushed_at)<90*864e5){
      const light=new THREE.Mesh(new THREE.BoxGeometry(1,.3,1),new THREE.MeshBasicMaterial({color:0xfff3a0}));
      light.position.set(b.position.x,h+.15,b.position.z);city.add(light);
    }
  });
  dist=n*5+10;
}
$("go").onclick=async()=>{
  const name=$("user").value.trim();
  if(!name)return;
  $("msg").textContent="Building…";
  try{
    const res=await fetch(`https://api.github.com/users/${encodeURIComponent(name)}/repos?per_page=100&sort=updated`);
    if(!res.ok)throw Error(res.status===404?"User not found.":res.status===403?"GitHub limit reached. Try again later.":"GitHub error.");
    const repos=await res.json();
    if(!repos.length)throw Error("No public repos yet.");
    build(repos);
    const count={};
    repos.forEach(r=>{if(r.language)count[r.language]=(count[r.language]||0)+1});
    const top=Object.keys(count).sort((a,b)=>count[b]-count[a])[0]||"none";
    const stars=repos.reduce((t,r)=>t+r.stargazers_count,0);
    $("msg").textContent=`${repos.length} repos · ★ ${stars} · Top language: ${top} · Yellow roof = updated in last 90 days · Click a building to open it`;
  }catch(e){$("msg").textContent=e.message}
};
$("user").onkeydown=e=>{if(e.key==="Enter")$("go").click()};

const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
const el=gl.domElement;
let startX=0,startY=0;
el.onpointerdown=e=>{down=startX=e.clientX;startY=e.clientY};
el.onclick=e=>{
  if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)return;
  mouse.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);
  ray.setFromCamera(mouse,cam);
  const hit=ray.intersectObjects(city.children).find(h=>h.object.userData.html_url);
  if(hit)window.open(hit.object.userData.html_url,"_blank","noopener");
};
onpointerup=()=>down=null;
el.onpointermove=e=>{
  if(down!==null){angle+=(e.clientX-down)*.008;down=e.clientX}
  mouse.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);
  ray.setFromCamera(mouse,cam);
  const hit=ray.intersectObjects(city.children).find(h=>h.object.userData.name);
  const r=hit&&hit.object.userData;
  $("info").textContent=r?`${r.name} · ${r.language||"Other"} · ★ ${r.stargazers_count}`:"";
};
el.onwheel=e=>dist=Math.min(120,Math.max(8,dist+e.deltaY*.03));
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();gl.setSize(innerWidth,innerHeight)};
(function loop(){
  requestAnimationFrame(loop);
  if(down===null)angle+=.001;
  cam.position.set(Math.sin(angle)*dist,dist*.7,Math.cos(angle)*dist);
  cam.lookAt(0,0,0);
  gl.render(scene,cam);
})();
build(Array.from({length:16},(_,i)=>({name:"sample-"+(i+1),size:(i*977)%4000,language:Object.keys(colors)[i%7],stargazers_count:0})));
