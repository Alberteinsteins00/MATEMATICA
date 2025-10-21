let scene, camera, renderer, raycaster, mouse;
let numbers = [];
let keypadNumbers = [];
let currentChallenge = null;
let points = 0;
let selectedAnswer = '';
let hoveredButton = null;

function init() {
    // Configuração da cena Three.js com fundo gradiente
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ 
        antialias: true,
        alpha: true
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('game-container').appendChild(renderer.domElement);
    
    // Adiciona fundo gradiente
    const backgroundColor = new THREE.Color(0x1a237e);
    const topColor = new THREE.Color(0x0d47a1);
    scene.background = new THREE.Color(backgroundColor);
    scene.fog = new THREE.Fog(backgroundColor, 15, 30);
    
    // Sistema de iluminação avançado
    // Luz ambiente suave
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);
    
    // Luz principal direcional com sombras
    const mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(5, 10, 7);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 50;
    mainLight.shadow.camera.left = -10;
    mainLight.shadow.camera.right = 10;
    mainLight.shadow.camera.top = 10;
    mainLight.shadow.camera.bottom = -10;
    scene.add(mainLight);
    
    // Luz de preenchimento suave
    const fillLight = new THREE.DirectionalLight(0x7070ff, 0.5);
    fillLight.position.set(-5, 5, -5);
    scene.add(fillLight);
    
    // Luzes de destaque para botões
    const spotLight1 = new THREE.SpotLight(0x4fc3f7, 0.8);
    spotLight1.position.set(0, 10, 0);
    spotLight1.angle = Math.PI / 4;
    spotLight1.penumbra = 0.3;
    spotLight1.castShadow = true;
    scene.add(spotLight1);
    
    // Plano de fundo reflexivo
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a0a0a,
        metalness: 0.8,
        roughness: 0.1,
        envMapIntensity: 0.5
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -10;
    ground.receiveShadow = true;
    scene.add(ground);
    
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    
    // Posiciona a câmera
    camera.position.z = 15;
    
    // Cria o teclado 3D
    createNumberPad();
    
    // Adiciona eventos de mouse
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onMouseClick);
    
    // Cria gerenciador de equações e aguarda fonte carregada antes de iniciar desafios
    window.equationManager = new EquationManager(scene);
    const waitForFont = setInterval(() => {
        if (window.equationManager && window.equationManager.font) {
            clearInterval(waitForFont);
            // Inicia o primeiro desafio somente quando a fonte estiver pronta
            createNewChallenge();
        }
    }, 100);

    // Inicia a animação
    animate();
}

function createNewChallenge() {
    // Limpa números anteriores
    numbers.forEach(number => scene.remove(number));
    numbers = [];

    // Gera novo desafio
    currentChallenge = MathChallenges.generateChallenge();

    // Atualiza referência global para o challenge (usado por outros módulos)
    window.currentChallenge = currentChallenge;

    // Mostra explicação (usando MathChallenges.showExplanation adaptado)
    MathChallenges.showExplanation(currentChallenge.explanation);

    // Carrega vídeo em Libras correspondente
    LibrasManager.loadSignVideo(currentChallenge.signKey);

    // Usa EquationManager para exibir a equação em 3D (fonte deve estar pronta)
    if (window.equationManager && window.equationManager.font) {
        window.equationManager.createEquation(currentChallenge.numbers[0], currentChallenge.operator, currentChallenge.numbers[1]);
    }
}

