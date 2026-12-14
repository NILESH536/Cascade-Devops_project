'use client';

import React, { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { cn } from '../lib/utils';

interface ParticleBackgroundProps {
  className?: string;
  particleCount?: number;
  color?: string;
  size?: number;
  speed?: number;
  interactive?: boolean;
  variant?: 'dots' | 'lines' | 'mesh' | 'connections';
}

export const ParticleBackground: React.FC<ParticleBackgroundProps> = ({
  className,
  particleCount = 100,
  color = '#0ea5e9',
  size = 2,
  speed = 0.5,
  interactive = true,
  variant = 'connections',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const particlesRef = useRef<THREE.Points | THREE.LineSegments | THREE.Mesh | THREE.InstancedMesh>();
  const animationRef = useRef<number>();
  const mouseRef = useRef({ x: 0, y: 0 });

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);
    const velocities = new Float32Array(particleCount * 3);

    const colorObj = new THREE.Color(color);

    for (let i = 0; i < particleCount; i++) {
      const radius = 15 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      colors[i * 3] = colorObj.r;
      colors[i * 3 + 1] = colorObj.g;
      colors[i * 3 + 2] = colorObj.b;

      sizes[i] = size * (0.5 + Math.random() * 1.5);

      velocities[i * 3] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }

    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geom.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

    return geom;
  }, [particleCount, color, size]);

  const material = useMemo(() => {
    if (variant === 'connections' || variant === 'lines') {
      return new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.3,
      });
    }

    return new THREE.PointsMaterial({
      size: size,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });
  }, [size, variant, color]);

  const createConnections = (geometry: THREE.BufferGeometry) => {
    const positions = geometry.getAttribute('position');
    const count = positions.count;
    const connectionPositions: number[] = [];
    const connectionColors: number[] = [];
    const maxDistance = 8;
    const colorObj = new THREE.Color(color);

    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = positions.getX(i) - positions.getX(j);
        const dy = positions.getY(i) - positions.getY(j);
        const dz = positions.getZ(i) - positions.getZ(j);
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (distance < maxDistance) {
          connectionPositions.push(
            positions.getX(i), positions.getY(i), positions.getZ(i),
            positions.getX(j), positions.getY(j), positions.getZ(j)
          );
          connectionColors.push(
            colorObj.r, colorObj.g, colorObj.b,
            colorObj.r, colorObj.g, colorObj.b
          );
        }
      }
    }

    const connectionGeometry = new THREE.BufferGeometry();
    connectionGeometry.setAttribute('position', new THREE.Float32BufferAttribute(connectionPositions, 3));
    connectionGeometry.setAttribute('color', new THREE.Float32BufferAttribute(connectionColors, 3));

    return connectionGeometry;
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 40;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    let particleSystem: THREE.Points | THREE.LineSegments | THREE.InstancedMesh;

    if (variant === 'connections') {
      const points = new THREE.Points(geometry, material);
      scene.add(points);

      const connectionGeometry = createConnections(geometry);
      const connections = new THREE.LineSegments(connectionGeometry, material);
      scene.add(connections);

      particleSystem = points;
      (particleSystem as any).connections = connections;
    } else if (variant === 'lines') {
      const connectionGeometry = createConnections(geometry);
      particleSystem = new THREE.LineSegments(connectionGeometry, material);
      scene.add(particleSystem);
    } else if (variant === 'mesh') {
      const meshGeometry = new THREE.SphereGeometry(0.5, 8, 8);
      const meshMaterial = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
      });

      const instancedMesh = new THREE.InstancedMesh(meshGeometry, meshMaterial, particleCount);
      const dummy = new THREE.Object3D();
      const positions = geometry.getAttribute('position');
      const sizesArray = geometry.getAttribute('size');

      for (let i = 0; i < particleCount; i++) {
        dummy.position.set(positions.getX(i), positions.getY(i), positions.getZ(i));
        dummy.scale.setScalar(sizesArray.getX(i) / size);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
      }

      scene.add(instancedMesh);
      particleSystem = instancedMesh;
    } else {
      particleSystem = new THREE.Points(geometry, material);
      scene.add(particleSystem);
    }

    particlesRef.current = particleSystem;

    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      if (particlesRef.current && geometry) {
        const positions = geometry.getAttribute('position');
        const velocities = geometry.getAttribute('velocity');
        const count = positions.count;

        for (let i = 0; i < count; i++) {
          const vx = velocities.getX(i);
          const vy = velocities.getY(i);
          const vz = velocities.getZ(i);

          let x = positions.getX(i) + vx * speed;
          let y = positions.getY(i) + vy * speed;
          let z = positions.getZ(i) + vz * speed;

          const distance = Math.sqrt(x * x + y * y + z * z);
          if (distance > 35) {
            x *= 0.95;
            y *= 0.95;
            z *= 0.95;
          }

          positions.setX(i, x);
          positions.setY(i, y);
          positions.setZ(i, z);
        }
        positions.needsUpdate = true;

        if (variant === 'connections' && (particleSystem as any).connections) {
          const connectionGeometry = createConnections(geometry);
          (particleSystem as any).connections.geometry.dispose();
          (particleSystem as any).connections.geometry = connectionGeometry;
        } else if (variant === 'lines') {
          const connectionGeometry = createConnections(geometry);
          particleSystem.geometry.dispose();
          particleSystem.geometry = connectionGeometry;
        }
      }

      if (interactive) {
        camera.position.x += (mouseRef.current.x * 5 - camera.position.x) * 0.02;
        camera.position.y += (-mouseRef.current.y * 5 - camera.position.y) * 0.02;
        camera.lookAt(scene.position);
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleMouseMove = (event: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };

    const handleResize = () => {
      if (!containerRef.current) return;
      const width = container.clientWidth;
      const height = container.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    container.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      container.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);

      geometry.dispose();
      material.dispose();
      if ((particleSystem as any).connections) {
        (particleSystem as any).connections.geometry.dispose();
      }
      renderer.dispose();
      container.removeChild(renderer.domElement);
    };
  }, [particleCount, color, size, speed, interactive, variant, geometry, material]);

  return (
    <div
      ref={containerRef}
      className={cn(
        'fixed inset-0 -z-10 overflow-hidden pointer-events-none',
        className
      )}
      aria-hidden="true"
    />
  );
};

export default ParticleBackground;