<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Agujero Negro Épico</title>
    <style>
        /* Reseteamos los márgenes y ponemos el fondo del espacio (negro puro) */
        body { margin: 0; overflow: hidden; background-color: #000; }
        canvas { display: block; }
    </style>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
</head>
<body>
    <script>
        // 1. CONFIGURACIÓN DEL UNIVERSO
        const scene = new THREE.Scene();
        // Colocamos la cámara ligeramente por encima del ecuador para lograr ese ángulo épico de la foto
        const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(0, 2, 12); 
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        document.body.appendChild(renderer.domElement);

        // 2. EL HORIZONTE DE SUCESOS (El vacío central)
        const eventHorizonGeo = new THREE.SphereGeometry(2.2, 64, 64);
        const eventHorizonMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const eventHorizon = new THREE.Mesh(eventHorizonGeo, eventHorizonMat);
        scene.add(eventHorizon);

        // 3. EL DISCO DE ACRECIÓN (El enjambre de luz)
        const particleCount = 50000; // 50,000 partículas para una densidad brutal
        const particlesGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);

        // Aquí guardaremos la información orbital de cada partícula
        const particleData = [];

        // Paleta estricta basada en tu imagen
        const colorCore = new THREE.Color(0xffffff);  // Blanco quemado
        const colorMid = new THREE.Color(0xfceabb);   // Dorado luminoso
        const colorOuter = new THREE.Color(0x8a3b00); // Naranja rojizo / Marrón
        const colorFade = new THREE.Color(0x1a0b00);  // Marrón casi negro

        for (let i = 0; i < particleCount; i++) {
            // Distribución: muchas más partículas cerca del centro que en los bordes
            const radius = 2.3 + Math.pow(Math.random(), 1.8) * 9; 
            const angle = Math.random() * Math.PI * 2;
            
            // Grosor del disco: más gordo en los bordes, muy fino en el centro
            const thickness = (radius - 2.3) * 0.15;
            const yOffset = (Math.random() - 0.5) * thickness;

            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = yOffset;
            positions[i * 3 + 2] = Math.sin(angle) * radius;

            // Transición de colores según la distancia al centro
            const mixedColor = new THREE.Color();
            if (radius < 3.5) {
                mixedColor.lerpColors(colorCore, colorMid, (radius - 2.3) / 1.2);
            } else if (radius < 6.5) {
                mixedColor.lerpColors(colorMid, colorOuter, (radius - 3.5) / 3.0);
            } else {
                mixedColor.lerpColors(colorOuter, colorFade, (radius - 6.5) / 4.8);
            }

            colors[i * 3] = mixedColor.r;
            colors[i * 3 + 1] = mixedColor.g;
            colors[i * 3 + 2] = mixedColor.b;

            // Velocidad orbital (física real simplificada)
            const speed = 0.015 / Math.sqrt(radius);

            particleData.push({
                radius: radius,
                angle: angle,
                speed: speed
            });
        }

        particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        // Truco pro: Crear una textura de brillo procedural en memoria (evita cargar imágenes externas)
        const canvasGlow = document.createElement('canvas');
        canvasGlow.width = 32;
        canvasGlow.height = 32;
        const ctx = canvasGlow.getContext('2d');
        const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
        gradient.addColorStop(0, 'rgba(255,255,255,1)');
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 32, 32);
        const particleTexture = new THREE.CanvasTexture(canvasGlow);

        // Material brillante de las partículas
        const particlesMat = new THREE.PointsMaterial({
            size: 0.08,
            vertexColors: true,
            map: particleTexture,
            blending: THREE.AdditiveBlending, // Esto suma la luz para que brille intensamente
            transparent: true,
            depthWrite: false, // Evita que partículas oscuras tapen a las brillantes
            opacity: 0.8
        });

        const accretionDisk = new THREE.Points(particlesGeo, particlesMat);
        scene.add(accretionDisk);

        // 4. ANIMACIÓN LENTA Y POR SIEMPRE
        function animate() {
            requestAnimationFrame(animate);

            // Obtenemos el array directo de posiciones para máximo rendimiento
            const posArray = accretionDisk.geometry.attributes.position.array;

            for (let i = 0; i < particleCount; i++) {
                const data = particleData[i];
                // El giro sin fin
                data.angle -= data.speed;

                // Actualizar X y Z (Y se mantiene para la profundidad)
                posArray[i * 3] = Math.cos(data.angle) * data.radius;
                posArray[i * 3 + 2] = Math.sin(data.angle) * data.radius;
            }

            // Notificar a la GPU que recalcule
            accretionDisk.geometry.attributes.position.needsUpdate = true;

            // Render final
            renderer.render(scene, camera);
        }

        // Auto-ajustar si cambian el tamaño de la pantalla
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // ¡Que empiece la magia!
        animate();
    </script>
</body>
</html>