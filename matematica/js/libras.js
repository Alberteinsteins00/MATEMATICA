class LibrasManager {
    static videoElement = document.getElementById('libras-video');
    static videoPath = 'videos/libras/';
    static currentVideo = null;
    
    static signs = {
        'num_0': '0.mp4',
        'num_1': '1.mp4',
        'num_2': '2.mp4',
        'num_3': '3.mp4',
        'num_4': '4.mp4',
        'num_5': '5.mp4',
        'num_6': '6.mp4',
        'num_7': '7.mp4',
        'num_8': '8.mp4',
        'num_9': '9.mp4',
        'plus': 'mais.mp4',
        'minus': 'menos.mp4',
        'multiply': 'multiplicar.mp4',
        'divide': 'dividir.mp4',
        'equals': 'igual.mp4',
        'correct': 'parabens.mp4',
        'step_1': 'passo1.mp4',
        'step_2': 'passo2.mp4',
        'step_3': 'passo3.mp4'
    };
    
    static async loadSignVideo(signKey) {
        if (this.signs[signKey]) {
            // Para o vídeo atual se existir
            this.stopCurrentVideo();

            const video = document.createElement('video');
            video.src = this.videoPath + this.signs[signKey];
            video.autoplay = false;
            video.loop = false;
            video.muted = true;
            
            // Limpa o container anterior
            this.videoElement.innerHTML = '';
            this.videoElement.appendChild(video);
            this.currentVideo = video;

            // Retorna uma promessa que resolve quando o vídeo terminar
            return new Promise((resolve) => {
                video.onended = resolve;
                video.play();
            });
        }
    }

    static async showExplanationSteps(operation, num1, num2) {
        // Mostra os passos da explicação em Libras sincronizados com o texto
        const steps = this.createExplanationSteps(operation, num1, num2);
        
        for (const step of steps) {
            // Mostra o texto do passo
            document.getElementById('explanation').textContent = step.text;
            document.getElementById('explanation').classList.remove('hidden');
            
            // Mostra o vídeo em Libras correspondente
            await this.loadSignVideo(step.signKey);
            
            // Espera um momento entre os passos
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }

    static createExplanationSteps(operation, num1, num2) {
        const steps = [];
        
        switch(operation) {
            case 'soma':
                steps.push(
                    { text: `1. Comece com ${num1}`, signKey: 'step_1' },
                    { text: `2. Conte mais ${num2}`, signKey: 'step_2' },
                    { text: `3. ${num1} + ${num2} = ${num1 + num2}`, signKey: 'step_3' }
                );
                break;
            case 'subtração':
                steps.push(
                    { text: `1. Comece com ${num1}`, signKey: 'step_1' },
                    { text: `2. Conte ${num2} para trás`, signKey: 'step_2' },
                    { text: `3. ${num1} - ${num2} = ${num1 - num2}`, signKey: 'step_3' }
                );
                break;
            // ... casos similares para multiplicação e divisão
        }
        
        return steps;
    }

    static showCongratulations() {
        this.loadSignVideo('correct');
        this.currentVideo.loop = true; // Sinal de parabéns em loop
    }

    static stopCurrentVideo() {
        if (this.currentVideo) {
            this.currentVideo.pause();
            this.currentVideo.currentTime = 0;
        }
    }
    
    static getSignKeyForNumber(number) {
        return `num_${number}`;
    }
    
    static getSignKeyForOperator(operator) {
        const operatorMap = {
            '+': 'plus',
            '-': 'minus',
            '*': 'multiply',
            '/': 'divide',
            '=': 'equals'
        };
        return operatorMap[operator];
    }
}