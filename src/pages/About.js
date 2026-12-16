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
 * Membuat WebGLRenderer dengan beberapa opsi fallback agar tidak gagal
 * pada browser/driver GPU yang menolak high-performance atau MSAA + alpha.
 */
const createSafeWebGLRenderer = () => {
  const configs = [
    { alpha: true, antialias: true, powerPreference: 'default' },
    { alpha: true, antialias: false, powerPreference: 'default' },
    { alpha: true, antialias: false, powerPreference: 'low-power' },
  ];

  let lastError;
  for (const config of configs) {
    try {
      return new THREE.WebGLRenderer(config);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
};

/**
 * 3D ID card rendered with Three.js.
 * The card face is drawn to a CanvasTexture so the existing profile photo and
 * identity details remain part of the 3D object.
 */
const IdCard3D = () => {
  const mountRef = useRef(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [fallbackTilt, setFallbackTilt] = useState({ rotateX: 0, rotateY: 0 });

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    let animationFrameId;
    let resizeObserver;
    let disposed = false;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0.5, 9.4);

      renderer = createSafeWebGLRenderer();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.domElement.className = 'id-card-3d-canvas';
      renderer.domElement.setAttribute('role', 'img');
      renderer.domElement.setAttribute(
        'aria-label',
        '3D creative identification card for Aldi Beneditc Purba'
      );
      mount.appendChild(renderer.domElement);

      // Lighting
      scene.add(new THREE.AmbientLight(0xffffff, 1.45));

      const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
      keyLight.position.set(-4, 6, 8);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(0x8682f9, 22, 18);
      rimLight.position.set(4, 0, 4);
      scene.add(rimLight);

      const goldLight = new THREE.PointLight(0xffc04d, 14, 16);
      goldLight.position.set(-4, -3, 3);
      scene.add(goldLight);

      // Pivot rig diletakkan di bagian atas agar ayunan berporos dari navbar
      const rig = new THREE.Group();
      rig.position.y = 3.55;
      scene.add(rig);

      // Main card body (posisi relatif terhadap titik gantung di atas)
      const cardBody = new THREE.Mesh(
        new RoundedBoxGeometry(2.62, 3.98, 0.2, 7, 0.14),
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

      // Draw all ID information into a texture placed on the front of the 3D mesh.
      const faceCanvas = document.createElement('canvas');
      faceCanvas.width = 900;
      faceCanvas.height = 1360;
      const faceContext = faceCanvas.getContext('2d');
      const texture = new THREE.CanvasTexture(faceCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 1);

      const drawCardFace = (photo) => {
        const ctx = faceContext;
        if (!ctx) return;

        ctx.clearRect(0, 0, faceCanvas.width, faceCanvas.height);
        ctx.save();
        drawRoundedRect(ctx, 0, 0, 900, 1360, 52);
        ctx.clip();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 900, 1360);

        const headerGradient = ctx.createLinearGradient(0, 0, 900, 0);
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

        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffb937';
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
        texture.needsUpdate = true;
      };

      drawCardFace(null);
      const photo = new Image();
      photo.onload = () => {
        if (!disposed) drawCardFace(photo);
      };
      photo.onerror = () => {
        if (!disposed) drawCardFace(null);
      };
      photo.src = `${process.env.PUBLIC_URL || ''}/pfp.jpg`;

      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(2.43, 3.72),
        new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.48,
          metalness: 0.02,
        })
      );
      face.position.set(0, -4.65, 0.108);
      rig.add(face);

      // Physical card slot and metal clip.
      const slot = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.045, 12, 36),
        new THREE.MeshStandardMaterial({ color: 0x8682f9, roughness: 0.4 })
      );
      slot.position.set(0, -2.81, 0.135);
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
      const clipBottom = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 10, 28), clipMaterial);
      clipBottom.position.y = -0.34;
      clip.add(clipTop, clipStem, clipBottom);
      clip.position.set(0, -2.44, 0.03);
      rig.add(clip);

      // Tali lanyard diperpanjang ke atas agar menembus batas atas viewport/navbar
      const strapCanvas = document.createElement('canvas');
      strapCanvas.width = 256;
      strapCanvas.height = 1024;
      const strapContext = strapCanvas.getContext('2d');
      const strapGradient = strapContext.createLinearGradient(0, 0, 256, 0);
      strapGradient.addColorStop(0, '#9f7f27');
      strapGradient.addColorStop(0.48, '#ffcf55');
      strapGradient.addColorStop(1, '#c18b18');
      strapContext.fillStyle = strapGradient;
      strapContext.fillRect(0, 0, 256, 1024);
      strapContext.fillStyle = 'rgba(255,255,255,0.82)';
      strapContext.font = 'bold 25px Arial, sans-serif';
      strapContext.textAlign = 'center';
      for (let y = 90; y < 1024; y += 220) {
        strapContext.save();
        strapContext.translate(128, y);
        strapContext.rotate(-Math.PI / 2);
        strapContext.fillText('ALDI  •  DESIGNER', 0, 0);
        strapContext.restore();
      }

      const strapTexture = new THREE.CanvasTexture(strapCanvas);
      strapTexture.colorSpace = THREE.SRGBColorSpace;
      const strap = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 3.2, 0.055),
        new THREE.MeshStandardMaterial({
          map: strapTexture,
          metalness: 0.18,
          roughness: 0.38,
        })
      );
      strap.position.set(0, -0.85, -0.02);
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
        const width = Math.max(mount.clientWidth, 1);
        const height = Math.max(mount.clientHeight, 1);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;

        // Fit kartu: seluruh badan kartu (sampai bagian bawah) harus selalu terlihat.
        // Area pandang vertikal dari VIEW_TOP (tali keluar dari atas) sampai VIEW_BOTTOM
        // (sisa ruang untuk ayunan/tilt kartu).
        const VIEW_TOP = 2.8;
        const VIEW_BOTTOM = -3.35;
        const CARD_FIT_WIDTH = 3.5; // lebar kartu + margin ayunan
        const halfTan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const distanceByHeight = (VIEW_TOP - VIEW_BOTTOM) / (2 * halfTan);
        const distanceByWidth = CARD_FIT_WIDTH / (2 * halfTan * camera.aspect);
        camera.position.y = (VIEW_TOP + VIEW_BOTTOM) / 2;
        camera.position.z = Math.max(distanceByHeight, distanceByWidth);
        camera.updateProjectionMatrix();
      };

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(mount);
      resize();

      let pointerX = 0;
      let pointerY = 0;
      let targetX = 0;
      let targetY = 0;

      const onPointerMove = (event) => {
        const bounds = renderer.domElement.getBoundingClientRect();
        pointerX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
        pointerY = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
        targetY = pointerX * 0.2;
        targetX = pointerY * 0.11;
      };
      const onPointerLeave = () => {
        targetX = 0;
        targetY = 0;
      };
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerleave', onPointerLeave);

      const clock = new THREE.Clock();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const animate = () => {
        if (disposed) return;
        const elapsed = clock.getElapsedTime();
        if (!reducedMotion) {
          rig.rotation.z = Math.sin(elapsed * 1.15) * 0.03;
          rig.position.y = 3.55 + Math.sin(elapsed * 1.5) * 0.03;
        }
        rig.rotation.x += (targetX - rig.rotation.x) * 0.045;
        rig.rotation.y += (targetY - rig.rotation.y) * 0.045;
        renderer.render(scene, camera);
        animationFrameId = window.requestAnimationFrame(animate);
      };
      animate();

      return () => {
        disposed = true;
        window.cancelAnimationFrame(animationFrameId);
        resizeObserver?.disconnect();
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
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
      console.error('Unable to initialize the Three.js ID card:', error);
      setWebglUnavailable(true);
      if (renderer) renderer.dispose();
      return undefined;
    }
  }, []);

  const handleFallbackMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
    setFallbackTilt({
      rotateX: -y * 10,
      rotateY: x * 14,
    });
  };

  const handleFallbackLeave = () => {
    setFallbackTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div className="id-card-3d-stage" ref={mountRef}>
      {webglUnavailable && (
        <div
          className="id-card-3d-fallback"
          onPointerMove={handleFallbackMove}
          onPointerLeave={handleFallbackLeave}
          style={{
            transform: `rotateX(${fallbackTilt.rotateX}deg) rotateY(${fallbackTilt.rotateY}deg)`,
            transition: 'transform 0.15s ease-out',
            transformStyle: 'preserve-3d',
          }}
        >
          <img src={`${process.env.PUBLIC_URL || ''}/pfp.jpg`} alt="Aldi Beneditc Purba" />
          <strong>ALDI BENEDITC PURBA</strong>
          <span>Character Designer</span>
        </div>
      )}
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
