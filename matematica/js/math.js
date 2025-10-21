class MathChallenges {
    static operators = ['+', '-', '*', '/'];
    static adaptiveSystem = new AdaptiveSystem();
    static currentChallengeStartTime = null;
    
    static generateChallenge() {
        const settings = this.adaptiveSystem.getCurrentSettings();
        const level = settings.difficultyLevel;
        
        if (window.equationManager && scene) {
            window.equationManager.clearEquations();
        } else if (scene) {
            window.equationManager = new EquationManager(scene);
        }
        
        // Gera números com base no nível de dificuldade
        const maxNumber = level * 5; // Aumenta o range de números com o nível
        const num1 = Math.floor(Math.random() * maxNumber);
        const num2 = Math.floor(Math.random() * maxNumber);
        
        // Seleciona operadores disponíveis com base no nível
        let availableOperators = ['+'];
        if (level >= 2) availableOperators.push('-');
        if (level >= 3) availableOperators.push('*');
        if (level >= 4) availableOperators.push('/');
        
        const operator = availableOperators[Math.floor(Math.random() * availableOperators.length)];
        
        let answer, question, explanation;
        
        // Calcula a resposta e cria a explicação
        switch(operator) {
            case '+':
                answer = num1 + num2;
                question = `Quanto é ${num1} + ${num2}?`;
                explanation = this.createDetailedExplanation('soma', num1, num2);
                break;
            case '-':
                if (num1 < num2) {
                    return this.generateChallenge();
                }
                answer = num1 - num2;
                question = `Quanto é ${num1} - ${num2}?`;
                explanation = this.createDetailedExplanation('subtração', num1, num2);
                break;
            case '*':
                answer = num1 * num2;
                question = `Quanto é ${num1} × ${num2}?`;
                explanation = this.createDetailedExplanation('multiplicação', num1, num2);
                break;
            case '/':
                if (num2 === 0 || num1 % num2 !== 0) {
                    return this.generateChallenge();
                }
                answer = num1 / num2;
                question = `Quanto é ${num1} ÷ ${num2}?`;
                explanation = this.createDetailedExplanation('divisão', num1, num2);
                break;
        }
        
        this.currentChallengeStartTime = Date.now();
        
        // Cria a equação visual em 3D
        if (window.equationManager) {
            console.log('MathChallenges: solicitando criação de equação 3D', num1, operator, num2);
            window.equationManager.createEquation(num1, operator, num2);
        } else {
            console.log('MathChallenges: equationManager não disponível');
        }

        return {
            numbers: [num1, num2],
            operator: operator,
            answer: answer,
            question: question,
            explanation: explanation,
            signKey: LibrasManager.getSignKeyForNumber(num1),
            checkAnswer: (userAnswer) => {
                const responseTime = Date.now() - this.currentChallengeStartTime;
                const isCorrect = userAnswer === answer;
                this.adaptiveSystem.recordResponse(isCorrect, responseTime);
                return isCorrect;
            }
        };
    }
    
    static createDetailedExplanation(operation, num1, num2) {
        let explanation = '';
        
        switch(operation) {
            case 'soma':
                explanation = `Vamos somar ${num1} e ${num2}:\n`;
                explanation += `1. Comece com ${num1}\n`;
                explanation += `2. Conte mais ${num2}\n`;
                explanation += `3. ${num1} + ${num2} = ${num1 + num2}`;
                break;
                
            case 'subtração':
                explanation = `Vamos subtrair ${num2} de ${num1}:\n`;
                explanation += `1. Comece com ${num1}\n`;
                explanation += `2. Conte ${num2} para trás\n`;
                explanation += `3. ${num1} - ${num2} = ${num1 - num2}`;
                break;
                
            case 'multiplicação':
                explanation = `Vamos multiplicar ${num1} por ${num2}:\n`;
                explanation += `1. Pense em ${num2} grupos de ${num1}\n`;
                explanation += `2. Some: ${Array(num2).fill(num1).join(' + ')}\n`;
                explanation += `3. ${num1} × ${num2} = ${num1 * num2}`;
                break;
                
            case 'divisão':
                explanation = `Vamos dividir ${num1} por ${num2}:\n`;
                explanation += `1. Divida ${num1} em ${num2} grupos iguais\n`;
                explanation += `2. Conte quantos tem em cada grupo\n`;
                explanation += `3. ${num1} ÷ ${num2} = ${num1 / num2}`;
                break;
        }
        
        return explanation;
    }
    
    static async showExplanation(text) {
        // Obtém a operação e números do desafio atual
        const operation = this.currentChallengeStartTime ? text.split('\n')[0].split(' ')[1] : 'soma';
        const numbers = text.match(/\d+/g).map(Number);
        
        // Mostra explicação sincronizada em Libras
        await LibrasManager.showExplanationSteps(operation, numbers[0], numbers[1]);
    }
}