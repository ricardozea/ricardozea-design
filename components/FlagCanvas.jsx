"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, extend, useThree } from "@react-three/fiber";
import { shaderMaterial } from "@react-three/drei";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { HueSaturationShader } from "three/examples/jsm/shaders/HueSaturationShader.js";

const glslFloat = (value) => (Number.isInteger(value) ? `${value}.0` : `${value}`);

const GLOBAL_SETTINGS = {
  defaultProps: {
    intensity: 1,
    dotMode: false,
    interactionEnabled: true,
    variant: "hero",
  },
  colors: {
    redCssVariable: "--flag-old-glory-red",
    blueCssVariable: "--flag-old-glory-blue",
    whiteCssVariable: "--flag-old-glory-white",
    fallbackRed: "#b31942",
    fallbackBlue: "#0a3161",
    fallbackWhite: "#ffffff",
    shadow: "#000000",
  },
  interaction: {
    pointerMargin: 120,
    pointerLerp: 0.08,
  },
  wave: {
    xSpeed: 0.8,
    xFrequency: 2.2,
    xAmplitude: 0.12,
    ySpeed: 0.6,
    yFrequency: 1.4,
    yAmplitude: 0.1,
    pointerOffset: 0.12,
    pointerStrength: 0.12,
    zScale: 0.4,
    highlightMin: 0.75,
    highlightRange: 0.25,
    highlightStart: -0.3,
    highlightEnd: 0.5,
  },
  flag: {
    stripeCount: 13,
    cantonWidth: 0.4,
    cantonHeight: 7 / 13,
    twoPi: Math.PI * 2,
    circleInner: 0.3,
    circleOuter: 0.42,
    dotBoost: 0.05,
    alphaBase: 0.85,
    alphaRange: 0.15,
    pointBaseSize: 3.5,
    pointIntensitySize: 1.8,
    starInnerRatio: 0.38196601125,
    starEdgeSoftness: 0.01,
  },
  grid: {
    cols: 380,
    rows: 200,
    minX: -1.9,
    maxX: 1.9,
    minY: -1,
    maxY: 1,
  },
  stars: {
    cantonLeft: -1.65,
    cantonTop: 0.86,
    cantonWidth: 1.3,
	    cantonHeightScale: 0.85,
    rowCount: 9,
    xDivisions: 12,
    yDivisions: 10,
    outerRadius: 0.05,
    shadowOpacity: 0.25,
	    position: [0, 0],
	    shadowOffset: [-0.0, -0.0],
	    shadowZ: 0.5,
	    starZ: 0.7,
  },
  material: {
    wrinkleScale: 120.0,
    wrinkleStrength: 0.04,
    fresnelPower: 2.5,
    fresnelStrength: 0.3,
    anisotropyStrength: 0.3,
    dofFocus: 3.6,
    dofAperture: 0.2,
    fakeAoStrength: 1.2,
  },
  scene: {
    ambientLightIntensity: 0.5,
    keyLightIntensity: 0.85,
    keyLightPosition: [-2.8, 2.4, 3.8],
    fillLightIntensity: 0.6,
    fillLightPosition: [3.2, 0.8, 2.2],
    rimLightIntensity: 0.42,
    rimLightPosition: [0.4, 1.1, -2.6],
    movingSpotIntensity: 0.1,
    movingSpotColor: "#ffffff",
    movingSpotDistance: 9,
    movingSpotAngle: 0.32,
    movingSpotPenumbra: 0.95,
    movingSpotSpeed: .5,
    movingSpotShaderIntensity: 0.0,
    movingSpotShaderRadius: 0.15,
    movingSpotShaderSoftness: 0.1,
    movingSpotUvXRange: 0.34,
    movingSpotUvYRange: 0.2,
    movingSpotUvCenterY: 0.56,
    movingSpotPositionX: 2.4,
    movingSpotPositionY: 1.5,
    movingSpotPositionZ: 2.3,
    movingSpotTargetX: 1.55,
    movingSpotTargetY: 0.7,
    keyLightColor: "#fff1de",
    fillLightColor: "#d8e9ff",
    rimLightColor: "#ffffff",
    lightBreathSpeed: 0.25,
    lightBreathAmount: 0.08,
    shadowOpacity: 0.22,
    shadowPlanePosition: [0, -0.04, -0.62],
    shadowPlaneSize: [4.8, 2.7],
    cameraPosition: [0, 0, 3.6],
    cameraFov: 40,
    dpr: [1, 2],
  },
  postProcessing: {
    bloomStrength: 0.12,
    bloomRadius: 0,
    bloomThreshold: 0.8,
    vignetteOffset: 1,
    vignetteDarkness: 1.12,
    exposure: 0.5,
    saturation: 0.15,
  },
  particles: {
    nearCount: 130,
    farCount: 220,
    nearBounds: [4.2, 2.4, 1.7],
    farBounds: [6.2, 3.4, 2.8],
    nearSpeed: 0.055,
    farSpeed: 0.022,
    nearSize: 0.022,
    farSize: 0.014,
    nearOpacity: 0.094,
    farOpacity: 0.045,
  },
};

const VignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    offset: { value: GLOBAL_SETTINGS.postProcessing.vignetteOffset },
    darkness: { value: GLOBAL_SETTINGS.postProcessing.vignetteDarkness },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float offset;
    uniform float darkness;
    varying vec2 vUv;

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);
      float d = distance(vUv, vec2(0.5, 0.5));
      float vignette = smoothstep(0.35, 0.95, d + offset * 0.1);
      color.rgb *= 1.0 - vignette * darkness;
      gl_FragColor = color;
    }
  `,
};

const StarShaderMaterial = shaderMaterial(
  {
    uTime: 0,
    uPointer: new THREE.Vector2(),
    uIntensity: 1,
    uColor: new THREE.Color(GLOBAL_SETTINGS.colors.fallbackWhite),
    uOpacity: 1,
    uSweepLight: new THREE.Vector2(0.5, GLOBAL_SETTINGS.scene.movingSpotUvCenterY),
    uSweepLightColor: new THREE.Color(GLOBAL_SETTINGS.scene.movingSpotColor),
    uSweepLightRadius: GLOBAL_SETTINGS.scene.movingSpotShaderRadius,
    uSweepLightSoftness: GLOBAL_SETTINGS.scene.movingSpotShaderSoftness,
    uSweepLightIntensity: 0,
  },
  /* glsl */ `
		uniform float uTime;
		uniform float uIntensity;
		uniform vec2 uPointer;
		varying float vWave;
		varying vec2 vSpotUv;

		void main() {
			vec3 pos = position;
			float wave = sin((pos.x + uTime * ${glslFloat(GLOBAL_SETTINGS.wave.xSpeed)}) * ${glslFloat(GLOBAL_SETTINGS.wave.xFrequency)}) * ${glslFloat(GLOBAL_SETTINGS.wave.xAmplitude)};
			wave += cos((pos.y + uTime * ${glslFloat(GLOBAL_SETTINGS.wave.ySpeed)}) * ${glslFloat(GLOBAL_SETTINGS.wave.yFrequency)}) * ${glslFloat(GLOBAL_SETTINGS.wave.yAmplitude)};
			float pointerInfluence = 1.0 - distance(pos.xy, vec2(0.5) + uPointer * ${glslFloat(GLOBAL_SETTINGS.wave.pointerOffset)});
			wave += pointerInfluence * ${glslFloat(GLOBAL_SETTINGS.wave.pointerStrength)} * uIntensity;
			pos.z += wave * ${glslFloat(GLOBAL_SETTINGS.wave.zScale)} * uIntensity;
			vSpotUv = vec2(
				(pos.x - ${glslFloat(GLOBAL_SETTINGS.grid.minX)}) / ${glslFloat(GLOBAL_SETTINGS.grid.maxX - GLOBAL_SETTINGS.grid.minX)},
				(pos.y - ${glslFloat(GLOBAL_SETTINGS.grid.minY)}) / ${glslFloat(GLOBAL_SETTINGS.grid.maxY - GLOBAL_SETTINGS.grid.minY)}
			);
			vWave = wave;
			gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
		}
	`,
  /* glsl */ `
		uniform float uIntensity;
		uniform vec3 uColor;
		uniform float uOpacity;
		uniform vec2 uSweepLight;
		uniform vec3 uSweepLightColor;
		uniform float uSweepLightRadius;
		uniform float uSweepLightSoftness;
		uniform float uSweepLightIntensity;
		varying float vWave;
		varying vec2 vSpotUv;

		void main() {
			vec3 color = uColor;
			float highlight = ${glslFloat(GLOBAL_SETTINGS.wave.highlightMin)} + ${glslFloat(GLOBAL_SETTINGS.wave.highlightRange)} * smoothstep(${glslFloat(GLOBAL_SETTINGS.wave.highlightStart)}, ${glslFloat(GLOBAL_SETTINGS.wave.highlightEnd)}, vWave * uIntensity);
			color *= highlight;
			float sweepDistance = distance(vSpotUv, uSweepLight);
			float sweepLight = 1.0 - smoothstep(uSweepLightRadius, uSweepLightRadius + uSweepLightSoftness, sweepDistance);
			color += uSweepLightColor * sweepLight * uSweepLightIntensity;
			gl_FragColor = vec4(color, uOpacity);
		}
	`
);

extend({ StarShaderMaterial });

const FlagShaderMaterial = shaderMaterial(
  {
    uTime: 0,
    uPointer: new THREE.Vector2(),
    uIntensity: 1,
    uDotMode: 0,
    uColorRed: new THREE.Color(GLOBAL_SETTINGS.colors.fallbackRed),
    uColorBlue: new THREE.Color(GLOBAL_SETTINGS.colors.fallbackBlue),
    uColorWhite: new THREE.Color(GLOBAL_SETTINGS.colors.fallbackWhite),
    uSweepLight: new THREE.Vector2(0.5, GLOBAL_SETTINGS.scene.movingSpotUvCenterY),
    uSweepLightColor: new THREE.Color(GLOBAL_SETTINGS.scene.movingSpotColor),
    uSweepLightRadius: GLOBAL_SETTINGS.scene.movingSpotShaderRadius,
    uSweepLightSoftness: GLOBAL_SETTINGS.scene.movingSpotShaderSoftness,
    uSweepLightIntensity: GLOBAL_SETTINGS.scene.movingSpotShaderIntensity,
    uWrinkleScale: GLOBAL_SETTINGS.material.wrinkleScale,
    uWrinkleStrength: GLOBAL_SETTINGS.material.wrinkleStrength,
    uFresnelPower: GLOBAL_SETTINGS.material.fresnelPower,
    uFresnelStrength: GLOBAL_SETTINGS.material.fresnelStrength,
    uAnisotropyStrength: GLOBAL_SETTINGS.material.anisotropyStrength,
    uDofFocus: GLOBAL_SETTINGS.material.dofFocus,
    uDofAperture: GLOBAL_SETTINGS.material.dofAperture,
    uFakeAoStrength: GLOBAL_SETTINGS.material.fakeAoStrength,
    uCameraPos: new THREE.Vector3(),
  },
  /* glsl */ `
		uniform float uTime;
		uniform float uIntensity;
		uniform vec2 uPointer;
		varying vec2 vUv;
		varying float vWave;
		varying vec3 vNormal;
		varying vec3 vViewPosition;
		varying vec3 vWorldPosition;

		void main() {
			vUv = uv;
			vec3 pos = position;

			// Calculate wave value
			float waveX = (pos.x + uTime * ${glslFloat(GLOBAL_SETTINGS.wave.xSpeed)}) * ${glslFloat(GLOBAL_SETTINGS.wave.xFrequency)};
			float waveY = (pos.y + uTime * ${glslFloat(GLOBAL_SETTINGS.wave.ySpeed)}) * ${glslFloat(GLOBAL_SETTINGS.wave.yFrequency)};
			float wave = sin(waveX) * ${glslFloat(GLOBAL_SETTINGS.wave.xAmplitude)};
			wave += cos(waveY) * ${glslFloat(GLOBAL_SETTINGS.wave.yAmplitude)};

			float pointerInfluence = 1.0 - distance(uv, vec2(0.5) + uPointer * ${glslFloat(GLOBAL_SETTINGS.wave.pointerOffset)});
			wave += pointerInfluence * ${glslFloat(GLOBAL_SETTINGS.wave.pointerStrength)} * uIntensity;

			pos.z += wave * ${glslFloat(GLOBAL_SETTINGS.wave.zScale)} * uIntensity;
			vWave = wave;

			// Calculate analytical normal based on wave derivatives
			float dzdx = ${glslFloat(GLOBAL_SETTINGS.wave.xAmplitude)} * ${glslFloat(GLOBAL_SETTINGS.wave.xFrequency)} * cos(waveX) * ${glslFloat(GLOBAL_SETTINGS.wave.zScale)} * uIntensity;
			float dzdy = -${glslFloat(GLOBAL_SETTINGS.wave.yAmplitude)} * ${glslFloat(GLOBAL_SETTINGS.wave.yFrequency)} * sin(waveY) * ${glslFloat(GLOBAL_SETTINGS.wave.zScale)} * uIntensity;
			vec3 objectNormal = normalize(vec3(-dzdx, -dzdy, 1.0));
			vNormal = normalize(normalMatrix * objectNormal);

			vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
			vWorldPosition = worldPosition.xyz;

			vec4 mvPosition = viewMatrix * worldPosition;
			vViewPosition = -mvPosition.xyz;
			gl_Position = projectionMatrix * mvPosition;

			float perspectiveScale = clamp(3.0 / -mvPosition.z, 0.5, 4.0);
			gl_PointSize = (${glslFloat(GLOBAL_SETTINGS.flag.pointBaseSize)} + ${glslFloat(GLOBAL_SETTINGS.flag.pointIntensitySize)} * uIntensity) * perspectiveScale;
		}
	`,
  /* glsl */ `
		uniform float uIntensity;
		uniform float uDotMode;
		uniform vec3 uColorRed;
		uniform vec3 uColorBlue;
		uniform vec3 uColorWhite;
		uniform vec2 uSweepLight;
		uniform vec3 uSweepLightColor;
		uniform float uSweepLightRadius;
		uniform float uSweepLightSoftness;
		uniform float uSweepLightIntensity;
		uniform float uWrinkleScale;
		uniform float uWrinkleStrength;
		uniform float uFresnelPower;
		uniform float uFresnelStrength;
		uniform float uAnisotropyStrength;
		uniform float uDofFocus;
		uniform float uDofAperture;
		uniform float uFakeAoStrength;
		uniform vec3 uCameraPos;

		varying vec2 vUv;
		varying float vWave;
		varying vec3 vNormal;
		varying vec3 vViewPosition;
		varying vec3 vWorldPosition;

		const float STRIPE_COUNT = ${glslFloat(GLOBAL_SETTINGS.flag.stripeCount)};
		const float CANTON_WIDTH = ${glslFloat(GLOBAL_SETTINGS.flag.cantonWidth)};
		const float CANTON_HEIGHT = ${glslFloat(GLOBAL_SETTINGS.flag.cantonHeight)};
		const float TWO_PI = ${glslFloat(GLOBAL_SETTINGS.flag.twoPi)};

		// Simple noise function for wrinkles
		float rand(vec2 n) {
			return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
		}

		float noise(vec2 p){
			vec2 ip = floor(p);
			vec2 u = fract(p);
			u = u*u*(3.0-2.0*u);

			float res = mix(
				mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),
				mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);
			return res*res;
		}

		float starShape(vec2 uv, vec2 center, float size) {
			vec2 p = uv - center;
			float angle = atan(p.y, p.x) + 1.57079632679;
			angle = mod(angle + TWO_PI, TWO_PI);
			float wedge = TWO_PI / 10.0;
			float local = abs(mod(angle, 2.0 * wedge) - wedge);
			float outer = size;
			float inner = size * ${glslFloat(GLOBAL_SETTINGS.flag.starInnerRatio)};
			float boundary = mix(outer, inner, clamp(local / wedge, 0.0, 1.0));
			float radius = length(p);
			return 1.0 - smoothstep(boundary - ${glslFloat(GLOBAL_SETTINGS.flag.starEdgeSoftness)}, boundary + ${glslFloat(GLOBAL_SETTINGS.flag.starEdgeSoftness)}, radius);
		}

		void main() {
			float circle = 1.0 - smoothstep(${glslFloat(GLOBAL_SETTINGS.flag.circleInner)}, ${glslFloat(GLOBAL_SETTINGS.flag.circleOuter)}, length(gl_PointCoord - 0.5));
			if (circle <= 0.0) discard;

			float cantonMask = step(vUv.x, CANTON_WIDTH) * step((1.0 - vUv.y), CANTON_HEIGHT);
			vec3 color = vec3(0.0);
			float alpha = circle;
			float isWhiteStripe = 0.0;

			if (cantonMask > 0.5) {
				color = uColorBlue;
			} else {
				float stripeIndex = floor((1.0 - vUv.y) * STRIPE_COUNT);
				stripeIndex = min(stripeIndex, STRIPE_COUNT - 1.0);
				float isRed = step(mod(stripeIndex, 2.0), 0.5);
				if (isRed < 0.5) {
					color = uColorWhite * 0.75;
					isWhiteStripe = 1.0;
				} else {
					color = uColorRed;
				}
			}

			float highlight = ${glslFloat(GLOBAL_SETTINGS.wave.highlightMin)} + ${glslFloat(GLOBAL_SETTINGS.wave.highlightRange)} * smoothstep(${glslFloat(GLOBAL_SETTINGS.wave.highlightStart)}, ${glslFloat(GLOBAL_SETTINGS.wave.highlightEnd)}, vWave * uIntensity);
			color *= highlight;
			float sweepDistance = distance(vUv, uSweepLight);
			float sweepLight = 1.0 - smoothstep(uSweepLightRadius, uSweepLightRadius + uSweepLightSoftness, sweepDistance);

			float sweepMultiplier = mix(1.0, 0.0, isWhiteStripe);
			color += uSweepLightColor * sweepLight * uSweepLightIntensity * (0.55 + highlight * 0.45) * sweepMultiplier;

			if (uDotMode > 0.5) {
				color += vec3(${glslFloat(GLOBAL_SETTINGS.flag.dotBoost)}) * circle;
			}

			// --- Material Realism ---

			// 1. High-frequency wrinkle noise mapped to wave crests
			float wrinkleNoise = noise(vUv * uWrinkleScale);
			// Only apply wrinkles strongly to wave crests to avoid looking too noisy everywhere
			float crestMask = smoothstep(-0.2, 0.5, vWave);
			vec3 normal = normalize(vNormal);
			// Perturb normal slightly with noise
			normal.x += (wrinkleNoise - 0.5) * uWrinkleStrength * crestMask;
			normal.y += (wrinkleNoise - 0.5) * uWrinkleStrength * crestMask;
			normal = normalize(normal);

			// 2. Fresnel effect (view-dependent brightening/darkening)
			vec3 viewDir = normalize(vViewPosition);
			// Base fresnel on perturbed normal
			float fresnelTerm = dot(viewDir, normal);
			fresnelTerm = clamp(1.0 - fresnelTerm, 0.0, 1.0);
			fresnelTerm = pow(fresnelTerm, uFresnelPower);

			// Darken troughs, brighten crests using fresnel
			float depthFresnel = mix(-0.2, 1.0, crestMask) * fresnelTerm * uFresnelStrength;
			color += color * depthFresnel;

			// 3. Anisotropic-like highlight direction to mimic woven textile
			// Assuming light comes from upper left (key light direction)
			vec3 lightDir = normalize(vec3(0.5, 0.8, 1.0));
			// Create an anisotropic tangent vector (e.g., woven horizontal threads)
			vec3 tangent = normalize(vec3(1.0, 0.1, 0.0));
			// Perturb tangent with wave
			tangent.z += vWave * 0.5;
			tangent = normalize(tangent);

			float dotTL = dot(tangent, lightDir);
			float dotTV = dot(tangent, viewDir);
			// Anisotropic specular approximation
			float spec = sqrt(max(1.0 - dotTL*dotTL, 0.0)) * sqrt(max(1.0 - dotTV*dotTV, 0.0)) - dotTL*dotTV;
			spec = pow(max(0.0, spec), 8.0) * uAnisotropyStrength * crestMask;

			color += uColorWhite * spec * uIntensity;
			// --- End Material Realism ---

			// 4. Fake Depth of Field (focal blur based on depth)
			float distanceToCamera = length(vViewPosition);
			float blurAmount = smoothstep(uDofAperture * 0.5, uDofAperture * 2.0, abs(distanceToCamera - uDofFocus));
			// Reduce alpha for out-of-focus points to simulate bokeh/blur
			alpha *= mix(1.0, 0.4, blurAmount);

			// 5. Fake Ambient Occlusion (contact shadows in deep folds)
			float ao = smoothstep(-0.4, 0.3, vWave); // Troughs are darker
			ao = mix(1.0 - uFakeAoStrength, 1.0, ao);
			color *= ao;

			gl_FragColor = vec4(color, alpha * (${glslFloat(GLOBAL_SETTINGS.flag.alphaBase)} + ${glslFloat(GLOBAL_SETTINGS.flag.alphaRange)} * uIntensity));
		}
	`
);

extend({ FlagShaderMaterial });

function usePointerTarget(wrapperRef, enabled) {
  const targetRef = useRef(new THREE.Vector2(0, 0));

  useEffect(() => {
    if (!enabled) {
      targetRef.current.set(0, 0);
      return undefined;
    }

    const margin = GLOBAL_SETTINGS.interaction.pointerMargin;
    const handleMove = (event) => {
      const node = wrapperRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const within =
        event.clientX >= rect.left - margin &&
        event.clientX <= rect.right + margin &&
        event.clientY >= rect.top - margin &&
        event.clientY <= rect.bottom + margin;

      if (!within) {
        targetRef.current.set(0, 0);
        return;
      }

      const relativeX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const relativeY = ((event.clientY - rect.top) / rect.height - 0.5) * -2;
      targetRef.current.set(
        THREE.MathUtils.clamp(relativeX, -1, 1),
        THREE.MathUtils.clamp(relativeY, -1, 1)
      );
    };

    const handleLeave = () => {
      targetRef.current.set(0, 0);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerleave", handleLeave);
    };
  }, [enabled, wrapperRef]);

  return targetRef;
}

function usePrefersReducedMotion() {
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return prefersReduced;
}

function FlagMesh({ intensity, dotMode, pointerRef, pointerTargetRef }) {
  const material = useRef();
  const starMaterial = useRef();
  const shadowMaterial = useRef();
  const [starPositionX, starPositionY] = GLOBAL_SETTINGS.stars.position;
  const { shadowZ, starZ } = GLOBAL_SETTINGS.stars;
  const grid = useMemo(() => {
    const cols = GLOBAL_SETTINGS.grid.cols;
    const rows = GLOBAL_SETTINGS.grid.rows;
    const positions = new Float32Array(cols * rows * 3);
    const uvs = new Float32Array(cols * rows * 2);
    let idx = 0;
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const u = x / (cols - 1);
        const v = y / (rows - 1);
        positions[idx * 3] = THREE.MathUtils.lerp(GLOBAL_SETTINGS.grid.minX, GLOBAL_SETTINGS.grid.maxX, u);
        positions[idx * 3 + 1] = THREE.MathUtils.lerp(GLOBAL_SETTINGS.grid.minY, GLOBAL_SETTINGS.grid.maxY, 1.0 - v);
        positions[idx * 3 + 2] = 0;
        uvs[idx * 2] = u;
        uvs[idx * 2 + 1] = 1.0 - v;
        idx += 1;
      }
    }
    return { positions, uvs, count: cols * rows };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const styles = getComputedStyle(document.documentElement);
    const colorRed = styles.getPropertyValue(GLOBAL_SETTINGS.colors.redCssVariable).trim() || GLOBAL_SETTINGS.colors.fallbackRed;
    const colorBlue = styles.getPropertyValue(GLOBAL_SETTINGS.colors.blueCssVariable).trim() || GLOBAL_SETTINGS.colors.fallbackBlue;
    const colorWhite = styles.getPropertyValue(GLOBAL_SETTINGS.colors.whiteCssVariable).trim() || GLOBAL_SETTINGS.colors.fallbackWhite;

    if (material.current) {
      material.current.uColorRed = new THREE.Color(colorRed);
      material.current.uColorBlue = new THREE.Color(colorBlue);
      material.current.uColorWhite = new THREE.Color(colorWhite);
    }

    if (starMaterial.current) {
      starMaterial.current.uColor = new THREE.Color(colorWhite);
      starMaterial.current.uOpacity = 1;
      starMaterial.current.uSweepLightColor = new THREE.Color(GLOBAL_SETTINGS.scene.movingSpotColor);
    }

    if (shadowMaterial.current) {
      shadowMaterial.current.uColor = new THREE.Color(GLOBAL_SETTINGS.colors.shadow);
      shadowMaterial.current.uOpacity = GLOBAL_SETTINGS.stars.shadowOpacity;
      shadowMaterial.current.uSweepLightColor = new THREE.Color(GLOBAL_SETTINGS.scene.movingSpotColor);
    }

    if (material.current) {
      material.current.uSweepLightColor = new THREE.Color(GLOBAL_SETTINGS.scene.movingSpotColor);
    }
  }, []);

  useFrame((state) => {
    if (!material.current) return;
    const elapsedTime = state.clock.getElapsedTime();
    const sweep = elapsedTime * GLOBAL_SETTINGS.scene.movingSpotSpeed;
    const sweepLightX = 0.5 + Math.cos(sweep) * GLOBAL_SETTINGS.scene.movingSpotUvXRange;
    const sweepLightY = GLOBAL_SETTINGS.scene.movingSpotUvCenterY + Math.sin(sweep * 1.4) * GLOBAL_SETTINGS.scene.movingSpotUvYRange;

    material.current.uTime = elapsedTime;
    material.current.uIntensity = intensity;
    material.current.uDotMode = dotMode ? 1 : 0;
    material.current.uSweepLight.set(sweepLightX, sweepLightY);
    material.current.uSweepLightRadius = GLOBAL_SETTINGS.scene.movingSpotShaderRadius;
    material.current.uSweepLightSoftness = GLOBAL_SETTINGS.scene.movingSpotShaderSoftness;
    material.current.uSweepLightIntensity = GLOBAL_SETTINGS.scene.movingSpotShaderIntensity;
    material.current.uCameraPos.copy(state.camera.position);
    if (pointerRef && pointerTargetRef) {
      pointerRef.current.lerp(pointerTargetRef.current, GLOBAL_SETTINGS.interaction.pointerLerp);
      material.current.uPointer.copy(pointerRef.current);
    } else {
      material.current.uPointer.set(0.0, 0.0);
    }

    if (starMaterial.current) {
      starMaterial.current.uTime = elapsedTime;
      starMaterial.current.uIntensity = intensity;
      starMaterial.current.uSweepLight.set(sweepLightX, sweepLightY);
      starMaterial.current.uSweepLightRadius = GLOBAL_SETTINGS.scene.movingSpotShaderRadius;
      starMaterial.current.uSweepLightSoftness = GLOBAL_SETTINGS.scene.movingSpotShaderSoftness;
      starMaterial.current.uSweepLightIntensity = GLOBAL_SETTINGS.scene.movingSpotShaderIntensity * 0.38;
      if (pointerRef && pointerTargetRef) {
        starMaterial.current.uPointer.copy(pointerRef.current);
      } else {
        starMaterial.current.uPointer.set(0.0, 0.0);
      }
    }

    if (shadowMaterial.current) {
      shadowMaterial.current.uTime = elapsedTime;
      shadowMaterial.current.uIntensity = intensity;
      shadowMaterial.current.uSweepLight.set(sweepLightX, sweepLightY);
      shadowMaterial.current.uSweepLightRadius = GLOBAL_SETTINGS.scene.movingSpotShaderRadius;
      shadowMaterial.current.uSweepLightSoftness = GLOBAL_SETTINGS.scene.movingSpotShaderSoftness;
      shadowMaterial.current.uSweepLightIntensity = 0;
      if (pointerRef && pointerTargetRef) {
        shadowMaterial.current.uPointer.copy(pointerRef.current);
      } else {
        shadowMaterial.current.uPointer.set(0.0, 0.0);
      }
    }
  });

  const { starsGeometry, shadowStarsGeometry } = useMemo(() => {
    const cantonLeft = GLOBAL_SETTINGS.stars.cantonLeft;
    const cantonTop = GLOBAL_SETTINGS.stars.cantonTop;
    const cantonW = GLOBAL_SETTINGS.stars.cantonWidth;
    const cantonH = GLOBAL_SETTINGS.flag.cantonHeight * 2.0 * GLOBAL_SETTINGS.stars.cantonHeightScale;
    const xUnit = cantonW / GLOBAL_SETTINGS.stars.xDivisions;
    const yUnit = cantonH / GLOBAL_SETTINGS.stars.yDivisions;

    const buildStars = (outerRadius) => {
      const innerRadius = outerRadius * GLOBAL_SETTINGS.flag.starInnerRatio;
      const geometry = new THREE.BufferGeometry();
      const allPositions = [];
      const allIndices = [];
      let vertexOffset = 0;

      for (let row = 0; row < GLOBAL_SETTINGS.stars.rowCount; row += 1) {
        const isEvenRow = row % 2 === 0;
        const numStars = isEvenRow ? 6 : 5;
        const startCol = isEvenRow ? 1 : 2;
        const y = cantonTop - (row + 1) * yUnit;

        for (let s = 0; s < numStars; s += 1) {
          const col = startCol + s * 2;
          const x = cantonLeft + col * xUnit;

          for (let i = 0; i < 10; i += 1) {
            const angle = (i * Math.PI) / 5 + Math.PI / 2;
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            allPositions.push(
              x + Math.cos(angle) * radius,
              y + Math.sin(angle) * radius,
              0
            );
          }
          allPositions.push(x, y, 0);

          for (let i = 0; i < 10; i += 1) {
            allIndices.push(
              vertexOffset + i,
              vertexOffset + ((i + 1) % 10),
              vertexOffset + 10
            );
          }
          vertexOffset += 11;
        }
      }

      geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(allPositions), 3));
      geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(allIndices), 1));
      geometry.computeVertexNormals();
      return geometry;
    };

    return {
      starsGeometry: buildStars(GLOBAL_SETTINGS.stars.outerRadius),
      shadowStarsGeometry: buildStars(GLOBAL_SETTINGS.stars.outerRadius),
    };
  }, []);

  return (
    <group position={[0, 0, 0]}>
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={grid.count}
            array={grid.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-uv"
            count={grid.count}
            array={grid.uvs}
            itemSize={2}
          />
        </bufferGeometry>
        <flagShaderMaterial ref={material} transparent depthWrite={false} />
      </points>
      <mesh position={[starPositionX, starPositionY, shadowZ]}>
        <bufferGeometry {...shadowStarsGeometry} />
        <starShaderMaterial ref={shadowMaterial} transparent depthWrite={false} />
      </mesh>
      <mesh position={[starPositionX, starPositionY, starZ]} castShadow>
        <bufferGeometry {...starsGeometry} />
        <starShaderMaterial ref={starMaterial} transparent depthWrite={false} />
      </mesh>

      <mesh
        position={GLOBAL_SETTINGS.scene.shadowPlanePosition}
        receiveShadow
        rotation={[0, 0, 0]}
      >
        <planeGeometry args={GLOBAL_SETTINGS.scene.shadowPlaneSize} />
        <shadowMaterial transparent opacity={GLOBAL_SETTINGS.scene.shadowOpacity} />
      </mesh>
    </group>
  );
}

function CinematicLights() {
  const keyRef = useRef();
  const fillRef = useRef();
  const rimRef = useRef();
  const movingSpotRef = useRef();
  const movingSpotTargetRef = useRef();

  useEffect(() => {
    if (!movingSpotRef.current || !movingSpotTargetRef.current) return;
    movingSpotRef.current.target = movingSpotTargetRef.current;
    movingSpotRef.current.target.updateMatrixWorld();
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * GLOBAL_SETTINGS.scene.lightBreathSpeed) * GLOBAL_SETTINGS.scene.lightBreathAmount;
    if (keyRef.current) keyRef.current.intensity = GLOBAL_SETTINGS.scene.keyLightIntensity * pulse;
    if (fillRef.current) fillRef.current.intensity = GLOBAL_SETTINGS.scene.fillLightIntensity * (1 - (pulse - 1) * 0.35);
    if (rimRef.current) rimRef.current.intensity = GLOBAL_SETTINGS.scene.rimLightIntensity * (1 + (pulse - 1) * 0.25);
    if (movingSpotRef.current && movingSpotTargetRef.current) {
      const sweep = t * GLOBAL_SETTINGS.scene.movingSpotSpeed;
      movingSpotRef.current.position.x = Math.cos(sweep) * GLOBAL_SETTINGS.scene.movingSpotPositionX;
      movingSpotRef.current.position.y = GLOBAL_SETTINGS.scene.movingSpotPositionY + Math.sin(sweep * 1.4) * 0.35;
      movingSpotRef.current.position.z = GLOBAL_SETTINGS.scene.movingSpotPositionZ + Math.sin(sweep * 0.7) * 0.2;
      movingSpotTargetRef.current.position.x = Math.sin(sweep * 0.9) * GLOBAL_SETTINGS.scene.movingSpotTargetX;
      movingSpotTargetRef.current.position.y = Math.cos(sweep * 1.1) * GLOBAL_SETTINGS.scene.movingSpotTargetY;
      movingSpotTargetRef.current.position.z = 0;
      movingSpotRef.current.target.updateMatrixWorld();
    }
  });

  return (
    <>
      <ambientLight intensity={GLOBAL_SETTINGS.scene.ambientLightIntensity} />
      <directionalLight
        ref={keyRef}
        color={GLOBAL_SETTINGS.scene.keyLightColor}
        intensity={GLOBAL_SETTINGS.scene.keyLightIntensity}
        position={GLOBAL_SETTINGS.scene.keyLightPosition}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={2.4}
        shadow-camera-bottom={-2.4}
        shadow-bias={-0.00015}
      />
      <directionalLight
        ref={fillRef}
        color={GLOBAL_SETTINGS.scene.fillLightColor}
        intensity={GLOBAL_SETTINGS.scene.fillLightIntensity}
        position={GLOBAL_SETTINGS.scene.fillLightPosition}
      />
      <spotLight
        ref={rimRef}
        color={GLOBAL_SETTINGS.scene.rimLightColor}
        intensity={GLOBAL_SETTINGS.scene.rimLightIntensity}
        position={GLOBAL_SETTINGS.scene.rimLightPosition}
        angle={0.45}
        penumbra={0.85}
        distance={8}
      />
      <spotLight
        ref={movingSpotRef}
        color={GLOBAL_SETTINGS.scene.movingSpotColor}
        intensity={GLOBAL_SETTINGS.scene.movingSpotIntensity}
        position={[
          GLOBAL_SETTINGS.scene.movingSpotPositionX,
          GLOBAL_SETTINGS.scene.movingSpotPositionY,
          GLOBAL_SETTINGS.scene.movingSpotPositionZ,
        ]}
        angle={GLOBAL_SETTINGS.scene.movingSpotAngle}
        penumbra={GLOBAL_SETTINGS.scene.movingSpotPenumbra}
        distance={GLOBAL_SETTINGS.scene.movingSpotDistance}
      />
      <object3D ref={movingSpotTargetRef} position={[0, 0, 0]} />
    </>
  );
}

function AtmosphereParticles({ reducedMotion, pointerRef }) {
  const nearRef = useRef();
  const farRef = useRef();
  const nearColor = new THREE.Color("#f6fbff");
  const farColor = new THREE.Color("#cce2ff");

  const [nearPositions, farPositions] = useMemo(() => {
    const makePositions = (count, [x, y, z]) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) {
        positions[i * 3] = THREE.MathUtils.randFloatSpread(x);
        positions[i * 3 + 1] = THREE.MathUtils.randFloatSpread(y);
        positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(z);
      }
      return positions;
    };

    return [
      makePositions(GLOBAL_SETTINGS.particles.nearCount, GLOBAL_SETTINGS.particles.nearBounds),
      makePositions(GLOBAL_SETTINGS.particles.farCount, GLOBAL_SETTINGS.particles.farBounds),
    ];
  }, []);

  useFrame((state, delta) => {
    let pX = 0;
    let pY = 0;
    if (pointerRef && pointerRef.current) {
      pX = pointerRef.current.x;
      pY = pointerRef.current.y;
    }

    if (nearRef.current) {
      nearRef.current.rotation.z += delta * 0.025;
      nearRef.current.position.x = Math.cos(state.clock.elapsedTime * 0.2) * 0.08 + pX * 0.15;
      nearRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.24) * 0.08 + pY * 0.15;
    }
    if (farRef.current) {
      farRef.current.rotation.z -= delta * 0.012;
      farRef.current.position.x = pX * 0.05;
      farRef.current.position.y = Math.cos(state.clock.elapsedTime * 0.16) * 0.05 + pY * 0.05;
    }
  });

  return (
    <group>
      <points ref={nearRef} renderOrder={0}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={nearPositions} count={GLOBAL_SETTINGS.particles.nearCount} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          color={nearColor}
          transparent
          depthWrite={false}
          size={GLOBAL_SETTINGS.particles.nearSize}
          opacity={reducedMotion ? GLOBAL_SETTINGS.particles.nearOpacity * 0.45 : GLOBAL_SETTINGS.particles.nearOpacity}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <points ref={farRef} renderOrder={0}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" array={farPositions} count={GLOBAL_SETTINGS.particles.farCount} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial
          color={farColor}
          transparent
          depthWrite={false}
          size={GLOBAL_SETTINGS.particles.farSize}
          opacity={reducedMotion ? GLOBAL_SETTINGS.particles.farOpacity * 0.45 : GLOBAL_SETTINGS.particles.farOpacity}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

function PostProcessing() {
  const { gl, scene, camera, size } = useThree();
  const composerRef = useRef();

  useEffect(() => {
    const composer = new EffectComposer(gl);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      GLOBAL_SETTINGS.postProcessing.bloomStrength,
      GLOBAL_SETTINGS.postProcessing.bloomRadius,
      GLOBAL_SETTINGS.postProcessing.bloomThreshold
    );
    composer.addPass(bloomPass);

    const hueSaturationPass = new ShaderPass(HueSaturationShader);
    hueSaturationPass.uniforms.saturation.value = GLOBAL_SETTINGS.postProcessing.saturation;
    composer.addPass(hueSaturationPass);

    const vignettePass = new ShaderPass(VignetteShader);
    vignettePass.uniforms.offset.value = GLOBAL_SETTINGS.postProcessing.vignetteOffset;
    vignettePass.uniforms.darkness.value = GLOBAL_SETTINGS.postProcessing.vignetteDarkness;
    composer.addPass(vignettePass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    composerRef.current = composer;
    return () => {
      composer.dispose();
      composerRef.current = null;
    };
  }, [gl, scene, camera, size.width, size.height]);

  useEffect(() => {
    if (composerRef.current) {
      composerRef.current.setSize(size.width, size.height);
    }
  }, [size]);

  useFrame(() => {
    if (!composerRef.current) return;
    composerRef.current.render();
  }, 1);

  return null;
}

function FlagScene({ intensity, dotMode, pointerRef, pointerTargetRef, reducedMotion }) {
  return (
    <group rotation={[0, 0, 0]}>
      <CinematicLights />
      <AtmosphereParticles reducedMotion={reducedMotion} pointerRef={pointerRef} />
      <FlagMesh
        intensity={intensity}
        dotMode={dotMode}
        pointerRef={pointerRef}
        pointerTargetRef={pointerTargetRef}
      />
      <PostProcessing />
    </group>
  );
}

function FallbackFlag({ className = "" }) {
  return (
    <div className={["flag-canvas-fallback", className].filter(Boolean).join(" ")}
      aria-hidden="true"
    >
      <div className="flag-canvas-fallback__stripes" />
      <div className="flag-canvas-fallback__dots flag-canvas-fallback__dots--stripes" />
      <div className="flag-canvas-fallback__canton">
        <div className="flag-canvas-fallback__dots flag-canvas-fallback__dots--canton" />
        <div className="flag-canvas-fallback__stars" />
      </div>
    </div>
  );
}

export default function FlagCanvas({
  className = "",
  intensity = GLOBAL_SETTINGS.defaultProps.intensity,
  dotMode = GLOBAL_SETTINGS.defaultProps.dotMode,
  interactionEnabled = GLOBAL_SETTINGS.defaultProps.interactionEnabled,
  variant = GLOBAL_SETTINGS.defaultProps.variant,
  fallbackClassName = "",
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const wrapperRef = useRef(null);
  const pointerRef = useRef(new THREE.Vector2(0, 0));
  const pointerTargetRef = usePointerTarget(wrapperRef, interactionEnabled);
  const wrapperClass = ["flag-canvas-wrapper", variant ? `flag-canvas-${variant}` : "", className].filter(Boolean).join(" ");

if (prefersReducedMotion) {
return <FallbackFlag className={[wrapperClass, fallbackClassName].filter(Boolean).join(" ")} />;
}

return (
<div className={wrapperClass} aria-hidden="true" ref={wrapperRef}>
  <Canvas
    shadows
    frameloop="always"
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    camera={{ position: GLOBAL_SETTINGS.scene.cameraPosition, fov: GLOBAL_SETTINGS.scene.cameraFov }}
    dpr={GLOBAL_SETTINGS.scene.dpr}
    onCreated={({ gl }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = GLOBAL_SETTINGS.postProcessing.exposure;
      gl.outputColorSpace = THREE.SRGBColorSpace;
      gl.shadowMap.enabled = true;
      gl.shadowMap.type = THREE.PCFSoftShadowMap;
    }}
  >
    <FlagScene
      intensity={intensity}
      dotMode={dotMode}
      pointerRef={pointerRef}
      pointerTargetRef={interactionEnabled ? pointerTargetRef : null}
      reducedMotion={prefersReducedMotion}
    />
  </Canvas>
</div>
);
}
