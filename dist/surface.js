// Keep the same unencoded texture samples and lighting across both projections and all LODs.
export const surface = `
uniform sampler2D earthMap;
uniform sampler2D heightMap;
vec3 surfaceAt(vec2 st, float light){
  vec3 base = texture2D(earthMap,st).rgb;
  vec2 stepUV = vec2(.00052,.00103);
  float dx = texture2D(heightMap,st+vec2(stepUV.x,0.)).r-texture2D(heightMap,st-vec2(stepUV.x,0.)).r;
  float dy = texture2D(heightMap,st+vec2(0.,stepUV.y)).r-texture2D(heightMap,st-vec2(0.,stepUV.y)).r;
  float land = smoothstep(-.045,.035,base.g-base.b+.035);
  float lum = dot(base,vec3(.29,.58,.13));
  vec3 ground = mix(base,lum*vec3(1.14,1.055,.88),.36)*1.16;
  vec3 water = vec3(.022,.097,.163)+base*vec3(.35,.66,.72);
  vec3 terrain = mix(water,ground,land)*clamp(1.+(dx-dy)*1.55,.64,1.42);
  return terrain*(.39+.71*light)+vec3(.005,.024,.046);
}
vec3 atmosphere(vec3 color, float rim, float light){
  color=mix(color,vec3(.14,.36,.56),.24*pow(rim,2.2));
  color+=vec3(.28,.55,.82)*pow(rim,5.)*(.55+.44*light);
  return color+vec3(.5,.73,.9)*pow(rim,16.)*.54;
}
`;

export const detail = surface + `
vec3 tileColor(vec2 coords, float light){
  vec2 st = coords / vec2(24.,12.) + .5;
  vec3 reference = surfaceAt(st,light);
  vec3 image = texture2D(map,vUv).rgb;
  vec3 broad = texture2D(map,vUv,3.).rgb;
  float contrast = dot(image-broad,vec3(.29,.58,.13));
  vec3 graded = image * vec3(1.05,1.,.94)*(.39+.71*light);
  // The alternate shaded relief has a much lighter background.
  float weight = mix(.24,.12,isRelief);
  return clamp(mix(reference,graded,weight)+clamp(contrast*1.05,-.18,.18),0.,1.);
}
`;
