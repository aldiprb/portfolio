import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import './About.css';

/**
 * Helper untuk menggambar persegi panjang bersudut melengkung secara manual
 * agar kompatibel di semua browser/WebView tanpa bergantung pada ctx.roundRect().
 */
const drawRoundedRect = (ctx, x, y, width, height, radius) => {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
};

/**
 * Membuat CanvasTexture beresolusi Power-of-Two tanpa mipmap
 * agar tajam, tidak hitam di Firefox/ANGLE, dan langsung ter-update saat foto dimuat.
 */
const createSafeCanvasTexture = (canvas) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
};

/**
 * Mencoba memperoleh konteks WebGL dengan atribut minimal (stencil: false)
 * agar kompatibel dengan konfigurasi ANGLE/EGL yang ketat.
 */
const createCompatibleRenderer = () => {
  const canvas = document.createElement('canvas');
  const contextTypes = ['webgl2', 'webgl', 'experimental-webgl'];
  const attributeOptions = [
    {
      alpha: true,
      antialias: true,
      depth: true,
      stencil: false,
      powerPreference: 'default',
      failIfMajorPerformanceCaveat: false,
    },
    {
      alpha: true,
      antialias: false,
      depth: true,
      stencil: false,
      powerPreference: 'default',
      failIfMajorPerformanceCaveat: false,
    },
    {
      alpha: true,
      antialias: false,
      depth: true,
      stencil: false,
      powerPreference: 'low-power',
      failIfMajorPerformanceCaveat: false,
    },
  ];

  for (const attrs of attributeOptions) {
    for (const type of contextTypes) {
      let gl = null;
      try {
        gl = canvas.getContext(type, attrs);
      } catch (_) {
        gl = null;
      }
      if (gl) {
        return new THREE.WebGLRenderer({
          canvas,
          context: gl,
          alpha: true,
          antialias: attrs.antialias,
          powerPreference: attrs.powerPreference,
        });
      }
    }
  }

  throw new Error('WebGL context unavailable on current browser/GPU configuration');
};

/**
 * Fallback interaktif berbasis CSS 3D apabila WebGL diblokir oleh browser/GPU.
 */
