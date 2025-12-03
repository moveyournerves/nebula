import React, { useMemo, useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleConfig } from '../types';

// Custom Shader Material
const ParticleShaderMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uColor1: { value: new THREE.Color() },
    uColor2: { value: new THREE.Color() },
    uSpeed: { value: 0 },
    uNoiseStrength: { value: 0 },
    uPixelRatio: { value: 1 },
    uMouse: { value: new THREE.Vector3(0, 0, 0) },
    uDispersion: { value: 0 }
  },
  vertexShader: `
    uniform float uTime;
    uniform float uSpeed;
    uniform float uNoiseStrength;
    uniform float uPixelRatio;
    uniform float uDispersion;
    uniform vec3 uMouse;
    
    attribute float aRandom;
    attribute float aSize;
    
    varying vec3 vPosition;
    varying float vRandom;
    
    // Simplex noise function
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
    
    float snoise(vec3 v) {
      const vec2  C = vec2(1.0/6.0, 1.0/3.0) ;
      const vec4  D = vec4(0.0, 0.5, 1.0, 2.0);
      
      vec3 i  = floor(v + dot(v, C.yyy) );
      vec3 x0 = v - i + dot(i, C.xxx) ;
      
      vec3 g = step(x0.yzx, x0.xyz);
      vec3 l = 1.0 - g;
      vec3 i1 = min( g.xyz, l.zxy );
      vec3 i2 = max( g.xyz, l.zxy );
      
      vec3 x1 = x0 - i1 + C.xxx;
      vec3 x2 = x0 - i2 + C.yyy; // 2.0*C.x = 1/3 = C.y
      vec3 x3 = x0 - D.yyy;      // -1.0+3.0*C.x = -0.5 = -D.y
      
      i = mod289(i);
      vec4 p = permute( permute( permute(
                 i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
               + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
               + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
               
      float n_ = 0.142857142857; // 1.0/7.0
      vec3  ns = n_ * D.wyz - D.xzx;
      
      vec4 j = p - 49.0 * floor(p * ns.z * ns.z);  //  mod(p,7*7)
      
      vec4 x_ = floor(j * ns.z);
      vec4 y_ = floor(j - 7.0 * x_ );    // mod(j,N)
      
      vec4 x = x_ *ns.x + ns.yyyy;
      vec4 y = y_ *ns.x + ns.yyyy;
      vec4 h = 1.0 - abs(x) - abs(y);
      
      vec4 b0 = vec4( x.xy, y.xy );
      vec4 b1 = vec4( x.zw, y.zw );
      
      vec4 s0 = floor(b0)*2.0 + 1.0;
      vec4 s1 = floor(b1)*2.0 + 1.0;
      vec4 sh = -step(h, vec4(0.0));
      
      vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
      vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
      
      vec3 p0 = vec3(a0.xy,h.x);
      vec3 p1 = vec3(a0.zw,h.y);
      vec3 p2 = vec3(a1.xy,h.z);
      vec3 p3 = vec3(a1.zw,h.w);
      
      vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
      p0 *= norm.x;
      p1 *= norm.y;
      p2 *= norm.z;
      p3 *= norm.w;
      
      vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
      m = m * m;
      return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1),
                                    dot(p2,x2), dot(p3,x3) ) );
    }

    void main() {
      vRandom = aRandom;
      
      vec3 pos = position;
      
      // Time-based movement
      float t = uTime * uSpeed;
      
      // Noise field
      float noiseVal = snoise(vec3(pos.x * 0.1, pos.y * 0.1, t * 0.2));
      
      // Swirling effect + Noise
      float angle = t * 0.1 + length(pos) * 0.2;
      float c = cos(angle);
      float s = sin(angle);
      
      vec3 rotatedPos;
      rotatedPos.x = pos.x * c - pos.z * s;
      rotatedPos.z = pos.x * s + pos.z * c;
      rotatedPos.y = pos.y;
      
      vec3 finalPos = rotatedPos + normalize(pos) * noiseVal * uNoiseStrength;
      
      // Mouse interaction (Repel)
      float distToMouse = distance(finalPos, uMouse);
      if (distToMouse < 3.0) {
         vec3 dir = normalize(finalPos - uMouse);
         finalPos += dir * (3.0 - distToMouse) * 0.5;
      }

      vPosition = finalPos;

      vec4 mvPosition = modelViewMatrix * vec4(finalPos, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      
      // Size attenuation
      gl_PointSize = (aSize * uPixelRatio) * (20.0 / -mvPosition.z);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    
    varying vec3 vPosition;
    varying float vRandom;
    
    void main() {
      // Circular particle
      float r = distance(gl_PointCoord, vec2(0.5));
      if (r > 0.5) discard;
      
      // Soft edge
      float glow = 1.0 - (r * 2.0);
      glow = pow(glow, 1.5);
      
      // Color mixing based on position and random factor
      vec3 color = mix(uColor1, uColor2, vRandom + sin(vPosition.y * 0.2) * 0.5);
      
      gl_FragColor = vec4(color, glow);
    }
  `
};

interface ParticlesProps {
  config: ParticleConfig;
}

export const Particles: React.FC<ParticlesProps> = ({ config }) => {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { size, viewport, mouse } = useThree();

  // Generate particles
  const particles = useMemo(() => {
    const count = config.particleCount;
    const positions = new Float32Array(count * 3);
    const randoms = new Float32Array(count);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Spherical distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = Math.cbrt(Math.random()) * config.dispersion; // Cube root for even volume distribution

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      randoms[i] = Math.random();
      sizes[i] = config.pointSize * (0.5 + Math.random() * 1.0);
    }

    return { positions, randoms, sizes };
  }, [config.particleCount, config.dispersion, config.pointSize]);

  useFrame((state) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
      
      // Mouse interaction calculation
      // Convert normalized mouse coords (-1 to 1) to world coords roughly at z=0
      const x = (state.mouse.x * viewport.width) / 2;
      const y = (state.mouse.y * viewport.height) / 2;
      
      // Smoothly interpolate mouse uniform
      const targetMouse = new THREE.Vector3(x, y, 0);
      materialRef.current.uniforms.uMouse.value.lerp(targetMouse, 0.1);
    }
  });

  // Update uniforms when config changes
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uColor1.value = new THREE.Color(config.color1);
      materialRef.current.uniforms.uColor2.value = new THREE.Color(config.color2);
      materialRef.current.uniforms.uSpeed.value = config.speed;
      materialRef.current.uniforms.uNoiseStrength.value = config.noiseStrength;
      materialRef.current.uniforms.uDispersion.value = config.dispersion;
      materialRef.current.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    }
  }, [config]);

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.positions.length / 3}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={particles.randoms.length}
          array={particles.randoms}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSize"
          count={particles.sizes.length}
          array={particles.sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        args={[ParticleShaderMaterial]}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
