class AnswerManager {
    constructor() {
        this.currentAnswer = '';
        this.maxLength = 5;
        this.answerDisplay = document.getElementById('current-answer');
        this.setupEventListeners();
        this.setupGestureRecognition();
    }

    setupEventListeners() {
        // Configurar teclado numérico virtual
        document.querySelectorAll('.num-btn').forEach(button => {
            button.addEventListener('click', () => this.addDigit(button.textContent));
        });

        // Configurar botão de apagar
        document.getElementById('backspace-btn').addEventListener('click', () => this.backspace());

        // Configurar botão de enviar
        document.getElementById('submit-btn').addEventListener('click', () => this.submitAnswer());

        // Configurar teclado físico
        document.addEventListener('keydown', (e) => {
            if (e.key >= '0' && e.key <= '9' && this.currentAnswer.length < this.maxLength) {
                this.addDigit(e.key);
            } else if (e.key === 'Backspace') {
                this.backspace();
            } else if (e.key === 'Enter') {
                this.submitAnswer();
            }
        });
    }

    setupGestureRecognition() {
        const gestureArea = document.getElementById('gesture-area');
        let startX = 0;
        let startY = 0;

        gestureArea.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        gestureArea.addEventListener('touchmove', (e) => {
            e.preventDefault(); // Previne rolagem durante gestos
        });

        gestureArea.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const deltaX = endX - startX;
            const deltaY = endY - startY;
            
            // Detecta direção do gesto
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                // Gesto horizontal
                if (deltaX > 50) {
                    // Deslize para direita - Confirma resposta
                    this.submitAnswer();
                } else if (deltaX < -50) {
                    // Deslize para esquerda - Apaga último dígito
                    this.backspace();
                }
            } else {
                // Gesto vertical
                if (deltaY < -50) {
                    // Deslize para cima - Incrementa último dígito
                    this.incrementLastDigit();
                } else if (deltaY > 50) {
                    // Deslize para baixo - Decrementa último dígito
                    this.decrementLastDigit();
                }
            }
        });
    }

    addDigit(digit) {
        if (this.currentAnswer.length < this.maxLength) {
            this.currentAnswer += digit;
            this.updateDisplay();
        }
    }

    backspace() {
        this.currentAnswer = this.currentAnswer.slice(0, -1);
        this.updateDisplay();
    }

    incrementLastDigit() {
        if (this.currentAnswer.length > 0) {
            let lastDigit = parseInt(this.currentAnswer.slice(-1));
            lastDigit = (lastDigit + 1) % 10;
            this.currentAnswer = this.currentAnswer.slice(0, -1) + lastDigit;
            this.updateDisplay();
        }
    }

    decrementLastDigit() {
        if (this.currentAnswer.length > 0) {
            let lastDigit = parseInt(this.currentAnswer.slice(-1));
            lastDigit = (lastDigit - 1 + 10) % 10;
            this.currentAnswer = this.currentAnswer.slice(0, -1) + lastDigit;
            this.updateDisplay();
        }
    }

    updateDisplay() {
        this.answerDisplay.textContent = this.currentAnswer || '_';
    }

    async submitAnswer() {
        if (this.currentAnswer) {
            const answer = parseInt(this.currentAnswer);
            
            // Remove o ponto de interrogação
            if (window.equationManager) {
                window.equationManager.clearEquations();
                // Recria a equação sem o ponto de interrogação
                const eq = window.currentChallenge;
                window.equationManager.createEquation(
                    eq.numbers[0], 
                    eq.operator, 
                    eq.numbers[1], 
                    false // false indica para não adicionar ?
                );
            }
            
            // Mostra a resposta do jogador em 3D
            if (typeof window.show3DAnswer === 'function') {
                window.show3DAnswer(this.currentAnswer);
            }

            if (typeof window.checkAnswer === 'function') {
                const isCorrect = window.checkAnswer(answer);
                if (isCorrect) {
                    // Mostra o sinal de parabéns em Libras
                    LibrasManager.showCongratulations();
                    this.showFeedback('Correto! 👏', true);
                    
                    setTimeout(() => {
                        this.clearAnswer();
                        LibrasManager.stopCurrentVideo();
                    }, 2000);
                } else {
                    this.showFeedback('Tente novamente', false);
                    this.clearAnswer();
                }
            } else {
                // Fallback: usa currentChallenge
                if (window.currentChallenge && window.currentChallenge.checkAnswer(answer)) {
                    // Mostra o sinal de parabéns em Libras
                    LibrasManager.showCongratulations();
                    this.showFeedback('Correto! 👏', true);
                    
                    setTimeout(() => {
                        this.clearAnswer();
                        LibrasManager.stopCurrentVideo();
                        if (typeof window.createNewChallenge === 'function') {
                            window.createNewChallenge();
                        }
                    }, 2000);
                } else {
                    this.showFeedback('Tente novamente', false);
                    this.clearAnswer();
                }
            }
        }
    }

    clearAnswer() {
        this.currentAnswer = '';
        this.updateDisplay();
    }

    showFeedback(message, isCorrect) {
        const feedback = document.getElementById('gesture-feedback');
        feedback.textContent = message;
        feedback.style.color = isCorrect ? '#4CAF50' : '#f44336';
        
        setTimeout(() => {
            feedback.textContent = '';
        }, 2000);
    }
}