import { BloomEffect, ChromaticAberrationEffect, EffectComposer, EffectPass, RenderPass } from 'postprocessing';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import './GridScan.css';

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform float uLineThickness;
uniform vec3 uLinesColor;
uniform vec3 uScanColor;
uniform float uGridScale;
uniform float uScanOpacity;
uniform float uNoiseIntensity;
uniform float uLineJitter;
uniform float uDirection;
uniform float uScanDuration;
uniform float uScanDelay;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float gridLines(vec2 uv, float thickness) {
  vec2 fw = fwidth(uv);
  vec2 a = abs(fract(uv - 0.5) - 0.5) / max(fw, vec2(0.0001));
  float line = min(a.x, a.y);
  return 1.0 - smoothstep(thickness, thickness + 1.2, line);
}

void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  uv.x *= uResolution.x / max(uResolution.y, 1.0);

  float perspective = 1.15 / (uv.y + 1.72);
  float jitter = (hash(floor(vUv * 80.0) + floor(uTime * 18.0)) - 0.5) * uLineJitter;
  vec2 warped = vec2(uv.x + uPointer.x * 0.26, uv.y - uPointer.y * 0.18);
  vec2 gridUv = warped * perspective / max(uGridScale, 0.0001);
  gridUv.x += jitter;

  float lines = gridLines(gridUv, max(0.55, uLineThickness));
  float majorLines = gridLines(gridUv * 0.25, max(0.4, uLineThickness * 0.55));
  float cycle = max(0.2, uScanDuration + uScanDelay);
  float phase = mod(uTime, cycle);
  float active = step(uScanDelay, phase);
  float travel = clamp((phase - uScanDelay) / max(uScanDuration, 0.05), 0.0, 1.0);

  if (uDirection > 0.5 && uDirection < 1.5) {
    travel = 1.0 - travel;
  } else if (uDirection > 1.5) {
    travel = 1.0 - abs(travel * 2.0 - 1.0);
  }

  float scanY = mix(-1.45, 1.45, travel);
  float band = exp(-pow((uv.y - scanY) * 11.0, 2.0)) * active;
  float aura = exp(-pow((uv.y - scanY) * 4.2, 2.0)) * active;
  float depthFade = smoothstep(1.55, -0.28, uv.y);

  vec3 color = vec3(0.0);
  color += uLinesColor * lines * depthFade * 1.18;
  color += uLinesColor * majorLines * depthFade * 0.42;
  color += uScanColor * band * (uScanOpacity * 1.2);
  color += uScanColor * aura * max(lines, majorLines) * (uScanOpacity * 0.62);
  color += (hash(vUv * uResolution.xy + uTime) - 0.5) * uNoiseIntensity;

  float alpha = clamp(max(lines, majorLines * 0.7) * 0.72 * depthFade + band * uScanOpacity + aura * 0.2, 0.0, 1.0);
  gl_FragColor = vec4(color, alpha);
}
`;

function toLinearColor(hex) {
  return new THREE.Color(hex).convertSRGBToLinear();
}

function getStatusLabel(enableWebcam, modelsReady, faceActive) {
  if (!enableWebcam) {
    return 'Webcam disabled';
  }
  if (!modelsReady) {
    return 'Loading models';
  }
  return faceActive ? 'Face: tracking' : 'Face: searching';
}

export default function GridScan({
  enableWebcam = false,
  showPreview = false,
  modelsPath = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@0.22.2/weights',
  sensitivity = 0.55,
  lineThickness = 1,
  linesColor = '#392e4e',
  gridScale = 0.1,
  scanColor = '#FF9FFC',
  scanOpacity = 0.4,
  lineJitter = 0.1,
  scanDirection = 'pingpong',
  enablePost = true,
  bloomIntensity = 0.6,
  bloomThreshold = 0,
  bloomSmoothing = 0,
  chromaticAberration = 0.002,
  noiseIntensity = 0.01,
  scanDuration = 2,
  scanDelay = 2,
  className = '',
  style
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const faceApiRef = useRef(null);
  const targetRef = useRef(new THREE.Vector2());
  const currentRef = useRef(new THREE.Vector2());
  const [modelsReady, setModelsReady] = useState(false);
  const [faceActive, setFaceActive] = useState(false);

  const response = useMemo(() => THREE.MathUtils.lerp(0.035, 0.11, THREE.MathUtils.clamp(sensitivity, 0, 1)), [sensitivity]);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) {
      return undefined;
    }

    const onMove = event => {
      if (faceActive) {
        return;
      }
      const rect = element.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      targetRef.current.set(x, y);
    };

    const onLeave = () => {
      if (!faceActive) {
        targetRef.current.set(0, 0);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [faceActive]);

  useEffect(() => {
    if (!enableWebcam) {
      setModelsReady(false);
      faceApiRef.current = null;
      return undefined;
    }

    let canceled = false;
    const load = async () => {
      try {
        const faceapi = await import('face-api.js');
        faceApiRef.current = faceapi;
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(modelsPath),
          faceapi.nets.faceLandmark68TinyNet.loadFromUri(modelsPath)
        ]);
        if (!canceled) {
          setModelsReady(true);
        }
      } catch {
        if (!canceled) {
          setModelsReady(false);
        }
      }
    };

    load();
    return () => {
      canceled = true;
    };
  }, [enableWebcam, modelsPath]);

  useEffect(() => {
    const video = videoRef.current;
    const faceapi = faceApiRef.current;
    if (!enableWebcam || !modelsReady || !video || !faceapi) {
      return undefined;
    }

    let disposed = false;
    let timer = 0;
    let stream;
    const detector = new faceapi.TinyFaceDetectorOptions({ inputSize: 256, scoreThreshold: 0.45 });

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        video.srcObject = stream;
        await video.play();
      } catch {
        return;
      }

      const detect = async () => {
        if (disposed) {
          return;
        }
        try {
          const result = await faceapi.detectSingleFace(video, detector).withFaceLandmarks(true);
          if (result?.detection) {
            const box = result.detection.box;
            const x = (box.x + box.width * 0.5) / (video.videoWidth || 1) * 2 - 1;
            const y = (box.y + box.height * 0.5) / (video.videoHeight || 1) * 2 - 1;
            targetRef.current.set(x, -y);
            setFaceActive(true);
          } else {
            setFaceActive(false);
          }
        } catch {
          setFaceActive(false);
        }
        timer = window.setTimeout(detect, 120);
      };

      detect();
    };

    start();
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      setFaceActive(false);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      video.pause();
      video.srcObject = null;
    };
  }, [enableWebcam, modelsReady]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return undefined;
    }

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = 'gridscan__canvas';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uResolution: { value: new THREE.Vector2(container.clientWidth, container.clientHeight) },
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uLineThickness: { value: lineThickness },
      uLinesColor: { value: toLinearColor(linesColor) },
      uScanColor: { value: toLinearColor(scanColor) },
      uGridScale: { value: gridScale },
      uScanOpacity: { value: scanOpacity },
      uNoiseIntensity: { value: noiseIntensity },
      uLineJitter: { value: lineJitter },
      uDirection: { value: scanDirection === 'backward' ? 1 : scanDirection === 'pingpong' ? 2 : 0 },
      uScanDuration: { value: scanDuration },
      uScanDelay: { value: scanDelay }
    };

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false
    });

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(quad);

    let composer = null;
    if (enablePost) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      const bloom = new BloomEffect({
        intensity: 1,
        luminanceThreshold: bloomThreshold,
        luminanceSmoothing: bloomSmoothing
      });
      bloom.blendMode.opacity.value = bloomIntensity;
      const chroma = new ChromaticAberrationEffect({
        offset: new THREE.Vector2(chromaticAberration, chromaticAberration)
      });
      composer.addPass(new EffectPass(camera, bloom, chroma));
    }

    const resize = () => {
      renderer.setSize(container.clientWidth, container.clientHeight);
      uniforms.uResolution.value.set(container.clientWidth, container.clientHeight);
      composer?.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('resize', resize);

    let frame = 0;
    const render = time => {
      currentRef.current.lerp(targetRef.current, response);
      uniforms.uTime.value = time * 0.001;
      uniforms.uPointer.value.copy(currentRef.current);
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
      frame = window.requestAnimationFrame(render);
    };
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      composer?.dispose();
      quad.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    bloomIntensity,
    bloomSmoothing,
    bloomThreshold,
    chromaticAberration,
    enablePost,
    gridScale,
    lineJitter,
    lineThickness,
    linesColor,
    noiseIntensity,
    response,
    scanColor,
    scanDelay,
    scanDirection,
    scanDuration,
    scanOpacity
  ]);

  return (
    <div ref={containerRef} className={`gridscan ${className}`.trim()} style={style}>
      <video ref={videoRef} muted playsInline autoPlay className={`gridscan__video${showPreview ? '' : ' is-hidden'}`} />
      {showPreview ? <div className="gridscan__badge">{getStatusLabel(enableWebcam, modelsReady, faceActive)}</div> : null}
    </div>
  );
}
