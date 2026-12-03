const navToggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.main-nav');navToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');navToggle.setAttribute('aria-expanded',String(open));});document.querySelectorAll('.main-nav a').forEach(a=>a.addEventListener('click',()=>nav.classList.remove('open')));
const tabs=document.querySelectorAll('.fruit-tab');const panels={lychee:document.querySelector('#lychee-panel'),mango:document.querySelector('#mango-panel')};tabs.forEach(tab=>tab.addEventListener('click',()=>{const chosen=tab.dataset.fruit;tabs.forEach(item=>{item.classList.toggle('active',item===tab);item.setAttribute('aria-selected',String(item===tab));});Object.entries(panels).forEach(([name,panel])=>panel.classList.toggle('hidden',name!==chosen));}));
const dialog=document.querySelector('#info-dialog');const title=document.querySelector('#dialog-title');document.querySelectorAll('[data-open-info]').forEach(button=>button.addEventListener('click',()=>{title.textContent=button.dataset.openInfo==='lychee'?'荔枝｜營養資訊':'芒果｜營養資訊';dialog.showModal();}));document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
document.querySelectorAll('.quiz-options button').forEach(button=>button.addEventListener('click',()=>{document.querySelector('#quiz-result').textContent=button.dataset.answer==='lychee'?'今天的你，適合一口清爽的荔枝！':'今天的你，適合一口陽光的芒果！';}));
document.querySelectorAll('.fact-toggle').forEach(button=>button.addEventListener('click',()=>{const card=button.closest('.knowledge-card');const open=card.classList.toggle('open');button.setAttribute('aria-expanded',String(open));button.textContent=open?'收起冷知識　−':'展開冷知識　＋';}));
const verifiedFruitInfo={lychee:{name:'荔枝',origin:'屏東縣（品牌設定／來源地待確認）',kcal:'66 kcal',protein:'0.8 g',fat:'0.4 g',carbs:'16.53 g',fiber:'1.3 g',vitaminC:'71.5 mg'},mango:{name:'芒果',origin:'屏東縣（品牌設定／來源地待確認）',kcal:'60 kcal',protein:'0.82 g',fat:'0.38 g',carbs:'15 g',fiber:'1.6 g',vitaminC:'36.4 mg'}};
document.querySelectorAll('.panel-copy').forEach(copy=>{const meta=document.createElement('p');meta.className='origin-line';meta.textContent='產地｜屏東縣（品牌設定／來源地待確認）';copy.append(meta);});
document.querySelectorAll('[data-open-info]').forEach(button=>button.addEventListener('click',()=>{const info=verifiedFruitInfo[button.dataset.openInfo];dialogTitle.textContent=info.name+'｜營養資訊';dialog.querySelector('p:not(.section-kicker)').innerHTML='參考基準：每 100 克生鮮可食部。數值會因品種、成熟度與資料來源而異；此頁僅作品牌展示。<br><strong>產地：</strong>'+info.origin+'<br><small>資料來源：<a href="https://fdc.nal.usda.gov/" target="_blank" rel="noopener">USDA FoodData Central</a></small>';dialog.querySelector('.nutrition-grid').innerHTML='<div><strong>熱量</strong><span>'+info.kcal+'</span></div><div><strong>蛋白質</strong><span>'+info.protein+'</span></div><div><strong>脂肪</strong><span>'+info.fat+'</span></div><div><strong>碳水化合物</strong><span>'+info.carbs+'</span></div><div><strong>膳食纖維</strong><span>'+info.fiber+'</span></div><div><strong>維生素 C</strong><span>'+info.vitaminC+'</span></div>'; }));