const Css3DIdCardFallback = () => {
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    baseRotY: 0,
    baseRotX: 0,
  });

  const barcodeWidths = [
    3, 5, 2, 7, 3, 4, 2, 6, 3, 5, 2, 4, 7, 2, 3, 5, 2, 6, 3, 4, 2, 7, 3, 5, 2, 4,
  ];

  const onPointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseRotY: rotY,
      baseRotX: rotX,
    };
    setIsDragging(true);
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (_) {
        // Abaikan
      }
    }
  };

  const onPointerMove = (e) => {
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      setRotY(dragRef.current.baseRotY + dx * 0.65);
      setRotX(Math.max(-18, Math.min(18, dragRef.current.baseRotX - dy * 0.2)));
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setRotY(nx * 14);
    setRotX(-ny * 8);
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
    setRotY(0);
    setRotX(0);
  };

  const onPointerLeave = () => {
    if (!dragRef.current.active) {
      setRotY(0);
      setRotX(0);
    }
  };

  return (
    <div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={onPointerLeave}
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        perspective: '1300px',
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        touchAction: 'pan-y',
        pointerEvents: 'auto',
      }}
      role="img"
      aria-label="3D creative identification card for Aldi Beneditc Purba"
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transformOrigin: '50% 0%',
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
          transition: isDragging
            ? 'none'
            : 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
          transformStyle: 'preserve-3d',
          filter: 'drop-shadow(18px 26px 22px rgba(45, 25, 0, 0.32))',
        }}
      >
        <div
          style={{
            width: '44px',
            height: '185px',
            background: 'linear-gradient(90deg, #9f7f27 0%, #ffcf55 50%, #c18b18 100%)',
            borderLeft: '2px solid rgba(255,255,255,0.85)',
            borderRight: '2px solid rgba(255,255,255,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          <span
            style={{
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
              color: 'rgba(255,255,255,0.9)',
              fontWeight: 700,
              fontSize: '11px',
              letterSpacing: '1.5px',
              whiteSpace: 'nowrap',
            }}
          >
            ALDI • DESIGNER
          </span>
        </div>

        <div
          style={{
            width: '26px',
            height: '22px',
            background: 'linear-gradient(135deg, #e2e5ef, #9aa0b2)',
            borderRadius: '4px',
            marginTop: '-2px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.25)',
          }}
        />
        <div
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: '5px solid #8682f9',
            marginTop: '-6px',
            marginBottom: '-14px',
            zIndex: 2,
            background: 'transparent',
          }}
        />

        <div
          style={{
            position: 'relative',
            width: '286px',
            height: '435px',
            transformStyle: 'preserve-3d',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#ffffff',
              borderRadius: '20px',
              border: '6px solid #f4f1ff',
              boxShadow: 'inset 0 0 0 2px #e0dcff',
              padding: '24px 18px 18px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              backfaceVisibility: 'hidden',
            }}
          >
            <div
              style={{
                width: '100%',
                padding: '10px 0',
                borderRadius: '8px',
                background: 'linear-gradient(90deg, #9f7f27, #ffb800)',
                color: '#ffffff',
                fontWeight: 800,
                fontSize: '18px',
                letterSpacing: '1px',
                textAlign: 'center',
                marginBottom: '16px',
              }}
            >
              CREATIVE ID
            </div>

            <div
              style={{
                width: '166px',
                height: '198px',
                padding: '4px',
                background: '#ffb937',
                border: '2px solid #8682f9',
                marginBottom: '14px',
              }}
            >
              <img
                src={`${process.env.PUBLIC_URL || ''}/pfp.jpg`}
                alt="Aldi Beneditc Purba"
                draggable={false}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </div>

            <strong
              style={{
                color: '#000000',
                fontSize: '16px',
                fontWeight: 800,
                letterSpacing: '0.3px',
                marginBottom: '4px',
              }}
            >
              ALDI BENEDITC PURBA
            </strong>

            <span
              style={{
                color: '#2b2b3a',
                fontSize: '13px',
                fontWeight: 600,
                marginBottom: '4px',
              }}
            >
              Character Designer
            </span>

            <span
              style={{
                color: '#8682f9',
                fontSize: '11px',
                fontWeight: 700,
                marginBottom: '12px',
              }}
            >
              ID: 2026-ABP-001
            </span>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '2px',
                height: '18px',
                marginTop: 'auto',
              }}
            >
              {barcodeWidths.map((w, idx) => (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    width: `${w}px`,
                    height: '100%',
                    backgroundColor: '#2b2b3a',
                  }}
                />
              ))}
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#ffffff',
              borderRadius: '20px',
              border: '6px solid #f4f1ff',
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '44px',
                background: '#2b2b3a',
                marginTop: '44px',
              }}
            />
            <div
              style={{
                width: '86%',
                height: '6px',
                background: 'linear-gradient(90deg, #9f7f27, #ffb800)',
                marginTop: '18px',
              }}
            />
            <div
              style={{
                marginTop: 'auto',
                marginBottom: 'auto',
                textAlign: 'center',
                padding: '0 16px',
              }}
            >
              <div
                style={{
                  color: '#000000',
                  fontWeight: 800,
                  fontSize: '17px',
                  marginBottom: '6px',
                }}
              >
                ALDI BENEDITC PURBA
              </div>
              <div
                style={{
                  color: '#8682f9',
                  fontWeight: 700,
                  fontSize: '12px',
                  marginBottom: '8px',
                }}
              >
                CREATIVE PORTFOLIO PASS
              </div>
              <div style={{ color: '#555568', fontSize: '11px' }}>
                Character Designer • Illustrator • Web Developer
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * 3D ID card rendered with Three.js.
 * Kanvas meluas ke segala arah (kiri, kanan, atas, bawah) agar ayunan dan bayangan
 * tidak pernah terpotong, sementara skala kartu tetap terkunci pada dimensi stage.
 */
