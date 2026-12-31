/* ==========================================================================
   home.js — 首页滚动交互（桃枝 taozhiyy 风格）
   1) 首屏：动态视频壁纸 #wp-stage 被裁成斜四边形、圆角，随滚动收小、随后上移；
   2) 关于区：sticky 窗口（58vw×52vh）随滚动放大到全屏，标题文字淡出；
   3) 其余区块纯 CSS / 静态。
   离开首页时还原 #wp-stage 的 inline 样式，避免影响其它视图。
   ========================================================================== */
(function(){
  'use strict';

  var _rzTeardown=null;
  var _rzHomeSuppressed=false;

  function rzScrollTo(id){
    var el=document.getElementById(id);
    if(!el)return;
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});
  }
  window.rzScrollTo=rzScrollTo;

  function rzLeaveHome(){
    if(_rzTeardown){try{_rzTeardown();}catch(e){} _rzTeardown=null;}
    var st=document.getElementById('wp-stage');
    if(st){
      st.style.clipPath='';st.style.borderRadius='';st.style.transform='';st.style.willChange='';
    }
    if(_rzHomeSuppressed&&typeof window.initWallpapers==='function'){
      _rzHomeSuppressed=false;
      try{window.initWallpapers();}catch(e){}
    }
  }
  window.rzLeaveHome=rzLeaveHome;

  function initHomeFx(){
    if(_rzTeardown){try{_rzTeardown();}catch(e){} _rzTeardown=null;}
    var root=document.querySelector('#view-home .rz-home');
    if(!root)return;

    var stage=document.getElementById('wp-stage');
    var reveal=document.getElementById('rz-reveal');
    var win=document.getElementById('rz-window');
    var winImg=document.getElementById('rz-window-img');
    var winCap=document.getElementById('rz-window-cap');
    var winTop=document.getElementById('rz-window-top');
    var hero=document.getElementById('rz-hero');
    var reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if(stage){
      stage.style.willChange='clip-path,transform';
      /* 首页首屏用 hero.webp 作背景；壁纸视频先暂停，离开首页时再恢复 */
      _rzHomeSuppressed=true;
      var vids=stage.querySelectorAll('video');
      vids.forEach(function(v){
        try{
          v.pause();
          v.addEventListener('play',function(){if(document.body.classList.contains('rz-home-view')){try{v.pause();}catch(e){}}});
        }catch(e){}
      });
    }

    var raf=0,lastW=0,lastH=0,lastP=-1,lastY=-1;

    function update(){
      var vh=window.innerHeight||document.documentElement.clientHeight||800;
      var vw=document.documentElement.clientWidth||window.innerWidth||1200;
      var y=window.scrollY||window.pageYOffset||0;

      /* ---- 1) HERO：把壁纸舞台裁成斜四边形并随页面滚走 ---- */
      if(stage){
        if(reduce){
          if(lastY!==y){
            stage.style.clipPath=y>4?'polygon(14% 0,72% 0,88% 90%,0% 95%)':'none';
            stage.style.borderRadius='0% 0% 40% 10%';
            stage.style.transform='translate3d(0,'+(-y)+'px,0)';
            lastY=y;
          }
        }else{
          var hp=y/(vh*0.5); if(hp<0)hp=0; if(hp>1)hp=1;
          if(hp!==lastP||y!==lastY){
            stage.style.clipPath='polygon('+(14*hp).toFixed(2)+'% 0,'+(100-28*hp).toFixed(2)+'% 0,'+(100-12*hp).toFixed(2)+'% '+(100-10*hp).toFixed(2)+'%,0% '+(100-5*hp).toFixed(2)+'%)';
            stage.style.borderRadius='0% 0% '+(40*hp).toFixed(2)+'% '+(10*hp).toFixed(2)+'%';
            stage.style.transform='translate3d(0,'+(-y)+'px,0)';
            lastP=hp;lastY=y;
          }
        }
      }

      /* ---- 2) REVEAL：sticky 窗口放大到全屏 ---- */
      if(win&&reveal){
        var r=reveal.getBoundingClientRect();
        var total=reveal.offsetHeight-vh;
        var p=total>0?(-r.top)/total:1;
        if(p<0)p=0; if(p>1)p=1;

        var phone=vw<768;
        var w0=phone?vw*0.92:vw*0.58;
        var h0=vh*0.52;
        var w=w0+(vw-w0)*p;
        var h=h0+(vh-h0)*p;
        win.style.width=w.toFixed(1)+'px';
        win.style.height=h.toFixed(1)+'px';
        var rad=(phone?28:36)*(1-p);
        win.style.borderRadius=rad>0.05?rad.toFixed(2)+'px':'0px';
        if(winImg){
          var s0=phone?1.04:1.08;
          winImg.style.transform='scale('+(1+(s0-1)*(1-p)).toFixed(3)+')';
        }
        if(winCap)winCap.style.opacity=Math.max(0,1-p*2.6).toFixed(3);
        if(winTop)winTop.style.opacity=Math.max(0,1-p*2.6).toFixed(3);
        lastW=w;lastH=h;
      }
    }

    function req(){
      if(raf)return;
      raf=requestAnimationFrame(function(){raf=0;update();});
    }

    update();
    window.addEventListener('scroll',req,{passive:true});
    window.addEventListener('resize',req);

    _rzTeardown=function(){
      window.removeEventListener('scroll',req);
      window.removeEventListener('resize',req);
      if(raf){cancelAnimationFrame(raf);raf=0;}
    };
  }
  window.initHomeFx=initHomeFx;
})();