const farmCanvas=document.querySelector('#farm-panorama');
if(farmCanvas){
  const farmFrame=document.querySelector('#farm-viewer-frame');
  const farmLoading=document.querySelector('#farm-viewer-loading');
  const farmButtons=[...document.querySelectorAll('[data-farm-scene]')];
  const farmScenes={
    lychee:{image:'作業成果/圖片/20261203_荔枝園360全景.png',label:'場景 01 / 荔枝',title:'荔枝園小徑',copy:'沿著果樹間的小路環視一圈，看看枝葉間點綴的紅色荔枝。拖動畫面，探索不同方向的果園景色。',alt:'AI 生成的荔枝園 360 全景示意'},
    mango:{image:'作業成果/圖片/20261203_芒果園360全景.png',label:'場景 02 / 芒果',title:'芒果園日光步道',copy:'在綠葉與陽光之間尋找成熟的芒果，沿著果園小路轉動視角，感受夏日果園的景色。',alt:'AI 生成的芒果園 360 全景示意'}
  };
  const panoramaControl=document.querySelectorAll('[data-panorama-control]');
  const sceneLabel=document.querySelector('#farm-scene-label');
  const sceneTitle=document.querySelector('#farm-scene-title');
  const sceneCopy=document.querySelector('#farm-scene-copy');
  const gl=farmCanvas.getContext('webgl',{antialias:false,alpha:false});
  let activeScene='lychee';
  let loadSequence=0;

  if(!gl){
    farmFrame.classList.add('fallback');
    farmFrame.style.backgroundImage=`url("${farmScenes.lychee.image}")`;
    farmLoading.textContent='此瀏覽器不支援互動全景，請以新版瀏覽器開啟。';
    farmButtons.forEach(button=>button.addEventListener('click',()=>{
      activeScene=button.dataset.farmScene;
      farmFrame.style.backgroundImage=`url("${farmScenes[activeScene].image}")`;
      farmButtons.forEach(item=>{const selected=item===button;item.classList.toggle('active',selected);item.setAttribute('aria-pressed',String(selected));});
      sceneLabel.textContent=farmScenes[activeScene].label;
      sceneTitle.textContent=farmScenes[activeScene].title;
      sceneCopy.textContent=farmScenes[activeScene].copy;
    }));
    panoramaControl.forEach(control=>control.hidden=true);
  }else{
    const vertexSource=`attribute vec2 a_position;varying vec2 v_uv;void main(){v_uv=a_position*0.5+0.5;gl_Position=vec4(a_position,0.0,1.0);}`;
    const fragmentSource=`precision highp float;uniform sampler2D u_panorama;uniform float u_yaw;uniform float u_pitch;uniform float u_fov;uniform float u_aspect;uniform vec2 u_vRange;varying vec2 v_uv;const float PI=3.141592653589793;void main(){vec2 screen=v_uv*2.0-1.0;float viewScale=tan(radians(u_fov)*0.5);vec3 ray=normalize(vec3(screen.x*u_aspect*viewScale,screen.y*viewScale,1.0));float cp=cos(u_pitch);float sp=sin(u_pitch);ray=vec3(ray.x,cp*ray.y-sp*ray.z,sp*ray.y+cp*ray.z);float cy=cos(u_yaw);float sy=sin(u_yaw);ray=vec3(cy*ray.x+sy*ray.z,ray.y,-sy*ray.x+cy*ray.z);float longitude=atan(ray.x,ray.z);float latitude=asin(clamp(ray.y,-1.0,1.0));vec2 uv=vec2(fract(longitude/(2.0*PI)+0.5),0.5-latitude/PI);uv.y=u_vRange.x+uv.y*u_vRange.y;gl_FragColor=texture2D(u_panorama,uv);}`;
    const compileShader=(type,source)=>{const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(message||'全景著色器編譯失敗');}return shader;};
    let program;
    try{
      program=gl.createProgram();
      gl.attachShader(program,compileShader(gl.VERTEX_SHADER,vertexSource));
      gl.attachShader(program,compileShader(gl.FRAGMENT_SHADER,fragmentSource));
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'全景程式初始化失敗');
    }catch(error){
      program=null;
      farmFrame.classList.add('fallback');
      farmFrame.style.backgroundImage=`url("${farmScenes.lychee.image}")`;
      farmLoading.textContent='互動全景無法啟動，此處顯示靜態場景。';
      panoramaControl.forEach(control=>control.hidden=true);
      farmButtons.forEach(button=>button.addEventListener('click',()=>{
        activeScene=button.dataset.farmScene;
        farmFrame.style.backgroundImage=`url("${farmScenes[activeScene].image}")`;
        farmButtons.forEach(item=>{const selected=item===button;item.classList.toggle('active',selected);item.setAttribute('aria-pressed',String(selected));});
        sceneLabel.textContent=farmScenes[activeScene].label;
        sceneTitle.textContent=farmScenes[activeScene].title;
        sceneCopy.textContent=farmScenes[activeScene].copy;
      }));
    }

    if(program){
      const positions=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,positions);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      gl.useProgram(program);
      const positionLocation=gl.getAttribLocation(program,'a_position');
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation,2,gl.FLOAT,false,0,0);
      const uniforms={
        panorama:gl.getUniformLocation(program,'u_panorama'),
        yaw:gl.getUniformLocation(program,'u_yaw'),
        pitch:gl.getUniformLocation(program,'u_pitch'),
        fov:gl.getUniformLocation(program,'u_fov'),
        aspect:gl.getUniformLocation(program,'u_aspect'),
        vRange:gl.getUniformLocation(program,'u_vRange')
      };
      const texture=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.uniform1i(uniforms.panorama,0);
      let yaw=0;
      let pitch=-0.12;
      let fieldOfView=76;
      let autoRotate=true;
      let dragging=null;
      let lastFrame=0;
      const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

      const resizeCanvas=()=>{
        const bounds=farmCanvas.getBoundingClientRect();
        const pixelRatio=Math.min(window.devicePixelRatio||1,1.75);
        const width=Math.max(1,Math.round(bounds.width*pixelRatio));
        const height=Math.max(1,Math.round(bounds.height*pixelRatio));
        if(farmCanvas.width!==width||farmCanvas.height!==height){farmCanvas.width=width;farmCanvas.height=height;gl.viewport(0,0,width,height);}
      };

      const render=(timestamp)=>{
        resizeCanvas();
        if(autoRotate&&!dragging&&lastFrame)yaw+=Math.min(timestamp-lastFrame,50)*0.000018;
        lastFrame=timestamp;
        gl.clearColor(0.05,0.16,0.22,1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uniforms.yaw,yaw);
        gl.uniform1f(uniforms.pitch,pitch);
        gl.uniform1f(uniforms.fov,fieldOfView);
        gl.uniform1f(uniforms.aspect,farmCanvas.width/Math.max(farmCanvas.height,1));
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        window.requestAnimationFrame(render);
      };

      const updateAutoButton=()=>{
        const button=document.querySelector('[data-panorama-control="auto"]');
        button.textContent=autoRotate?'暫停旋轉':'開始旋轉';
        button.setAttribute('aria-pressed',String(autoRotate));
      };

      const loadScene=(sceneName)=>{
        const scene=farmScenes[sceneName];
        const request=++loadSequence;
        farmLoading.classList.remove('hidden');
        const image=new Image();
        image.onload=()=>{
          if(request!==loadSequence)return;
          gl.bindTexture(gl.TEXTURE_2D,texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
          const verticalSpan=Math.min(1,image.width/(2*image.height));
          gl.uniform2f(uniforms.vRange,(1-verticalSpan)/2,verticalSpan);
          activeScene=sceneName;
          farmCanvas.setAttribute('aria-label',scene.alt);
          farmLoading.classList.add('hidden');
        };
        image.onerror=()=>{if(request===loadSequence)farmLoading.textContent='全景圖片載入失敗，請重新整理頁面。';};
        image.src=scene.image;
        farmButtons.forEach(button=>{const selected=button.dataset.farmScene===sceneName;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected));});
        sceneLabel.textContent=scene.label;
        sceneTitle.textContent=scene.title;
        sceneCopy.textContent=scene.copy;
      };

      farmCanvas.addEventListener('pointerdown',event=>{dragging={x:event.clientX,y:event.clientY};farmCanvas.classList.add('dragging');farmCanvas.setPointerCapture(event.pointerId);});
      farmCanvas.addEventListener('pointermove',event=>{if(!dragging)return;const deltaX=event.clientX-dragging.x;const deltaY=event.clientY-dragging.y;dragging={x:event.clientX,y:event.clientY};yaw-=deltaX*0.004;pitch=clamp(pitch+deltaY*0.003,-1.25,1.25);});
      const finishDrag=()=>{dragging=null;farmCanvas.classList.remove('dragging');};
      farmCanvas.addEventListener('pointerup',finishDrag);
      farmCanvas.addEventListener('pointercancel',finishDrag);
      farmCanvas.addEventListener('wheel',event=>{event.preventDefault();fieldOfView=clamp(fieldOfView+(event.deltaY>0?5:-5),40,100);},{passive:false});
      farmCanvas.addEventListener('keydown',event=>{
        const movement=0.12;
        if(event.key==='ArrowLeft')yaw-=movement;
        else if(event.key==='ArrowRight')yaw+=movement;
        else if(event.key==='ArrowUp')pitch=clamp(pitch+movement,-1.25,1.25);
        else if(event.key==='ArrowDown')pitch=clamp(pitch-movement,-1.25,1.25);
        else if(event.key==='+'||event.key==='=')fieldOfView=clamp(fieldOfView-5,40,100);
        else if(event.key==='-')fieldOfView=clamp(fieldOfView+5,40,100);
        else return;
        event.preventDefault();
      });
      panoramaControl.forEach(button=>button.addEventListener('click',()=>{
        const action=button.dataset.panoramaControl;
        if(action==='zoom-in')fieldOfView=clamp(fieldOfView-8,40,100);
        if(action==='zoom-out')fieldOfView=clamp(fieldOfView+8,40,100);
        if(action==='reset'){yaw=0;pitch=-0.12;fieldOfView=76;}
        if(action==='auto'){autoRotate=!autoRotate;updateAutoButton();}
        if(action==='fullscreen'&&farmFrame.requestFullscreen)farmFrame.requestFullscreen();
      }));
      document.addEventListener('fullscreenchange',()=>{
        const button=document.querySelector('[data-panorama-control="fullscreen"]');
        button.textContent=document.fullscreenElement===farmFrame?'退出全螢幕':'全螢幕';
      });
      farmButtons.forEach(button=>button.addEventListener('click',()=>loadScene(button.dataset.farmScene)));
      updateAutoButton();
      loadScene('lychee');
      window.requestAnimationFrame(render);
    }
  }
}

