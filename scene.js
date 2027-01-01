try {
  const T = THREE,
    canvas = document.querySelector("canvas"),
    r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }),
    s = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = 10.4;
  r.setSize(960, 960, false);
  const geo = new T.TorusKnotGeometry(1.54, 0.57, 320, 56, 2, 3);
  const material = new T.ShaderMaterial({
    vertexShader: `
varying vec3 N; varying vec3 P;
void main(){N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `
varying vec3 N;varying vec3 P;
void main(){
vec3 n=normalize(N),v=normalize(-P),q=reflect(-v,n);
float f=pow(1.-max(dot(n,v),0.),2.);
float h=q.y+.32*sin(3.*q.x+q.z);
vec3 base=mix(vec3(.18,.09,.55),vec3(.18,.85,.95),smoothstep(-1.,1.,q.x+.22*q.z));
vec3 col=mix(base*.24,base,smoothstep(-.55,.8,h));
col+=vec3(.75,.6,1.)*exp(-8.*abs(h-.47));
col+=vec3(.7,.95,1.)*exp(-19.*abs(h+.63));
col+=vec3(.55,.42,1.)*pow(max(0.,q.z),9.);
col+=vec3(.54,.8,1.)*f;
gl_FragColor=vec4(col*clamp((P.z+14.)*.22,.4,1.),1.);
}`,
  });
  let mesh = new T.Mesh(geo, material);
  s.add(mesh);
  let x = 0,
    y = 0,
    angle = 0,
    last = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function frame(t) {
    if (t - last > 33 && canvas.getBoundingClientRect().bottom > 0) {
      if (!paused) angle += 0.004;
      mesh.rotation.set(0.48 + y, 0.36 + x, angle - 0.45);
      r.render(s, camera);
      last = t;
    }
    requestAnimationFrame(frame);
  }
  let paused = reduced.matches;
  const btn = document.querySelector("#motion");
  function label() {
    btn.textContent = paused ? "Play rotation" : "Pause rotation";
  }
  btn.onclick = () => {
    paused = !paused;
    label();
  };
  label();
  canvas.onpointermove = (e) => {
    if (!paused) {
      x = e.offsetX / canvas.clientWidth - 0.5;
      y = e.offsetY / canvas.clientHeight - 0.5;
    }
  };
  canvas.onpointerleave = () => (x = y = 0);
  frame(0);
} catch (e) {
  document.querySelector("#motion").hidden = true;
  document.querySelector("canvas").className = "still";
}
