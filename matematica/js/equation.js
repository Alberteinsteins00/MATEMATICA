class EquationManager {
    constructor(scene) {
        this.scene = scene;
        this.equations = [];
        this.font = null;
        this.loadFont();
    }

    loadFont() {
        const fontLoader = new THREE.FontLoader();
        fontLoader.load('https://threejs.org/examples/fonts/helvetiker_regular.typeface.json', 
            (font) => {
                this.font = font;
                console.log('EquationManager: fonte carregada com sucesso');
            },
            (progress) => {
                console.log('Carregando fonte:', (progress.loaded / progress.total * 100) + '%');
            },
            (error) => {
                console.error('Erro ao carregar fonte:', error);
            }
        );
    }

    createEquation(num1, operator, num2, showQuestion = true) {
        if (!this.font) {
            console.error('EquationManager.createEquation: fonte não carregada ainda');
            return;
        }

        // Remove equações anteriores
        this.clearEquations();

        // Cria texto da equação
        const equation = `${num1} ${operator} ${num2} = ${showQuestion ? '?' : ''}`;
        
        // Cria geometria do texto
        const textGeometry = new THREE.TextGeometry(equation, {
            font: this.font,
            size: 1.5,
            height: 0.2,
            curveSegments: 12,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.02,
            bevelOffset: 0,
            bevelSegments: 5
        });

        // Material com efeito brilhante
        const textMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            specular: 0x666666,
            shininess: 30,
            emissive: 0x444444
        });

        const textMesh = new THREE.Mesh(textGeometry, textMaterial);
        textMesh.castShadow = true;

        // Centraliza o texto
        textGeometry.computeBoundingBox();
        const centerOffset = -0.5 * (
            textGeometry.boundingBox.max.x - textGeometry.boundingBox.min.x
        );
        textMesh.position.set(centerOffset, 5, 0);

        // Adiciona à cena e à lista de equações
    this.scene.add(textMesh);
    this.equations.push(textMesh);
    console.log('EquationManager: equação criada ->', `${num1} ${operator} ${num2} = ?`);

        // Adiciona efeito de brilho
        const glowMaterial = new THREE.ShaderMaterial({
            uniforms: {
                c: { type: "f", value: 0.1 },
                p: { type: "f", value: 4.0 },
                glowColor: { type: "c", value: new THREE.Color(0x00ff00) },
                viewVector: { type: "v3", value: new THREE.Vector3(0, 0, 20) }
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
                uniform vec3 glowColor;
                uniform float c;
                uniform float p;
                varying vec3 vNormal;
                varying vec3 vViewVector;
                
                void main() {
                    float intensity = pow(c - dot(vNormal, vViewVector), p);
                    gl_FragColor = vec4(glowColor, intensity);
                }
            `,
            side: THREE.FrontSide,
            blending: THREE.AdditiveBlending,
            transparent: true
        });

        const glowMesh = new THREE.Mesh(textGeometry.clone(), glowMaterial);
        glowMesh.position.copy(textMesh.position);
        this.scene.add(glowMesh);
        this.equations.push(glowMesh);
    }

    clearEquations() {
        this.equations.forEach(eq => {
            this.scene.remove(eq);
        });
        this.equations = [];
    }

    animate(time) {
        this.equations.forEach((eq, index) => {
            // Animação suave de flutuação
            eq.position.y = 5 + Math.sin(time * 2 + index) * 0.1;
            // Rotação suave
            eq.rotation.y = Math.sin(time + index) * 0.05;
        });
    }
}