const backgroundMusic=document.querySelector('#background-music');
const musicToggle=document.querySelector('#music-toggle');
const musicToggleLabel=document.querySelector('#music-toggle-label');
if(backgroundMusic&&musicToggle&&musicToggleLabel){
  backgroundMusic.volume=0.35;
  let musicLoadFailed=false;
  const updateMusicControl=()=>{
    if(musicLoadFailed)return;
    const isPlaying=!backgroundMusic.paused;
    musicToggle.setAttribute('aria-pressed',String(isPlaying));
    musicToggle.setAttribute('aria-label',isPlaying?'暫停背景音樂':'播放背景音樂');
    musicToggleLabel.textContent=isPlaying?'暫停音樂':'播放音樂';
  };
  musicToggle.addEventListener('click',async()=>{
    if(backgroundMusic.paused){
      try{await backgroundMusic.play();updateMusicControl();}
      catch{musicLoadFailed=true;musicToggleLabel.textContent='無法播放音樂';musicToggle.setAttribute('aria-label','背景音樂無法播放');}
    }else backgroundMusic.pause();
  });
  backgroundMusic.addEventListener('play',updateMusicControl);
  backgroundMusic.addEventListener('pause',updateMusicControl);
  backgroundMusic.addEventListener('error',()=>{musicLoadFailed=true;musicToggleLabel.textContent='音樂載入失敗';musicToggle.setAttribute('aria-label','背景音樂載入失敗');});
}
