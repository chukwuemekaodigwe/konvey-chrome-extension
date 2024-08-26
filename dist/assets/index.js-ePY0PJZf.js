let a="konveycamera",l=document.getElementById(a),i;function c(){if(l)document.querySelector("#konveycamera").style.display="block",document.querySelector("#konveycamera").style.visibility="hidden";else{const e=document.createElement("iframe");e.id=a,e.setAttribute("style",`
      position: fixed;
      width:250px;
      height:240px;
      bottom:15px;
      right:15px;
      background: none;
      z-index: 999999;
      border:none;
      overflow: hidden;
      display: none !important;
      border-radius: 0px;
    `),e.setAttribute("allow","camera; microphone");let o=!1,r,t;e.addEventListener("mousedown",n=>{o=!0,r=n.clientX-e.getBoundingClientRect().left,t=n.clientY-e.getBoundingClientRect().top}),e.addEventListener("mousemove",n=>{o&&(e.style.left=n.clientX-r+"px",e.style.top=n.clientY-t+"px")}),e.addEventListener("mouseup",()=>{o=!1}),e.src=chrome.runtime.getURL("./camera.html"),document.body.appendChild(e),document.querySelector("#konveycamera").style.display="block",document.querySelector("#konveycamera").style.visibility="hidden"}}c();chrome.storage.local.get("konvey_shape",e=>{i=e.konvey_shape});chrome.runtime.onMessage.addListener((e,o,r)=>{if(e.type==="ping")return r({status:"ok"}),!0;if(e.type=="notice"&&e.target=="start_camera"){const t=document.querySelector("#konveycamera");t?(t.style.borderRadius=`${i!="rounded"?i=="square"?"0%":"10%":"50%"} !important;`,t.style.visibility="visible"):console.error("Camera element not found")}else if(e.type=="notice"&&e.target=="stop_camera"){const t=document.querySelector("#konveycamera");t?t.style.visibility="hidden":console.error("Camera element not found")}});