const IdCard3D = () => {
  const mountRef = useRef(null);
  const hitboxRef = useRef(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    const hitbox = hitboxRef.current;
    if (!mount || !hitbox) return undefined;

    let renderer;
    let animationFrameId;
    let resizeObserver;
    let disposed = false;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0.5, 9.4);

      renderer = createCompatibleRenderer();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;

      // Aktifkan soft shadow map untuk bayangan realistis di belakang ID card
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      renderer.domElement.className = 'id-card-3d-canvas';
      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute(
        'aria-label',
        '3D creative identification card for Aldi Beneditc Purba'
      );
      mount.appendChild(renderer.domElement);

      // Lighting
      scene.add(new THREE.AmbientLight(0xffffff, 1.45));

      const keyLight = new THREE.DirectionalLight(0xffffff, 3.1);
      keyLight.position.set(-3.4, 4.4, 7.8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 25;
      keyLight.shadow.camera.left = -15;
      keyLight.shadow.camera.right = 15;
      keyLight.shadow.camera.top = 15;
      keyLight.shadow.camera.bottom = -15;
      keyLight.shadow.radius = 5;
      keyLight.shadow.bias = -0.0005;
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(0x8682f9, 22, 18);
      rimLight.position.set(4, 0, 4);
      scene.add(rimLight);

      const goldLight = new THREE.PointLight(0xffc04d, 14, 16);
      goldLight.position.set(-4, -3, 3);
      scene.add(goldLight);

      // Bidang penangkap bayangan transparan yang luas ke segala arah
      const shadowPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(60, 60),
        new THREE.ShadowMaterial({
          color: 0x3a2200,
          opacity: 0.26,
        })
      );
      shadowPlane.position.set(0, 0, -1.15);
      shadowPlane.receiveShadow = true;
      scene.add(shadowPlane);

      // Pivot rig diletakkan di bagian atas agar ayunan berporos dari navbar
      const rig = new THREE.Group();
      rig.position.y = 3.55;
      scene.add(rig);

      // Main card body
      const cardBody = new THREE.Mesh(
        new RoundedBoxGeometry(2.62, 3.98, 0.2, 8, 0.14),
        new THREE.MeshStandardMaterial({
          color: 0xf4f1ff,
          metalness: 0.24,
          roughness: 0.28,
        })
      );
      cardBody.position.y = -4.65;
      cardBody.castShadow = true;
      cardBody.receiveShadow = true;
      rig.add(cardBody);

      // Kanvas tekstur HD Power-of-Two (1024 x 2048) dengan ruang koordinat 900 x 1360
      const BASE_W = 900;
      const BASE_H = 1360;
      const TEX_W = 1024;
      const TEX_H = 2048;

      const faceCanvas = document.createElement('canvas');
      faceCanvas.width = TEX_W;
      faceCanvas.height = TEX_H;
      const faceContext = faceCanvas.getContext('2d');
      const faceTexture = createSafeCanvasTexture(faceCanvas);
      let faceMaterial = null;

      const drawCardFace = (photo) => {
        const ctx = faceContext;
        if (!ctx) return;

        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, TEX_W, TEX_H);
        ctx.scale(TEX_W / BASE_W, TEX_H / BASE_H);

        drawRoundedRect(ctx, 0, 0, BASE_W, BASE_H, 52);
        ctx.clip();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, BASE_W, BASE_H);

        const headerGradient = ctx.createLinearGradient(0, 0, BASE_W, 0);
        headerGradient.addColorStop(0, '#9f7f27');
        headerGradient.addColorStop(1, '#ffb800');
        ctx.fillStyle = headerGradient;
        ctx.fillRect(44, 80, 812, 142);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 54px Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CREATIVE ID', 450, 151);

        // Photo frame and image.
        const photoX = 195;
        const photoY = 282;
        const photoW = 510;
        const photoH = 610;
        ctx.fillStyle = '#ffb937';
        ctx.fillRect(photoX - 13, photoY - 13, photoW + 26, photoH + 26);
        ctx.fillStyle = '#8682f9';
        ctx.fillRect(photoX - 1, photoY - 1, photoW + 2, photoH + 2);

        if (photo && photo.complete && photo.naturalWidth > 0) {
          const imageRatio = photo.naturalWidth / photo.naturalHeight;
          const frameRatio = photoW / photoH;
          let sx = 0;
          let sy = 0;
          let sw = photo.naturalWidth;
          let sh = photo.naturalHeight;
          if (imageRatio > frameRatio) {
            sw = photo.naturalHeight * frameRatio;
            sx = (photo.naturalWidth - sw) / 2;
          } else {
            sh = photo.naturalWidth / frameRatio;
            sy = (photo.naturalHeight - sh) / 2;
          }
          ctx.drawImage(photo, sx, sy, sw, sh, photoX, photoY, photoW, photoH);
        } else {
          ctx.fillStyle = '#e9e7ff';
          ctx.fillRect(photoX, photoY, photoW, photoH);
          ctx.fillStyle = '#8682f9';
          ctx.font = 'bold 42px Arial, sans-serif';
          ctx.fillText('PROFILE PHOTO', 450, photoY + photoH / 2);
        }

        // Nama warna hitam pekat agar jelas
        ctx.textAlign = 'center';
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 47px Arial, sans-serif';
        ctx.fillText('ALDI BENEDITC PURBA', 450, 1000);

        ctx.fillStyle = '#2b2b3a';
        ctx.font = '600 38px Arial, sans-serif';
        ctx.fillText('Character Designer', 450, 1060);

        ctx.fillStyle = '#8682f9';
        ctx.font = 'bold 29px Arial, sans-serif';
        ctx.fillText('ID: 2026-ABP-001', 450, 1120);

        // Decorative barcode.
        let x = 220;
        const barcodeY = 1210;
        const barcodeHeights = [3, 5, 2, 7, 3, 4, 2, 6, 3, 5, 2, 4, 7, 2, 3, 5, 2, 6, 3, 4, 2, 7, 3, 5, 2, 4, 6, 2, 3, 5, 2, 7, 3, 4, 2, 6, 3, 5, 2, 4, 7, 2, 3, 5, 2, 6, 3, 4];
        ctx.fillStyle = '#2b2b3a';
        barcodeHeights.forEach((barWidth, index) => {
          const width = barWidth * 2;
          ctx.fillRect(x, barcodeY, width, 48);
          x += width + (index % 3 === 0 ? 6 : 4);
        });

        ctx.restore();
        faceTexture.needsUpdate = true;
        if (faceMaterial) {
          faceMaterial.needsUpdate = true;
        }
      };

      drawCardFace(null);

      faceMaterial = new THREE.MeshStandardMaterial({
        map: faceTexture,
        transparent: true,
        alphaTest: 0.05,
        roughness: 0.45,
        metalness: 0.02,
      });

      const face = new THREE.Mesh(new THREE.PlaneGeometry(2.43, 3.72), faceMaterial);
      face.position.set(0, -4.65, 0.108);
      rig.add(face);

      // Muat foto profil dan langsung perbarui CanvasTexture
      const photo = new Image();
      const applyLoadedPhoto = () => {
        if (!disposed && photo.naturalWidth > 0) {
          drawCardFace(photo);
        }
      };
      photo.onload = applyLoadedPhoto;
      photo.onerror = () => {
        if (!disposed) drawCardFace(null);
      };
      photo.src = `${process.env.PUBLIC_URL || ''}/pfp.jpg`;
      if (photo.complete && photo.naturalWidth > 0) {
        applyLoadedPhoto();
      }

      // Sisi belakang kartu HD (1024 x 2048) agar tetap rapi saat di-drag berputar ke kanan/kiri
      const backCanvas = document.createElement('canvas');
      backCanvas.width = TEX_W;
      backCanvas.height = TEX_H;
      const backCtx = backCanvas.getContext('2d');
      if (backCtx) {
        backCtx.scale(TEX_W / BASE_W, TEX_H / BASE_H);
        drawRoundedRect(backCtx, 0, 0, BASE_W, BASE_H, 52);
        backCtx.clip();
        backCtx.fillStyle = '#ffffff';
        backCtx.fillRect(0, 0, BASE_W, BASE_H);

        backCtx.fillStyle = '#2b2b3a';
        backCtx.fillRect(0, 140, BASE_W, 130);

        const backGrad = backCtx.createLinearGradient(0, 0, BASE_W, 0);
        backGrad.addColorStop(0, '#9f7f27');
        backGrad.addColorStop(1, '#ffb800');
        backCtx.fillStyle = backGrad;
        backCtx.fillRect(44, 330, 812, 16);

        backCtx.textAlign = 'center';
        backCtx.fillStyle = '#000000';
        backCtx.font = 'bold 52px Arial, sans-serif';
        backCtx.fillText('ALDI BENEDITC PURBA', 450, 650);

        backCtx.fillStyle = '#8682f9';
        backCtx.font = 'bold 34px Arial, sans-serif';
        backCtx.fillText('CREATIVE PORTFOLIO PASS', 450, 715);

        backCtx.fillStyle = '#555568';
        backCtx.font = '500 26px Arial, sans-serif';
        backCtx.fillText('Character Designer • Illustrator • Web Developer', 450, 780);
      }

      const backTexture = createSafeCanvasTexture(backCanvas);

      const backFace = new THREE.Mesh(
        new THREE.PlaneGeometry(2.43, 3.72),
        new THREE.MeshStandardMaterial({
          map: backTexture,
          transparent: true,
          alphaTest: 0.05,
          roughness: 0.45,
          metalness: 0.02,
        })
      );
      backFace.position.set(0, -4.65, -0.108);
      backFace.rotation.y = Math.PI;
      rig.add(backFace);

      // Physical card slot and metal clip.
      const slot = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.045, 14, 40),
        new THREE.MeshStandardMaterial({ color: 0x8682f9, roughness: 0.4 })
      );
      slot.position.set(0, -2.81, 0.135);
      slot.castShadow = true;
      rig.add(slot);

      const clip = new THREE.Group();
      const clipMaterial = new THREE.MeshStandardMaterial({
        color: 0xc5c9d5,
        metalness: 0.88,
        roughness: 0.2,
      });
      const clipTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.12), clipMaterial);
      const clipStem = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.1), clipMaterial);
      clipStem.position.y = -0.17;
      const clipBottom = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 12, 32), clipMaterial);
      clipBottom.position.y = -0.34;
      clipTop.castShadow = true;
      clipStem.castShadow = true;
      clipBottom.castShadow = true;
      clip.add(clipTop, clipStem, clipBottom);
      clip.position.set(0, -2.44, 0.03);
      rig.add(clip);

      // Tali lanyard HD Power-of-Two (512 x 2048)
      const strapCanvas = document.createElement('canvas');
      strapCanvas.width = 512;
      strapCanvas.height = 2048;
      const strapContext = strapCanvas.getContext('2d');
      if (strapContext) {
        strapContext.scale(2, 2);
        const strapGradient = strapContext.createLinearGradient(0, 0, 256, 0);
        strapGradient.addColorStop(0, '#9f7f27');
        strapGradient.addColorStop(0.48, '#ffcf55');
        strapGradient.addColorStop(1, '#c18b18');
        strapContext.fillStyle = strapGradient;
        strapContext.fillRect(0, 0, 256, 1024);
        strapContext.fillStyle = 'rgba(255,255,255,0.88)';
        strapContext.font = 'bold 25px Arial, sans-serif';
        strapContext.textAlign = 'center';
        for (let y = 90; y < 1024; y += 220) {
          strapContext.save();
          strapContext.translate(128, y);
          strapContext.rotate(-Math.PI / 2);
          strapContext.fillText('ALDI  •  DESIGNER', 0, 0);
          strapContext.restore();
        }
      }

      const strapTexture = createSafeCanvasTexture(strapCanvas);
      const strap = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 3.2, 0.055),
        new THREE.MeshStandardMaterial({
          map: strapTexture,
          metalness: 0.18,
          roughness: 0.38,
        })
      );
      strap.position.set(0, -0.85, -0.02);
      strap.castShadow = true;
      rig.add(strap);

      // Jahitan pinggir tali mengikuti panjang tali
      const strapEdgeMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55 });
      [-0.185, 0.185].forEach((edgeX) => {
        const edge = new THREE.Mesh(
          new THREE.BoxGeometry(0.012, 3.16, 0.012),
          strapEdgeMaterial
        );
        edge.position.set(edgeX, -0.85, 0.012);
        rig.add(edge);
      });

      const resize = () => {
        if (!mount || !renderer) return;
        const canvasEl = renderer.domElement;
        const stageRect = mount.getBoundingClientRect();
        const canvasRect = canvasEl.getBoundingClientRect();

        const stageHeight = Math.max(stageRect.height || mount.clientHeight, 1);
        const stageWidth = Math.max(stageRect.width || mount.clientWidth, 1);
        const canvasHeight = Math.max(Math.round(canvasRect.height) || stageHeight, 1);
        const canvasWidth = Math.max(Math.round(canvasRect.width) || stageWidth, 1);

        renderer.setSize(canvasWidth, canvasHeight, false);
        camera.aspect = canvasWidth / canvasHeight;

        // Kunci skala dan posisi 3D ID card agar tetap persis mengikuti ukuran .id-card-3d-stage,
        // meskipun area render kanvas diperluas ke kiri, kanan, atas, dan bawah.
        const VIEW_TOP = 2.8;
        const VIEW_BOTTOM = -3.35;
        const CARD_FIT_WIDTH = 3.5;

        const padTop = Math.max(0, stageRect.top - canvasRect.top);
        const padBottom = Math.max(0, canvasRect.bottom - stageRect.bottom);
        const stageWorldHeight = VIEW_TOP - VIEW_BOTTOM;
        const unitsPerPixel = stageWorldHeight / stageHeight;

        const actualViewTop = VIEW_TOP + padTop * unitsPerPixel;
        const actualViewBottom = VIEW_BOTTOM - padBottom * unitsPerPixel;

        const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distanceByHeight = (actualViewTop - actualViewBottom) / (2 * halfTan);

        const stageAspect = stageWidth / stageHeight;
        const stageDistanceByHeight = stageWorldHeight / (2 * halfTan);
        const stageDistanceByWidth = CARD_FIT_WIDTH / (2 * halfTan * stageAspect);
        const widthScale = Math.max(1, stageDistanceByWidth / stageDistanceByHeight);

        camera.position.y = (actualViewTop + actualViewBottom) / 2;
        camera.position.z = distanceByHeight * widthScale;
        camera.updateProjectionMatrix();
      };

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(mount);
      resizeObserver.observe(renderer.domElement);
      window.addEventListener('resize', resize);
      resize();

      // Interaksi Drag Kanan-Kiri & Hover Tilt melalui hitbox agar tidak memblokir tombol di kanan
      let isDragging = false;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragStartRotY = 0;
      let dragStartRotX = 0;

      let rotX = 0;
      let rotY = 0;
      let velX = 0;
      let velY = 0;
      let swingZ = 0;
      let swingVelZ = 0;

      let hoverTargetX = 0;
      let hoverTargetY = 0;

      const onHitboxPointerDown = (event) => {
        isDragging = true;
        dragStartX = event.clientX;
        dragStartY = event.clientY;
        dragStartRotY = rotY;
        dragStartRotX = rotX;
        velX = 0;
        velY = 0;
        hitbox.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
      };

      const onHitboxPointerMove = (event) => {
        if (isDragging) return;
        const bounds = hitbox.getBoundingClientRect();
        const pointerX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        const pointerY = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
        hoverTargetY = pointerX * 0.22;
        hoverTargetX = pointerY * 0.11;
      };

      const onHitboxPointerLeave = () => {
        if (!isDragging) {
          hoverTargetX = 0;
          hoverTargetY = 0;
        }
      };

      const onWindowPointerMove = (event) => {
        if (!isDragging) return;
        const dx = event.clientX - dragStartX;
        const dy = event.clientY - dragStartY;
        const nextRotY = dragStartRotY + dx * 0.014;
        const nextRotX = THREE.MathUtils.clamp(dragStartRotX + dy * 0.005, -0.32, 0.32);

        swingVelZ += (nextRotY - rotY) * 0.35;
        velY = (nextRotY - rotY) * 18;
        velX = (nextRotX - rotX) * 18;

        rotY = nextRotY;
        rotX = nextRotX;
      };

      const onWindowPointerUp = () => {
        if (!isDragging) return;
        isDragging = false;
        hitbox.style.cursor = 'grab';
        document.body.style.userSelect = '';
      };

      hitbox.addEventListener('pointerdown', onHitboxPointerDown);
      hitbox.addEventListener('pointermove', onHitboxPointerMove);
      hitbox.addEventListener('pointerleave', onHitboxPointerLeave);
      window.addEventListener('pointermove', onWindowPointerMove);
      window.addEventListener('pointerup', onWindowPointerUp);
      window.addEventListener('pointercancel', onWindowPointerUp);

      const clock = new THREE.Clock();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const animate = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;

        if (!isDragging) {
          const stiffness = 18;
          const damping = 6.2;

          const forceY = (hoverTargetY - rotY) * stiffness;
          velY = (velY + forceY * dt) * Math.exp(-damping * dt);
          rotY += velY * dt;

          const forceX = (hoverTargetX - rotX) * stiffness;
          velX = (velX + forceX * dt) * Math.exp(-damping * dt);
          rotX += velX * dt;
        }

        if (!reducedMotion) {
          const idleSwing = Math.sin(elapsed * 1.15) * 0.028;
          const swingForce = (idleSwing - swingZ) * 14;
          swingVelZ = (swingVelZ + swingForce * dt) * Math.exp(-4.8 * dt);
          swingZ += swingVelZ * dt;
          rig.position.y = 3.55 + Math.sin(elapsed * 1.5) * 0.03;
        }

        rig.rotation.x = rotX;
        rig.rotation.y = rotY;
        rig.rotation.z = swingZ;

        renderer.render(scene, camera);
        animationFrameId = window.requestAnimationFrame(animate);
      };
      animate();

      return () => {
        disposed = true;
        document.body.style.userSelect = '';
        window.cancelAnimationFrame(animationFrameId);
        resizeObserver?.disconnect();
        window.removeEventListener('resize', resize);
        hitbox.removeEventListener('pointerdown', onHitboxPointerDown);
        hitbox.removeEventListener('pointermove', onHitboxPointerMove);
        hitbox.removeEventListener('pointerleave', onHitboxPointerLeave);
        window.removeEventListener('pointermove', onWindowPointerMove);
        window.removeEventListener('pointerup', onWindowPointerUp);
        window.removeEventListener('pointercancel', onWindowPointerUp);
        scene.traverse((object) => {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => {
              if (material.map) material.map.dispose();
              material.dispose();
            });
          }
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    } catch (error) {
      console.warn('WebGL unavailable, switching to interactive CSS 3D ID card:', error);
      setWebglUnavailable(true);
      if (renderer) renderer.dispose();
      return undefined;
    }
  }, []);

  return (
    <div className="id-card-3d-stage" ref={mountRef}>
      {!webglUnavailable && <div className="id-card-3d-hitbox" ref={hitboxRef} />}
      {webglUnavailable && <Css3DIdCardFallback />}
    </div>
  );
};

