'use strict';
// Logical coordinates are independent of retina resolution.
const W=1200,H=600,FLOOR=527,ink='#282037',white='#fffbee',yellow='#ffdc46',orange='#ff7654',violet='#ad89ff',red='#ff5145',teal='#5bd7c2';
const view=canvas.getContext("2d"),textureNames=["day","night","mascot","toys"];
let c=view;
function base(){c.setTransform(1.5,0,0,1.5,0,0);c.lineJoin=c.lineCap='round'}
function saveAt(x,y,angle=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(angle);c.scale(sx,sy)}
function back(){c.restore()}
function paint(p,color,width=4,stroke=ink){
 if(color){c.fillStyle=color;c.fill(p)}
 if(width){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
}
function box(x,y,w,h,r,col,b=4,edge=ink){const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,col,b,edge)}
function circle(x,y,a,b,col,d=4,edge=ink){const p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);paint(p,col,d,edge)}
function path(d,col,w=4,stroke=ink){paint(new Path2D(d),col,w,stroke)}
function stroke(d,col=ink,w=4){path(d,null,w,col)}
function text(s,x,y,sz,color=ink){c.fillStyle=color;c.textAlign='center';c.font='900 '+sz+'px Inter, sans-serif';c.fillText(s,x,y)}
function star(x,y,s,color=white){
 saveAt(x,y,0,s);
 path('M0-14 Q2-1 12 0 Q2 2 0 14 Q-2 2-12 0 Q-2-1 0-14Z',color,1.8);back()
}
