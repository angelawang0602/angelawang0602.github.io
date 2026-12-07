/* SO-101 explorer. Classic entry script + CDN imports + embedded GLB = file:// safe.
   Official TheRobotStudio assets: Apache-2.0. Editable prose in content.js. */
(function () {
  'use strict';
  const C = window.SITE_CONTENT && window.SITE_CONTENT.robotArm;
  const host = document.querySelector('#so101 .container');
  if (!C || !host) return;
  const P = C.pose, jointDefs = window.SO101_JOINTS || [];
  const L = C.labels, reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k,v]) => { if (k === 'text') n.textContent = v; else if (k === 'class') n.className = v; else n.setAttribute(k,v); });
    (children || []).forEach(c => n.append(c)); return n;
  }
  const external = (url,text) => el('a',{href:url,target:'_blank',rel:'noopener noreferrer',text});
  const btn = (text,cls) => el('button',{type:'button',class:cls || 'so-btn',text});
  host.append(el('p',{class:'so-eyebrow',text:C.eyebrow}),el('h2',{id:'so101-heading',class:'section__heading so-heading',text:C.heading}),el('p',{class:'so-intro',text:C.intro}));
  const assembled = btn(L.assemble,'so-mode is-active'), exploded = btn(L.explode,'so-mode');
  assembled.setAttribute('aria-pressed','true'); exploded.setAttribute('aria-pressed','false');
  const modes = el('div',{class:'so-modes',role:'group','aria-label':'Assembly mode'},[assembled,exploded]);
  const motion = btn(L.motion), reset = btn(L.reset), poseToggle=btn(P.open);
  poseToggle.setAttribute('aria-expanded','false');poseToggle.setAttribute('aria-controls','so-pose-panel');
  motion.setAttribute('aria-pressed','false');
  const toolbar = el('div',{class:'so-toolbar'},[modes,el('div',{class:'so-actions'},[poseToggle,motion,reset])]);
  const loading = el('p',{class:'so-loading',role:'status',text:L.loading});
  const fallback = el('div',{class:'so-fallback',hidden:''},[el('img',{src:C.photo,alt:C.photoAlt}),el('p',{text:L.fallback})]);
  const stage = el('div',{class:'so-stage','aria-label':'Interactive SO-101 follower arm'},[loading,fallback]);
  const badge = el('span',{class:'so-stage-badge',text:'ASSEMBLED / OFFICIAL CAD'});
  const hint = el('p',{class:'so-hint',text:L.hint});
  const jointName=el('span',{class:'so-joint-name'}),jointValue=el('output',{class:'so-joint-value'}),jointMode=el('span',{class:'so-joint-mode'});
  const jointReadout=el('div',{class:'so-joint-readout',hidden:'','aria-label':P.readout},[jointName,jointValue,jointMode]);
  stage.append(badge,hint,jointReadout);
  const range = el('input',{type:'range',id:'so-explode',min:0,max:100,step:1,value:0,'aria-label':L.slider});
  const output = el('output',{for:'so-explode',text:'0%'});
  const slider = el('div',{class:'so-slider'},[el('label',{for:'so-explode',text:L.slider}),output,range,el('div',{class:'so-slider-ends'},[el('span',{text:'Together'}),el('span',{text:'Taken apart'})])]);
  const view = el('div',{class:'so-view'},[toolbar,stage,slider]);
  const parts = el('div',{class:'so-parts',role:'group','aria-label':L.parts});
  const all = btn(L.all,'so-part is-active'); all.dataset.part = 'all'; all.setAttribute('aria-pressed','true'); parts.append(all);
  C.parts.forEach(p => { const b=btn(p.label,'so-part'); b.dataset.part=p.id; b.setAttribute('aria-pressed','false'); parts.append(b); });
  const card = el('article',{class:'so-card',id:'so-part-card','aria-live':'polite','aria-atomic':'true'});
  const side = el('aside',{class:'so-side','aria-label':'Arm parts guide'},[el('p',{class:'so-side-title',text:L.parts}),parts,card]);
  const explorer = el('div',{class:'so-explorer'},[view,side]); host.append(explorer);
  const poseFields=new Map();
  const posePanel=el('details',{class:'so-pose',id:'so-pose-panel'},[el('summary',{text:P.title})]);
  const poseStatus=el('p',{class:'so-pose-status',text:P.hint});
  const poseGrid=el('div',{class:'so-pose-grid'});
  const deg=r=>r*180/Math.PI, rad=d=>d*Math.PI/180;
  jointDefs.forEach((j,i)=>{
    const input=el('input',{type:'range',id:'so-pose-'+j.name,min:deg(j.min),max:deg(j.max),step:'0.1',value:0,'data-joint':j.name,'aria-describedby':'so-pose-limits'});
    const out=el('output',{for:input.id,text:'0.0°'});
    const row=el('div',{class:'so-pose-row'},[el('label',{for:input.id,text:(i+1)+'. '+P.joints[j.name]}),out,input,el('span',{class:'so-pose-range',text:deg(j.min).toFixed(1)+'° to '+deg(j.max).toFixed(1)+'°'})]);
    input.disabled=true;poseFields.set(j.name,{input,out});poseGrid.append(row);
    input.addEventListener('input',()=>{if(viewer){const value=rad(Number(input.value));stopDemo();viewer.setPose(j.name,value);}});
    input.addEventListener('focus',()=>{if(viewer)viewer.active(j.name);});
  });
  const resetPose=btn(P.reset),fitPose=btn(P.fit);resetPose.disabled=true;fitPose.disabled=true;
  posePanel.append(poseStatus,poseGrid,el('div',{class:'so-pose-actions'},[resetPose,fitPose]),el('p',{class:'so-pose-limits',id:'so-pose-limits',text:P.limits}),el('p',{class:'so-pose-keys',text:P.keyboard}));host.append(posePanel);
  poseToggle.addEventListener('click',()=>{posePanel.open=!posePanel.open;if(posePanel.open)posePanel.scrollIntoView({block:'nearest',behavior:'instant'});});
  posePanel.addEventListener('toggle',()=>poseToggle.setAttribute('aria-expanded',String(posePanel.open)));
  resetPose.addEventListener('click',()=>{if(viewer){stopDemo();viewer.resetPose();}});
  fitPose.addEventListener('click',()=>{if(viewer)viewer.fit();});
  function syncPose(angles,active,dragging,enabled,renderAngles) {
    jointDefs.forEach((j,i)=>{const f=poseFields.get(j.name),value=deg(angles[i]);f.input.value=value;f.out.textContent=(value>=0?'+':'')+value.toFixed(1)+'°';f.input.setAttribute('aria-valuetext',value.toFixed(1)+' degrees');f.input.disabled=!enabled;f.input.closest('.so-pose-row').classList.toggle('is-active',active===j.name);});
    resetPose.disabled=!enabled;fitPose.disabled=!viewer;motion.disabled=reduce.matches||!enabled;
    poseStatus.textContent=enabled?P.hint:P.paused;
    jointReadout.hidden=!active||!enabled;
    if(active){const i=jointDefs.findIndex(j=>j.name===active),value=deg((renderAngles||angles)[i]);jointName.textContent=P.joints[active];jointValue.textContent=(value>=0?'+':'')+value.toFixed(1)+'°';jointMode.textContent=dragging?P.dragging:'ARROWS ADJUST · ESC CAMERA';}
    stage.classList.toggle('is-posing',!!dragging);
  }
  const accessibilityNote = el('p',{class:'so-access-note',text:reduce.matches?L.reduced:L.pick}); host.append(accessibilityNote);
  const applications=el('section',{class:'so-applications','aria-labelledby':'so-applications-heading'},[
    el('p',{class:'so-eyebrow',text:C.applications.eyebrow}),el('h3',{id:'so-applications-heading',text:C.applications.heading}),
    el('div',{class:'so-application-grid'},C.applications.items.map(a=>el('article',{class:'so-application'},[el('p',{class:'so-application-label',text:a.label}),el('h4',{text:a.title}),el('p',{text:a.text})])))
  ]);host.append(applications);
  function photo(src,alt,label) { return el('figure',{class:'so-photo'},[el('a',{href:src,target:'_blank',rel:'noopener'},[el('img',{src,alt,loading:'lazy'})]),el('figcaption',{text:label})]); }
  const credits = el('details',{class:'so-credits'},[el('summary',{text:L.references}),el('ul',{},C.sources.map(s=>el('li',{},[external(s.url,s.label)]))),el('p',{text:C.credit}),el('a',{href:C.license,text:'Apache-2.0 license'})]);
  host.append(el('div',{class:'so-build-photos'},[photo(C.photo,C.photoAlt,L.photoLabel),photo(C.detailPhoto,C.detailAlt,L.detailLabel)]),credits);

  let current='all', viewer=null, targetExplode=0, demo=false;
  function choose(id) {
    current=id;
    parts.querySelectorAll('button').forEach(b=>{const active=b.dataset.part===id;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});
    const p=C.parts.find(p=>p.id===id), info=p || C.overview;
    card.replaceChildren(el('p',{class:'so-card-role',text:p ? p.number+' / '+p.role : 'SYSTEM OVERVIEW'}),el('h3',{text:info.title}),el('p',{class:'so-card-desc',text:info.description}),el('dl',{class:'so-specs'},info.specs.map(([k,v])=>el('div',{},[el('dt',{text:k}),el('dd',{text:v})]))));
    if(info.note)card.append(el('p',{class:'so-card-note',text:info.note}));
    if(viewer)viewer.highlight(id);
  }
  parts.addEventListener('click',e=>{const b=e.target.closest('button[data-part]');if(b)choose(b.dataset.part);});
  choose('all');
  function stopDemo() { demo=false;motion.textContent=L.motion;motion.setAttribute('aria-pressed','false');accessibilityNote.textContent=reduce.matches?L.reduced:L.pick;badge.textContent=targetExplode===0?'ASSEMBLED / OFFICIAL CAD':'EXPLODED / '+Math.round(targetExplode*100)+'%';if(viewer)viewer.demo(false); }
  function separation(v) {
    targetExplode=Math.max(0,Math.min(1,v));
    if(targetExplode>0)stopDemo();
    range.value=Math.round(targetExplode*100);output.textContent=range.value+'%';
    assembled.classList.toggle('is-active',targetExplode===0);exploded.classList.toggle('is-active',targetExplode>0);
    assembled.setAttribute('aria-pressed',String(targetExplode===0));exploded.setAttribute('aria-pressed',String(targetExplode>0));
    badge.textContent=targetExplode===0?'ASSEMBLED / OFFICIAL CAD': 'EXPLODED / '+range.value+'%';
    if(viewer)viewer.explode(targetExplode);
  }
  range.addEventListener('input',()=>separation(Number(range.value)/100));
  assembled.addEventListener('click',()=>separation(0)); exploded.addEventListener('click',()=>separation(1));
  motion.addEventListener('click',()=>{if(!viewer||reduce.matches)return;if(demo){stopDemo();return;}separation(0);demo=true;motion.textContent=L.stop;motion.setAttribute('aria-pressed','true');badge.textContent='JOINT MOTION / VISUAL DEMO';accessibilityNote.textContent=L.motionNote;viewer.demo(true);});
  reset.addEventListener('click',()=>{stopDemo();separation(0);choose('all');if(viewer)viewer.reset();});
  function reducedChanged() {motion.disabled=reduce.matches||!viewer;if(reduce.matches)stopDemo();accessibilityNote.textContent=reduce.matches?L.reduced:L.pick;if(viewer)viewer.explode(targetExplode);}
  reduce.addEventListener('change',reducedChanged);
  [assembled,exploded,motion,reset,range].forEach(n=>n.disabled=true);
  function fail() {
    if(viewer)viewer.dispose();viewer=null;stage.classList.remove('is-ready');stage.classList.add('is-fallback');stage.querySelector('canvas')?.remove();loading.hidden=true;fallback.hidden=false;badge.hidden=true;hint.hidden=true;
    [assembled,exploded,motion,reset,range,resetPose,fitPose].forEach(n=>n.disabled=true);poseFields.forEach(f=>f.input.disabled=true);jointReadout.hidden=true;poseStatus.textContent='Pose editing requires the 3D viewer; the parts guide remains available.';
  }
  // Timeout ensures a blocked CDN cannot leave an endless spinner.
  const timeout=setTimeout(fail,22000); let expired=false;
  const timer=setTimeout(()=>{expired=true;},22000);
  Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/controls/OrbitControls.js'),import('three/addons/libs/meshopt_decoder.module.js')])
    .then(async ([THREE,{GLTFLoader},{OrbitControls},{MeshoptDecoder}])=>{
      const bytes=Uint8Array.from(atob(window.SO101_MODEL_BASE64),c=>c.charCodeAt(0));
      const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const gltf=await new Promise((resolve,reject)=>loader.parse(bytes.buffer,'',resolve,reject));
      if(expired)return;
      viewer=build(THREE,OrbitControls,gltf.scene);
      clearTimeout(timeout);clearTimeout(timer);loading.hidden=true;stage.classList.add('is-ready');
      [assembled,exploded,motion,reset,range].forEach(n=>n.disabled=false);reducedChanged();choose(current);viewer.explode(targetExplode);fitPose.disabled=false;
    }).catch(()=>{clearTimeout(timeout);clearTimeout(timer);fail();});

  function build(T,OrbitControls,model) {
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
    const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','3D SO-101 arm. Drag a link to rotate its joint; drag background to orbit. Keyboard: 1 to 6 selects a joint, arrows adjust, Shift is fine adjustment, Escape returns arrows to camera, R resets pose. Plus/minus zoom the camera. Pose sliders provide another option.');stage.prepend(canvas);
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,0.005,20);
    scene.add(new T.HemisphereLight(0xffffff,0x687385,1.6));
    const key=new T.DirectionalLight(0xfff4e8,2.4);key.position.set(.3,.8,.5);scene.add(key);
    const fill=new T.DirectionalLight(0xdce6ff,1.0);fill.position.set(-.6,.3,-.3);scene.add(fill);
    const rim=new T.DirectionalLight(0xffffff,1.0);rim.position.set(.5,.4,-.5);scene.add(rim);scene.add(model);
    model.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(model),sphere=bounds.getBoundingSphere(new T.Sphere()),homeTarget=bounds.getCenter(new T.Vector3());
    const controls=new OrbitControls(camera,canvas);controls.enableDamping=!reduce.matches;controls.dampingFactor=.12;controls.minDistance=.18;controls.maxDistance=2.6;controls.maxPolarAngle=Math.PI*.94;
    const meshes=[],jointNodes=[],baseQuats=new Map(),pose=jointDefs.map(()=>0);let activeJoint=null,drag=null,demoBase=null;let hover=null,selected=current,amount=0,goal=0,running=false,visible=true,last=0,demoStart=0,disposed=false,dirty=true;
    controls.addEventListener('change',()=>{dirty=true;});
    const groups={};
    function group(name) {
      if(/^servo_/.test(name))return 'servos';
      if(name.includes('waveshare'))return 'mount';
      if(name.startsWith('base_'))return 'base';
      if(name.startsWith('rotation_pitch')||name.startsWith('motor_holder_so101_base'))return 'shoulder';
      if(name.startsWith('upper_arm'))return 'upper';
      if(name.startsWith('under_arm')||name.startsWith('motor_holder_so101_wrist'))return 'forearm';
      if(name.startsWith('wrist_roll_pitch'))return 'wrist';
      if(name.startsWith('wrist_roll_follower'))return 'roll';
      if(name.startsWith('moving_jaw'))return 'jaw';return 'base';
    }
    const offsets={base:[-.025,0,0],shoulder:[0,.045,0],upper:[.035,.115,0],forearm:[.105,.17,0],wrist:[.18,.2,0],roll:[.25,.22,0],jaw:[.28,.22,.085],mount:[-.07,.03,-.10]};
    const servoOffsets=[[0,.03,.13],[.015,.055,.14],[.035,.115,.14],[.105,.17,.14],[.18,.2,.14],[.25,.22,.14]];
    const linkNames=['shoulder_pan','shoulder_lift_upper_arm','elbow_forearm','wrist_flex','wrist_roll_static_jaw','gripper_moving_jaw'];
    model.traverse(o=>{
      if(linkNames.includes(o.name)){jointNodes.push(o);baseQuats.set(o,o.quaternion.clone());}
      if(!o.isMesh)return;
      o.material=o.material.clone();o.material.side=T.DoubleSide;
      const id=group(o.name);o.userData.part=id;o.userData.home=o.position.clone();
      o.material.color.set(id==='servos'?'#30343b':'#ef7817');
      o.userData.originalColor=o.material.color.clone();
      let delta=id==='servos'?servoOffsets[Number(o.name.replace('servo_',''))-1]:offsets[id];
      if(o.name.startsWith('base_motor_holder'))delta=[-.04,.03,-.065];
      if(o.name.startsWith('motor_holder_so101_base'))delta=[-.01,.065,-.07];
      if(o.name.startsWith('motor_holder_so101_wrist'))delta=[.105,.17,-.075];
      const inv=o.parent.getWorldQuaternion(new T.Quaternion()).invert();
      o.userData.worldOffset=new T.Vector3(...delta);
      o.userData.offset=o.userData.worldOffset.clone().applyQuaternion(inv);
      meshes.push(o);(groups[id]||(groups[id]=[])).push(o);
    });
    // A quiet ground grid provides scale without inventing hardware.
    const grid=new T.GridHelper(1.3,26,0xb4b7c1,0xc9ccd4);grid.position.set(.21,bounds.min.y-.002,0);grid.material.transparent=true;grid.material.opacity=document.documentElement.dataset.theme==='dark'?.12:.2;scene.add(grid);
    const shadow=new T.Mesh(new T.PlaneGeometry(.18,.13),new T.MeshBasicMaterial({color:0x404060,transparent:true,opacity:.055,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.position.set(.025,bounds.min.y-.001,0);scene.add(shadow);
    let homeDistance=.9, fittedTarget=homeTarget.clone(),lastFit=0;
    function size() {
      dirty=true;const w=stage.clientWidth,h=stage.clientHeight,oldAspect=camera.aspect;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
      if(!lastFit)home();
      else {const ratio=Math.min(1,oldAspect/1.35)/Math.min(1,camera.aspect/1.35);camera.position.sub(controls.target).multiplyScalar(ratio).add(controls.target);homeDistance*=ratio;}
    }
    function home() { const box=new T.Box3().setFromObject(model),target=box.getCenter(new T.Vector3()),radius=box.getBoundingSphere(new T.Sphere()).radius;homeDistance=radius/Math.sin(T.MathUtils.degToRad(camera.fov*.5))*.90/Math.min(1,camera.aspect/1.35);fittedTarget.copy(target);controls.target.copy(target);camera.position.copy(target).add(new T.Vector3(.65,.5,1.2).normalize().multiplyScalar(homeDistance));camera.lookAt(target);controls.update();dirty=true;lastFit=1; }
    function highlight(id) {
      dirty=true;selected=id;
      meshes.forEach(o=>{const active=id!=='all'&&o.userData.part===id;const hovered=hover&&o.userData.part===hover;
        o.material.color.copy(o.userData.originalColor);o.material.emissive.set(active?0x3d35bf:hovered?0xa04d0d:0x000000);o.material.emissiveIntensity=active?.45:hovered?.18:0;
        if(active)o.material.color.lerp(new T.Color(0x9d96fb),.40);
      });
    }
    const jointObjects=jointDefs.map(j=>model.getObjectByName(j.node));
    const axis=new T.Vector3(0,0,1);
    const ring=new T.Mesh(new T.TorusGeometry(.019,.0016,8,64),new T.MeshBasicMaterial({color:0x8175ef,depthTest:false,transparent:true,opacity:.95}));ring.renderOrder=100;ring.visible=false;scene.add(ring);
    function enabled(){return goal===0&&amount<.002;}
    function updateRing(){
      const i=jointDefs.findIndex(j=>j.name===activeJoint);ring.visible=i>=0&&enabled();
      if(ring.visible){const o=jointObjects[i];ring.position.copy(o.getWorldPosition(new T.Vector3()));ring.quaternion.copy(o.getWorldQuaternion(new T.Quaternion())).multiply(new T.Quaternion().setFromUnitVectors(axis,new T.Vector3(...jointDefs[i].axis).normalize()));}
    }
    function applyPose(values=pose){
      dirty=true;
      jointObjects.forEach((o,i)=>o.quaternion.copy(baseQuats.get(o)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(...jointDefs[i].axis).normalize(),T.MathUtils.clamp(values[i],jointDefs[i].min,jointDefs[i].max))));
      model.updateMatrixWorld(true);updateRing();syncPose(pose,activeJoint,!!drag,enabled(),values);
    }
    function setPose(name,value){
      if(!enabled())return;const i=jointDefs.findIndex(j=>j.name===name);if(i<0)return;
      activeJoint=name;pose[i]=T.MathUtils.clamp(value,jointDefs[i].min,jointDefs[i].max);applyPose();
    }
    function joints(t) {
      const duration=6;
      if(!running){applyPose();return;}
      if(t>=duration){stopDemo();return;}
      const amps=[.20,.17,.25,.22,.32,.28],cycles=[1,1,1,2,2,2];
      applyPose(pose.map((_,i)=>T.MathUtils.clamp(demoBase[i]+Math.sin(t/duration*Math.PI*2*cycles[i])*amps[i],jointDefs[i].min,jointDefs[i].max)));
    }
    function place(value) {
      dirty=true;
      model.updateMatrixWorld(true);
      meshes.forEach(o=>{const local=o.userData.worldOffset.clone().applyQuaternion(o.parent.getWorldQuaternion(new T.Quaternion()).invert());o.position.copy(o.userData.home).addScaledVector(local,value);});
      model.updateMatrixWorld(true);
      // Reframe while separating, preserving the visitor's chosen orbit direction.
      const target=new T.Box3().setFromObject(model).getCenter(new T.Vector3());
      const ratio=(1+value*.73)/(1+last*.73);const from=camera.position.clone().sub(controls.target).multiplyScalar(ratio);
      controls.target.copy(target);camera.position.copy(target).add(from);fittedTarget.copy(target);last=value;updateRing();syncPose(pose,activeJoint,!!drag,enabled());
    }
    const ray=new T.Raycaster(),pointer=new T.Vector2(),orbitPointers=new Set();let down=null;
    function hit(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(meshes,false)[0]||null;}
    function jointFor(object){
      if(/^servo_/.test(object.name))return jointDefs[Number(object.name.replace('servo_',''))-1];
      let o=object;while(o&&o!==model){const j=jointDefs.find(j=>j.node===o.name);if(j)return j;o=o.parent;}return null;
    }
    function activate(name){activeJoint=name;updateRing();syncPose(pose,activeJoint,!!drag,enabled());dirty=true;}
    function finishDrag(e){
      if(!drag)return;
      const old=drag;drag=null;controls.enabled=true;controls.enableDamping=!reduce.matches;
      if(canvas.hasPointerCapture(old.pointerId))canvas.releasePointerCapture(old.pointerId);
      canvas.style.cursor=enabled()?'ew-resize':'grab';applyPose();
      if(e&&e.type==='pointerup')choose(old.part);
    }
    // Capture before OrbitControls sees pointerdown: a link owns its joint drag,
    // while an empty-background gesture remains entirely OrbitControls' job.
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      if(drag){e.preventDefault();e.stopImmediatePropagation();return;}
      if(orbitPointers.size){orbitPointers.add(e.pointerId);down=null;activate(null);return;}
      const pick=hit(e),j=pick&&jointFor(pick.object);
      if(j&&enabled()){
        e.preventDefault();e.stopImmediatePropagation();stopDemo();
        controls.enableDamping=false;controls.update();controls.enabled=false;
        const i=jointDefs.indexOf(j),o=jointObjects[i];model.updateMatrixWorld(true);
        const pivot=o.getWorldPosition(new T.Vector3()),normal=new T.Vector3(...j.axis).applyQuaternion(o.getWorldQuaternion(new T.Quaternion())).normalize();
        // Project the rotation tangent at the grabbed surface to a screen-space
        // angular scrub. For near-axis/edge-on picks use a stable perpendicular.
        const tangent=normal.clone().cross(pick.point.clone().sub(pivot));
        const rect=canvas.getBoundingClientRect(),a=pick.point.clone().project(camera),b=pick.point.clone().addScaledVector(tangent,.1).project(camera);
        let tx=(b.x-a.x)*rect.width/2,ty=-(b.y-a.y)*rect.height/2,len=Math.hypot(tx,ty);
        let gain;
        if(len<2){const p0=pivot.clone().project(camera),p1=pivot.clone().addScaledVector(normal,.03).project(camera);tx=-(p1.y-p0.y)*rect.height;ty=-(p1.x-p0.x)*rect.width;len=Math.hypot(tx,ty);if(len<1){tx=1;ty=0;len=1;}gain=.012;}
        else gain=T.MathUtils.clamp(.1/len,.003,.025);
        drag={pointerId:e.pointerId,name:j.name,index:i,startX:e.clientX,startY:e.clientY,startAngle:pose[i],tx:tx/len,ty:ty/len,gain,part:pick.object.userData.part};
        activeJoint=j.name;canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';applyPose();canvas.focus({preventScroll:true});
      }else{orbitPointers.add(e.pointerId);activate(null);down=[e.clientX,e.clientY];}
    },{capture:true});
    canvas.addEventListener('pointermove',e=>{
      if(drag&&e.pointerId===drag.pointerId){e.preventDefault();e.stopImmediatePropagation();const delta=((e.clientX-drag.startX)*drag.tx+(e.clientY-drag.startY)*drag.ty)*drag.gain*(e.shiftKey?.25:1);setPose(drag.name,drag.startAngle+delta);return;}
      if(e.buttons||e.pointerType==='touch')return;
      const pick=hit(e),h=pick?.object.userData.part||null,j=pick&&jointFor(pick.object);
      if(h!==hover){hover=h;highlight(selected);}
      if(j&&enabled()){activate(j.name);canvas.style.cursor='ew-resize';}
      else canvas.style.cursor=h?'pointer':'grab';
    },{capture:true});
    canvas.addEventListener('pointerup',e=>{orbitPointers.delete(e.pointerId);if(drag){e.preventDefault();e.stopImmediatePropagation();finishDrag(e);return;}if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)choose(hit(e)?.object.userData.part||'all');down=null;},{capture:true});
    canvas.addEventListener('pointercancel',e=>{orbitPointers.delete(e.pointerId);if(drag){e.stopImmediatePropagation();finishDrag(e);}},{capture:true});
    canvas.addEventListener('lostpointercapture',()=>{if(drag)finishDrag();});
    canvas.addEventListener('pointerleave',()=>{if(!drag){hover=null;highlight(selected);}});
    canvas.addEventListener('keydown',e=>{
      if(e.target!==canvas)return;
      if(/^[1-6]$/.test(e.key)){e.preventDefault();activate(jointDefs[Number(e.key)-1].name);return;}
      if(e.key==='Escape'){e.preventDefault();if(drag)finishDrag();activate(null);return;}
      if(e.key.toLowerCase()==='r'){e.preventDefault();if(enabled()){stopDemo();pose.fill(0);applyPose();}return;}
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'].includes(e.key))return;e.preventDefault();
      if(activeJoint&&enabled()&&e.key.startsWith('Arrow')){stopDemo();const i=jointDefs.findIndex(j=>j.name===activeJoint),direction=['ArrowRight','ArrowUp'].includes(e.key)?1:-1;setPose(activeJoint,pose[i]+direction*(e.shiftKey?.5:2)*Math.PI/180);return;}
      const s=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      if(e.key==='ArrowLeft')s.theta-=.12;if(e.key==='ArrowRight')s.theta+=.12;if(e.key==='ArrowUp')s.phi=Math.max(.1,s.phi-.12);if(e.key==='ArrowDown')s.phi=Math.min(Math.PI-.15,s.phi+.12);if(e.key==='+'||e.key==='=')s.radius=Math.max(.18,s.radius*.9);if(e.key==='-')s.radius=Math.min(2.6,s.radius/.9);camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(s));controls.update();dirty=true;
    });
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();});
    const resize=new ResizeObserver(size);resize.observe(stage);size();
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{rootMargin:'150px'});observer.observe(stage);
    const themeObserver=new MutationObserver(()=>{const dark=document.documentElement.dataset.theme==='dark';grid.material.opacity=dark?.12:.2;dirty=true;});themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    let frame,lastTick=performance.now();
    function tick(now) {
      if(disposed)return;frame=requestAnimationFrame(tick);const dt=Math.min(.25,Math.max(0,(now-lastTick)/1000));lastTick=now;
      if(!visible||document.hidden)return;
      if(Math.abs(amount-goal)>.0002){amount=reduce.matches?goal:T.MathUtils.lerp(amount,goal,1-Math.exp(-12*dt));if(Math.abs(amount-goal)<.0005)amount=goal;place(amount);}
      if(running)joints((now-demoStart)/1000);
      controls.enableDamping=!reduce.matches&&!drag;const changed=drag?false:controls.update();if(dirty||changed||running){renderer.render(scene,camera);dirty=false;}
    }
    applyPose();frame=requestAnimationFrame(tick);
    return {
      setPose,active:activate,fit:home,
      resetPose(){if(!enabled())return;if(drag)finishDrag();pose.fill(0);activeJoint=null;applyPose();home();},
      highlight,
      explode(v){if(drag)finishDrag();goal=v;updateRing();syncPose(pose,activeJoint,false,enabled());if(reduce.matches){amount=v;place(v);}},
      demo(v){if(drag)finishDrag();running=v;if(v){demoBase=pose.slice();demoStart=performance.now();}else{applyPose();}},
      reset(){if(drag)finishDrag();dirty=true;last=0;amount=goal=0;meshes.forEach(o=>o.position.copy(o.userData.home));applyPose();home();},
      dispose(){disposed=true;cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();themeObserver.disconnect();controls.dispose();meshes.forEach(o=>{o.geometry.dispose();o.material.dispose();});ring.geometry.dispose();ring.material.dispose();renderer.dispose();}
    };
  }
})();
