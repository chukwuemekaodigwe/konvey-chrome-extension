import{d as c,w as i,o as u,c as l,e as f,a as d,u as _,i as m,b as h}from"./runtime-dom.esm-bundler-cqx55Ehb.js";import{_ as y,R as v,c as E,a as $}from"./auto-xaYoQC6I.js";const w={class:"p-10 flex flex-col flex-1 justify-center"},R={class:"flex flex-col items-center"},T=c({__name:"app",setup(e){y(()=>import("./index.js-ePY0PJZf.js"),__vite__mapDeps([]));const t=m("setupType");return i(()=>{t?t.setupType==="install"?document.title="Konvey App | Installed!":t.setupType==="update"&&(document.title="Konvey App | Updated!"):document.title="Konvey App"}),(s,a)=>(u(),l("div",w,[f("div",R,[d(_(v))])]))}}),o=new URLSearchParams(window.location.search).get("type"),r=E({history:$("/"),extendRoutes:e=>(e.push({path:"/",redirect:"/setup"}),e)});r.beforeEach((e,t,s)=>{if(e.path==="/"||e.path==="/setup"){if(o==="install")return s("/setup/install");if(o==="update")return s("/setup/update")}s()});const p=h(T);p.provide("setupType",{setupType:o});p.use(r).mount("#app");self.onerror=function(e,t,s,a,n){console.info(`Error: ${e}
Source: ${t}
Line: ${s}
Column: ${a}
Error object: ${n}`)};
function __vite__mapDeps(indexes) {
  if (!__vite__mapDeps.viteFileDeps) {
    __vite__mapDeps.viteFileDeps = []
  }
  return indexes.map((i) => __vite__mapDeps.viteFileDeps[i])
}
