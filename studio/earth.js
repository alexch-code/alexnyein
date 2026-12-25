// A full-screen triangle covers just the globe layer. The fragment shader
// intersects the camera ray with a unit sphere before sampling longitude.
const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2(gl_VertexID==1 ? 2. : 0., gl_VertexID==2 ? 2. : 0.);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D lights;
uniform sampler2D clouds;
uniform float rotation;
uniform float drift;
out vec4 color;
const float PI=3.14159265;
void main() {
  // Match the silhouette of the still sky, including its slight tilt.
  float x=uv.x-.5;
  float depth=uv.y-(.354+.72*x*x+.10*x*x*x*x+.012*x);
  if(depth<0.) discard;
  float px=x*.82;
  vec2 screen=vec2(px,sqrt(1.-px*px)-depth*.39);
  const float distanceToCenter=1.65;
  float lens=sqrt(distanceToCenter*distanceToCenter-1.);
  float r2=dot(screen,screen);
  float t=lens*(distanceToCenter-sqrt(max(0.,1.-r2)))/(lens*lens+r2);
  vec3 n=vec3(screen*t,distanceToCenter-t*lens);

  // Tilt the globe north to open over New York, then rotate about its axis.
  float a=radians(5.);
  float latitude=asin(n.y*cos(a)+n.z*sin(a));
  float longitude=atan(n.x,n.z*cos(a)-n.y*sin(a))+rotation;
  vec2 map=vec2(.5+longitude/(2.*PI),.5-latitude/PI);
  vec3 land=texture(lights,map,-.65).rgb;
  float cloud=texture(clouds,map+vec2(drift,0.)).r;
  float city=max(land.r-.042,0.);
  vec3 night=vec3(.005,.029,.026)+vec3(.52,.84,.57)*max(land.g-.02,0.);
  vec3 glow=vec3(1.,.62,.28)*pow(city,.74)*1.7;
  vec3 light=mix(vec3(1.,.32,.18),vec3(.21,1.,.58),smoothstep(.10,.4,x));
  vec3 surface=night+glow;
  surface=mix(surface,vec3(.53,.57,.53)+.16*light,cloud*.43);
  surface+=light*.31*exp(-depth*37.);
  color=vec4(surface,smoothstep(.001,.021,depth));
}`;

function globe(gl, night, clouds) {
  const canvas = gl.canvas;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const textures = [night, clouds].map((image, i) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(gl.getUniformLocation(program, i ? "clouds" : "lights"), i);
    return texture;
  });
  const rotation = gl.getUniformLocation(program, "rotation");
  const drift = gl.getUniformLocation(program, "drift");
  return {
    render(time, scroll) {
      gl.uniform1f(
        rotation,
        ((-71.5 - time * 1.3 - scroll * 17) * Math.PI) / 180,
      );
      gl.uniform1f(drift, time * 0.00018);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteProgram(program);
    },
  };
}

function load(src) {
  const image = new Image();
  image.src = src;
  return image.decode().then(() => image);
}

export async function earth(canvas, motion) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096) return;
  const small = innerWidth < 820 || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192;
  const images = await Promise.all([
    load(small ? "studio/earth-night-small.webp" : "studio/earth-night.webp"),
    load("studio/earth-clouds.webp"),
  ]);
  const model = globe(gl, ...images);
  if (!model) return;
  const hero = canvas.closest("section");
  let frame = 0,
    time = 0,
    last = 0,
    visible = true;
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden) return;
    const progress = Math.min(
      1,
      Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight),
    );
    if (motion.active && last) time += Math.min(now - last, 100) / 1000;
    last = now;
    model.render(time, motion.active ? progress : 0);
    canvas.classList.add("ready");
    if (motion.active) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    frame = requestAnimationFrame(draw);
  }
  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 2048 / canvas.clientWidth, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    refresh();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(hero);
  motion.addEventListener("change", refresh);
  document.addEventListener("visibilitychange", refresh);
  canvas.addEventListener("webglcontextlost", () => {
    visible = false;
    canvas.classList.remove("ready");
  });
}