const About = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleScrollToPortfolio = () => {
    window.scrollBy({
      top: isMobile ? 600 : 800,
      behavior: 'smooth',
    });
  };

  return (
    <section id="about" className="section">
      <div className="about-container">
        <div className="about-content">
          <div className="profile-section">
            <IdCard3D />
          </div>

          <div className="info-section">
            <div className="name-header">
              <h1>ALDI BENEDITC PURBA</h1>
              <div className="roles">
                <p>Character Designer / Illustrator</p>
                <p>Graphic Designer</p>
                <p>Web &amp; AI Enthusiast</p>
              </div>
            </div>

            <div className="description">
              <p>
                I am an undergraduate student from Medan State Polytechnic
                majoring in Computer Engineering and Informatics and Software
                Engineering Technology study program, still practicing using
                PHP, CSS, SQL, and HTML programming languages and experienced
                in using Design and Illustration software as a freelance
                illustrator through various media.
              </p>
            </div>

            <div className="contact-info">
              <div className="contact-item">
                <span className="contact-label">Location:</span>
                <span>Medan, Indonesia</span>
              </div>
              <div className="contact-item">
                <span className="contact-label">Contact:</span>
                <span>aldipurba141@gmail.com</span>
              </div>
            </div>

            <div className="about-buttons">
              <button type="button" className="portfolio-btn" onClick={handleScrollToPortfolio}>
                VIEW PORTFOLIO
              </button>
              <a
                className="portfolio-btn cv-btn"
                href="https://drive.google.com/drive/folders/1QrLjfCsN59rc-dwZKnvdPeoX1SiwoQCM?usp=sharing"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View CV on Google Drive"
              >
                VIEW CV
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
