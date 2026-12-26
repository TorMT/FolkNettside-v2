// Makes the materials of the 3D models look like cloth, rubber and metal under water: a fine surface
// structure and the moving net of light from the waves above. Works on any MeshStandardMaterial.
const time={value:0};
/** Moves the light. Call once per frame, in seconds. */
export const moveWaterLight=seconds=>{time.value=seconds};

const NOISE=`
uniform float dyTime,dyUnit,dyCloth,dyLight;
varying vec3 vDyLocal,vDyWorld;
float dyHash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float dyNoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(dyHash(i),dyHash(i+vec3(1,0,0)),f.x),mix(dyHash(i+vec3(0,1,0)),dyHash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(dyHash(i+vec3(0,0,1)),dyHash(i+vec3(1,0,1)),f.x),mix(dyHash(i+vec3(0,1,1)),dyHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
// Each layer fades before it gets finer than the pixels, so it never flickers.
float dyLayer(vec3 p,float size){float w=length(fwidth(p))/size;return (dyNoise(p/size)-.5)*size*smoothstep(.9,.25,w);}
float dyCaustic(vec2 p){
  vec2 q=mod(p*6.2831853,6.2831853)-250.;vec2 i=q;float c=1.,t=dyTime*.55+23.;
  for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+1));i=q+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));
    c+=1./length(vec2(q.x/(sin(i.x+s)/.005),q.y/(cos(i.y+s)/.005)));}
  return pow(abs(1.17-pow(c/4.,1.4)),8.);
}`;

/** unit: scene units per metre. light: how strong the net of light is, 0 turns it off. */
export function underWater(material,{unit=1,light=.55,cloth:woven=true}={}){
  if(material.userData.dyWater)return material;
  material.userData.dyWater=true;
  const cloth=woven&&material.metalness<.2&&material.roughness>.68&&!material.transparent;
  const uniforms={dyTime:time,dyUnit:{value:unit},dyCloth:{value:cloth?1:0},dyLight:{value:material.transparent?0:light}};
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader=shader.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vDyLocal,vDyWorld;")
      .replace("#include <begin_vertex>","#include <begin_vertex>\nvDyLocal=position;")
      .replace("#include <project_vertex>","#include <project_vertex>\nvDyWorld=(modelMatrix*vec4(transformed,1.)).xyz;");
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>","#include <common>\n"+NOISE)
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        float dyTone=1.;
        if(dyCloth>.5){
          vec3 p=vDyLocal/dyUnit;
          float h=(dyLayer(p,.0035)*.5+dyLayer(p*vec3(1.,1.6,1.),.014)*.32+dyLayer(p,.05)*.2)*dyUnit;
          vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);
          float det=dot(sx,r1)*faceDirection;
          vec3 bend=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
          normal=normalize(abs(det)*normal-bend*.75);
          dyTone=.9+dyNoise(p/.03)*.2;
        }`)
      .replace("#include <opaque_fragment>",`
        outgoingLight*=dyTone;
        if(dyLight>0.){
          float up=smoothstep(-.1,.8,inverseTransformDirection(normal,viewMatrix).y);
          outgoingLight+=(diffuseColor.rgb*.8+.05)*vec3(.72,.95,1.)*dyCaustic(vDyWorld.xz/dyUnit*1.7+vDyWorld.y/dyUnit*.35)*up*dyLight;
        }
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey=()=>"dy-water";
  return material;
}