function createNumber3D(value, x, y, z, isKeypad = false) {
    // Geometria mais detalhada para os botões
    const boxGeometry = new THREE.BoxGeometry(2, 2, 0.5, 2, 2, 2);
    
    // Material avançado para os botões
    const boxMaterial = new THREE.MeshStandardMaterial({ 
        color: isKeypad ? 0x2196F3 : 0x4CAF50,
        metalness: 0.5,
        roughness: 0.2,
        transparent: true,
        opacity: 0.95,
        envMapIntensity: 1.0
    });
    
    // Cria o cubo com chanfros
    const numberBox = new THREE.Mesh(boxGeometry, boxMaterial);
    numberBox.position.set(x, y, z);
    
    // Adiciona propriedades de sombra
    numberBox.castShadow = true;
    numberBox.receiveShadow = true;
    
    // Adiciona efeito de brilho
    const glowMaterial = new THREE.ShaderMaterial({
        uniforms: {
            color: { value: new THREE.Color(0x4fc3f7) },
            viewVector: { value: camera.position }
        },
        vertexShader: `
            uniform vec3 viewVector;
            varying vec3 vNormal;
            varying vec3 vViewVector;
            
            void main() {
                vNormal = normalize(normalMatrix * normal);
                vViewVector = normalize(viewVector - (modelMatrix * vec4(position, 1.0)).xyz);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 color;
            varying vec3 vNormal;
            varying vec3 vViewVector;
            
            void main() {
                float intensity = pow(0.7 - dot(vNormal, vViewVector), 2.0);
                gl_FragColor = vec4(color, intensity);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending
    });
    
    // Adiciona o texto do número
    const loader = new THREE.FontLoader();
    loader.load('https://threejs.org/examples/fonts/helvetiker_regular.typeface.json', function (font) {
        const textGeometry = new THREE.TextGeometry(value.toString(), {
            font: font,
            size: 1,
            height: 0.1
        });
        const textMaterial = new THREE.MeshPhongMaterial({ color: 0xffffff });
        const textMesh = new THREE.Mesh(textGeometry, textMaterial);
        
        // Centraliza o texto no cubo
        textGeometry.computeBoundingBox();
        const textWidth = textGeometry.boundingBox.max.x - textGeometry.boundingBox.min.x;
        const textHeight = textGeometry.boundingBox.max.y - textGeometry.boundingBox.min.y;
        
        textMesh.position.set(
            x - textWidth / 2,
            y - textHeight / 2,
            z + 0.3
        );
        
        scene.add(textMesh);
        if (!isKeypad) {
            numbers.push(textMesh);
        }
    });
    
    if (isKeypad) {
        numberBox.userData = { 
            isButton: true,
            value: value.toString()
        };
        keypadNumbers.push(numberBox);
    } else {
        numbers.push(numberBox);
    }
    
    scene.add(numberBox);
    return numberBox;
}

function createNumberPad() {
    // Limpa teclado anterior
    keypadNumbers.forEach(num => scene.remove(num));
    keypadNumbers = [];
    
    // Cria grade 3x4 de números
    const spacing = 2.5;
    const startX = -2.5;
    const startY = -8;
    
    // Números 1-9
    for (let i = 0; i < 9; i++) {
        const x = startX + (i % 3) * spacing;
        const y = startY + Math.floor(i / 3) * spacing;
        createNumber3D(i + 1, x, y, 0, true);
    }
    
    // Número 0 e botões especiais
    createNumber3D(0, startX + spacing, startY - spacing, 0, true);
    
    // Botão de apagar (⌫)
    const backspace = createNumber3D('⌫', startX, startY - spacing, 0, true);
    backspace.userData.isBackspace = true;
    
    // Botão de confirmar (✓)
    const submit = createNumber3D('✓', startX + spacing * 2, startY - spacing, 0, true);
    submit.userData.isSubmit = true;
}

function onMouseMove(event) {
    // Calcula posição do mouse
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    
    // Atualiza raycaster
    raycaster.setFromCamera(mouse, camera);
    
    // Verifica interseção com botões
    const intersects = raycaster.intersectObjects(keypadNumbers);
    
    // Reseta cor do botão anteriormente destacado
    if (hoveredButton) {
        hoveredButton.material.color.setHex(0x2196F3);
    }
    
    // Destaca novo botão
    if (intersects.length > 0) {
        hoveredButton = intersects[0].object;
        hoveredButton.material.color.setHex(0x64B5F6);
    } else {
        hoveredButton = null;
    }
}

function onMouseClick() {
    if (hoveredButton) {
        const value = hoveredButton.userData.value;
        
        if (hoveredButton.userData.isBackspace) {
            selectedAnswer = selectedAnswer.slice(0, -1);
        } else if (hoveredButton.userData.isSubmit) {
            checkAnswer(parseInt(selectedAnswer));
            selectedAnswer = '';
        } else if (selectedAnswer.length < 5) {
            selectedAnswer += value;
        }
        
        // Atualiza display da resposta
        updateAnswerDisplay();
    }
}

function updateAnswerDisplay() {
    // Atualiza o display HTML (mais confiável que recriar texto 3D frequentemente)
    const currentAnswerEl = document.getElementById('current-answer');
    if (currentAnswerEl) currentAnswerEl.textContent = selectedAnswer || '_';
}

function animate() {
    requestAnimationFrame(animate);
    
    const time = Date.now() * 0.001; // Tempo para animações
    
    // Animação suave dos números do desafio com rotação e flutuação
    numbers.forEach((number, index) => {
        number.rotation.y = Math.sin(time + index) * 0.2;
        number.position.y += Math.sin(time * 2 + index) * 0.002;
        
        // Efeito de pulso no material
        if (number.material) {
            number.material.emissiveIntensity = 0.5 + Math.sin(time * 3) * 0.2;
        }
    });
    
    // Animação suave do teclado com efeitos
    keypadNumbers.forEach((number, index) => {
        // Movimento de flutuação personalizado
        const floatY = Math.sin(time * 2 + index) * 0.1;
        const targetY = number.userData.originalY || number.position.y;
        number.position.y = targetY + floatY;
        
        // Rotação suave
        number.rotation.x = Math.sin(time + index) * 0.05;
        number.rotation.z = Math.cos(time + index) * 0.05;
        
        // Efeito de brilho pulsante
        if (number.userData.isHovered) {
            const glowIntensity = 0.5 + Math.sin(time * 5) * 0.2;
            number.material.emissive.setRGB(glowIntensity, glowIntensity, glowIntensity);
        }
    });
    
    // Atualiza efeitos de iluminação
    const spotLights = scene.children.filter(child => child instanceof THREE.SpotLight);
    spotLights.forEach((light, index) => {
        light.position.x = Math.sin(time + index) * 5;
        light.intensity = 0.5 + Math.sin(time * 2 + index) * 0.2;
    });
    // Anima equações (se existir gerenciador)
    if (window.equationManager && typeof window.equationManager.animate === 'function') {
        window.equationManager.animate(time);
    }

    renderer.render(scene, camera);
}

function checkAnswer(answer) {
    if (!currentChallenge) return false;

    // Avalia resposta UMA vez (evita efeitos colaterais duplos)
    const isCorrect = currentChallenge.checkAnswer(answer);

    if (isCorrect) {
        // Efeito de sucesso com animação elaborada
        const successAnimation = (progress) => {
            keypadNumbers.forEach((num, index) => {
                // Cor pulsa do azul para verde
                const color = new THREE.Color();
                color.setHSL(0.3 + Math.sin(progress * Math.PI) * 0.1, 1, 0.5);
                num.material.color = color;
                
                // Escala pulsa
                const scale = 1 + Math.sin(progress * Math.PI) * 0.2;
                num.scale.set(scale, scale, scale);
                
                // Rotação celebratória
                num.rotation.y = progress * Math.PI * 2;
                
                // Efeito de brilho
                num.material.emissiveIntensity = Math.sin(progress * Math.PI);
            });
        };
        
        // Executa a animação
        let progress = 0;
        const animateSuccess = () => {
            if (progress < 1) {
                progress += 0.02;
                successAnimation(progress);
                requestAnimationFrame(animateSuccess);
            } else {
                // Reseta as transformações
                keypadNumbers.forEach(num => {
                    num.material.color.setHex(0x2196F3);
                    num.scale.set(1, 1, 1);
                    num.material.emissiveIntensity = 0;
                });
                createNewChallenge();
            }
        };
        
    points += 10;
    document.getElementById('points').textContent = points;
    animateSuccess();

        // Colorir resposta 3D de verde
        if (window.latestAnswerMesh) {
            const mat = window.latestAnswerMesh.material;
            let prog = 0;
            const anim = () => {
                if (prog < 1) {
                    prog += 0.05;
                    mat.color.lerp(new THREE.Color(0x4CAF50), prog);
                    mat.emissive.lerp(new THREE.Color(0x2e7d32), prog);
                    requestAnimationFrame(anim);
                }
            };
            anim();
        }
        
        // Adiciona partículas de celebração
        createSuccessParticles();
        
    } else {
        // Efeito de erro com animação de shake
        const errorAnimation = (progress) => {
            keypadNumbers.forEach((num, index) => {
                // Cor pulsa para vermelho
                const color = new THREE.Color();
                color.setHSL(0, 1, 0.4 + Math.sin(progress * Math.PI * 4) * 0.2);
                num.material.color = color;
                
                // Efeito de shake
                num.position.x += Math.sin(progress * Math.PI * 8) * 0.1;
                
                // Efeito de vibração
                num.rotation.z = Math.sin(progress * Math.PI * 8) * 0.1;
            });
        };
        
        // Executa a animação de erro
        let progress = 0;
        const animateError = () => {
            if (progress < 1) {
                progress += 0.05;
                errorAnimation(progress);
                requestAnimationFrame(animateError);
            } else {
                // Reseta as transformações
                keypadNumbers.forEach(num => {
                    num.material.color.setHex(0x2196F3);
                    num.position.x = num.userData.originalX;
                    num.rotation.z = 0;
                });
            }
        };
        animateError();
        // Colorir resposta 3D de vermelho
        if (window.latestAnswerMesh) {
            const mat = window.latestAnswerMesh.material;
            let prog = 0;
            const anim = () => {
                if (prog < 1) {
                    prog += 0.08;
                    mat.color.lerp(new THREE.Color(0xf44336), prog);
                    mat.emissive.lerp(new THREE.Color(0x8e0000), prog);
                    requestAnimationFrame(anim);
                }
            };
            anim();
        }
    }
    return isCorrect;
}

// Cria/mostra a resposta do jogador em 3D
function show3DAnswer(answerText) {
    // Remove resposta 3D anterior
    if (window.latestAnswerMesh) {
        scene.remove(window.latestAnswerMesh);
        window.latestAnswerMesh.geometry.dispose();
        if (window.latestAnswerMesh.material.map) window.latestAnswerMesh.material.map.dispose();
        window.latestAnswerMesh.material.dispose();
        window.latestAnswerMesh = null;
    }

    const create = (font) => {
        const textGeometry = new THREE.TextGeometry(answerText.toString(), {
            font: font,
            size: 1.2,
            height: 0.15,
            curveSegments: 8
        });

        const material = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            metalness: 0.3,
            roughness: 0.3,
            emissive: 0x000000
        });

        const mesh = new THREE.Mesh(textGeometry, material);
        textGeometry.computeBoundingBox();
        const width = textGeometry.boundingBox.max.x - textGeometry.boundingBox.min.x;
        // Posiciona próximo à equação (à direita)
        mesh.position.set(4 - width / 2, 5, 0.5);
        mesh.castShadow = true;
        scene.add(mesh);
        window.latestAnswerMesh = mesh;
        return mesh;
    };

    // Usa fonte do EquationManager se disponível
    if (window.equationManager && window.equationManager.font) {
        return create(window.equationManager.font);
    }

    // Se fonte não disponível ainda, tenta carregar diretamente e cria depois
    const fontLoader = new THREE.FontLoader();
    fontLoader.load('https://threejs.org/examples/fonts/helvetiker_regular.typeface.json', (font) => {
        create(font);
    });
}

// Exporta para ser chamada por AnswerManager
window.show3DAnswer = show3DAnswer;

// Exporta funções globais para outros módulos (ex: AnswerManager)
window.checkAnswer = checkAnswer;
window.createNewChallenge = createNewChallenge;

function createSuccessParticles() {
    const particleCount = 100;
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];
    
    for (let i = 0; i < particleCount; i++) {
        positions.push(
            Math.random() * 20 - 10,
            Math.random() * 20 - 10,
            Math.random() * 20 - 10
        );
        
        colors.push(
            Math.random(),
            Math.random(),
            Math.random()
        );
    }
    
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
        size: 0.2,
        vertexColors: true,
        transparent: true
    });
    
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    
    // Anima as partículas
    const animateParticles = () => {
        particles.rotation.y += 0.01;
        particles.material.opacity -= 0.02;
        
        if (particles.material.opacity > 0) {
            requestAnimationFrame(animateParticles);
        } else {
            scene.remove(particles);
        }
    };
    
    animateParticles();
}

// Listener para redimensionamento da janela
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Inicializa o jogo quando a página carregar
window.addEventListener('load', init);