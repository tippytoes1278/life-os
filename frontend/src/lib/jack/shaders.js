// How each pixel of Jack is coloured: muscle lines, veins, a soft belly and the glow of a pump
import { AR, CX, PAD } from './shape'

export const VS = `attribute vec3 p,n;attribute vec2 t;attribute vec4 e;uniform float turn,solid;varying vec2 uv;varying vec4 ex;varying vec3 no;varying float nz;
void main(){uv=t;ex=e;no=n;float X=(p.x-${CX})*${AR.toFixed(4)},c=cos(turn),s=sin(turn),x=mix(p.x,(X*c+p.z*s)/${AR.toFixed(4)}+${CX},solid),z=-X*s+p.z*c;nz=-n.x*s+n.z*c;
gl_Position=vec4((x+${PAD})/${(1 + 2 * PAD).toFixed(2)}*2.-1.,1.-p.y*2.,-z*2.*solid,1);}`
export const FS = `precision highp float;varying vec2 uv;varying vec4 ex;varying vec3 no;varying float nz;uniform sampler2D im,bl,mk,bk,hs;uniform float def,abs_,soft,vein,solid,away;uniform vec3 hot[14];
void main(){vec2 q=uv,st=solid<.5?no.xy:uv;float sd=smoothstep(.5,.85,abs(no.x))*away,back=step(.5,ex.x);
vec4 c=mix(texture2D(im,q),texture2D(bk,q),back);if(solid<.5&&c.a<.01){gl_FragColor=vec4(0.);return;}

vec3 r=c.rgb/max(c.a,.02);vec2 w=vec2(ex.y,uv.y);vec4 s4=texture2D(im,w);vec3 sc=s4.rgb/max(s4.a,.05);float sa=ex.w>.5&&uv.y<.2?1.:s4.a;if(solid>.5&&c.a<.45&&(sd<.35||sa<.45))discard;
if(s4.a<.6&&uv.y>.5&&uv.y<.62){vec4 k=texture2D(im,vec2(ex.y,.49));sc=k.rgb/max(k.a,.05);sa=1.;}
if(ex.w>.5)sc=mix(texture2D(hs,vec2(ex.z*.5+.5,uv.y*1300./240.)).rgb,sc,smoothstep(.17,.18,uv.y));
if(c.a<.6)sd=max(sd,1.-smoothstep(.3,.6,c.a));r=mix(r,sc,solid>.5?sd:0.);q=mix(q,w,sd);
vec4 b=texture2D(bl,q);vec3 br=b.rgb/max(b.a,.05);vec4 m=texture2D(mk,solid<.5?st:q);float front=1.-back;
float skin=smoothstep(.1,.24,r.r-r.b)*step(.2,st.y)*(1.-step(.9,st.y));
float body=step(.215,st.y)*(1.-step(.468,st.y))*(1.-skin)*front*(1.-sd);
r+=(r-br)*def*skin*1.17*(1.-sd);r*=1.-m.r*vein*skin*.2;r+=m.g*vein*skin*.05;r*=1.-m.b*abs_*body*.3;
float belly=exp(-pow((st.x-.508)/.15,2.)-pow((st.y-.432)/.032,2.)),under=exp(-pow((st.x-.508)/.17,2.)-pow((st.y-.474)/.009,2.));r*=1.+soft*body*(belly*.38-under*.45);
float h=0.;for(int i=0;i<14;i++){float on=hot[i].z;if(i<2)on*=front;if(i==2||i==3)on*=mix(.25,1.,back);if(i>11)on*=front;vec2 d=((solid<.5?st:q)-hot[i].xy)*vec2(1.,2.725);h+=on*exp(-dot(d,d)/.0125);}h=min(h,1.);
r=mix(r,r*vec3(1.12,.93,.88)+vec3(.03,0.,0.),h*skin*.7);float lum=dot(r,vec3(.35,.5,.15));r+=vec3(1.,.9,.8)*smoothstep(.5,.85,lum)*skin*h*.5;r+=vec3(1.,.29,.11)*h*(1.-skin)*.2;
r*=mix(1.,.72+.33*clamp(nz,0.,1.),away*solid);
float a=solid>.5?1.:c.a;gl_FragColor=vec4(clamp(r,0.,1.)*a,a);}`
// Veins (red, green edge) and the lines muscle makes through cloth (blue), as one picture
export function marks() {
  const k = document.createElement('canvas')
  k.width = 477
  k.height = 1300
  const c = k.getContext('2d')
  c.fillStyle = '#000'
  c.fillRect(0, 0, 477, 1300)
  c.globalCompositeOperation = 'lighter'
  c.lineCap = 'round'
  const P = (pts, w, col, bl) => {
    for (const f of [0, 1]) {
      for (let j = 0; j < 4; j++) {
        c.beginPath()
        c.lineWidth = w * (1 + j * bl)
        c.strokeStyle = col
        c.globalAlpha = 0.34 / (1 + j * 0.5)
        pts.forEach(([x, y], i) => {
          x = f ? 2 * CX - x : x
          const X = x * 477,
            Y = y * 1300
          if (!i) c.moveTo(X, Y)
          else {
            const q = pts[i - 1],
              qx = (f ? 2 * CX - q[0] : q[0]) * 477
            c.quadraticCurveTo(qx, (q[1] * 1300 + Y) / 2, X, Y)
          }
        })
        c.stroke()
      }
    }
  }
  const V = '#f00',
    G = '#0f0'
  for (const [dx, col] of [
    [0, V],
    [0.006, G],
  ]) {
    P(
      [
        [0.15 + dx, 0.285],
        [0.135 + dx, 0.32],
        [0.15 + dx, 0.35],
        [0.125 + dx, 0.385],
        [0.1 + dx, 0.42],
        [0.075 + dx, 0.46],
        [0.07 + dx, 0.5],
      ],
      2.2,
      col,
      0.5,
    )
    P(
      [
        [0.125 + dx, 0.385],
        [0.07 + dx, 0.41],
        [0.055 + dx, 0.45],
      ],
      1.7,
      col,
      0.5,
    )
    P(
      [
        [0.1 + dx, 0.42],
        [0.115 + dx, 0.45],
        [0.09 + dx, 0.48],
      ],
      1.5,
      col,
      0.5,
    )
    P(
      [
        [0.27 + dx, 0.73],
        [0.3 + dx, 0.76],
        [0.285 + dx, 0.8],
      ],
      1.6,
      col,
      0.5,
    )
  }
  const B = '#00f'
  P(
    [
      [0.508, 0.345],
      [0.508, 0.455],
    ],
    2.4,
    B,
    2.2,
  )
  P(
    [
      [0.275, 0.3],
      [0.37, 0.318],
      [0.49, 0.306],
    ],
    4,
    B,
    2.2,
  )
  P(
    [
      [0.508, 0.265],
      [0.508, 0.303],
    ],
    1.2,
    B,
    3,
  )
  for (const y of [0.35, 0.382, 0.413])
    P(
      [
        [0.41, y - 0.004],
        [0.45, y + 0.002],
        [0.508, y],
      ],
      2.6,
      B,
      2,
    )
  P(
    [
      [0.405, 0.335],
      [0.4, 0.38],
      [0.415, 0.43],
      [0.46, 0.462],
    ],
    2,
    B,
    3,
  )
  return k
}
