class AdaptiveSystem {
    constructor() {
        this.playerStats = {
            correctAnswers: 0,
            wrongAnswers: 0,
            averageResponseTime: 0,
            totalResponses: 0,
            difficultyLevel: 1,
            timeoutDuration: 20000, // 20 segundos iniciais
            explanationDuration: 8000 // 8 segundos iniciais
        };
        
        // Histórico de respostas para análise
        this.responseHistory = [];
    }
    
    // Registra uma nova resposta do jogador
    recordResponse(isCorrect, responseTime) {
        this.responseHistory.push({
            isCorrect,
            responseTime,
            timestamp: Date.now()
        });
        
        if (isCorrect) {
            this.playerStats.correctAnswers++;
        } else {
            this.playerStats.wrongAnswers++;
        }
        
        this.playerStats.totalResponses++;
        this.updateAverageResponseTime(responseTime);
        this.adjustDifficulty();
        this.adjustTiming();
    }
    
    // Atualiza o tempo médio de resposta
    updateAverageResponseTime(newTime) {
        const oldAverage = this.playerStats.averageResponseTime;
        const totalResponses = this.playerStats.totalResponses;
        
        this.playerStats.averageResponseTime = 
            (oldAverage * (totalResponses - 1) + newTime) / totalResponses;
    }
    
    // Ajusta a dificuldade com base no desempenho
    adjustDifficulty() {
        const successRate = this.calculateSuccessRate();
        
        if (successRate > 0.8 && this.playerStats.totalResponses >= 5) {
            this.playerStats.difficultyLevel = Math.min(5, this.playerStats.difficultyLevel + 1);
        } else if (successRate < 0.4 && this.playerStats.totalResponses >= 3) {
            this.playerStats.difficultyLevel = Math.max(1, this.playerStats.difficultyLevel - 1);
        }
    }
    
    // Ajusta os tempos de espera com base no desempenho
    adjustTiming() {
        const successRate = this.calculateSuccessRate();
        const averageTime = this.playerStats.averageResponseTime;
        
        // Ajusta o tempo de explicação
        if (successRate < 0.6 || averageTime > 15000) {
            // Aumenta o tempo de explicação se o jogador está tendo dificuldades
            this.playerStats.explanationDuration = Math.min(12000, this.playerStats.explanationDuration + 1000);
        } else if (successRate > 0.8 && averageTime < 8000) {
            // Diminui o tempo se o jogador está indo bem
            this.playerStats.explanationDuration = Math.max(5000, this.playerStats.explanationDuration - 500);
        }
        
        // Ajusta o tempo limite de resposta
        this.playerStats.timeoutDuration = Math.max(
            15000,
            Math.min(30000, averageTime * 2)
        );
    }
    
    // Calcula a taxa de sucesso do jogador
    calculateSuccessRate() {
        if (this.playerStats.totalResponses === 0) return 0;
        return this.playerStats.correctAnswers / this.playerStats.totalResponses;
    }
    
    // Retorna as configurações atuais
    getCurrentSettings() {
        return {
            difficultyLevel: this.playerStats.difficultyLevel,
            explanationDuration: this.playerStats.explanationDuration,
            timeoutDuration: this.playerStats.timeoutDuration
        };
    }
    
    // Verifica se o jogador precisa de ajuda extra
    needsExtraHelp() {
        const recentResponses = this.responseHistory.slice(-3);
        const allWrong = recentResponses.length === 3 && 
                        recentResponses.every(r => !r.isCorrect);
        return allWrong;
    }
}