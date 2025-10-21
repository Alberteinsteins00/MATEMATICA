function testVideoLoading(videoKey) {
    const video = document.createElement('video');
    video.src = 'videos/libras/' + LibrasManager.signs[videoKey];
    
    video.onloadeddata = () => {
        console.log(`✓ Vídeo ${videoKey} carregado com sucesso`);
        console.log(`  - Duração: ${video.duration.toFixed(1)}s`);
        console.log(`  - Dimensões: ${video.videoWidth}x${video.videoHeight}`);
    };
    
    video.onerror = () => {
        console.error(`✗ Erro ao carregar vídeo ${videoKey}`);
        console.error(`  - Caminho: ${video.src}`);
        console.error(`  - Erro: ${video.error.message}`);
    };
}

// Função para testar todos os vídeos
function testAllVideos() {
    console.log('Iniciando teste de carregamento de vídeos...');
    
    // Testa números
    for (let i = 0; i < 10; i++) {
        testVideoLoading(`num_${i}`);
    }
    
    // Testa operadores
    ['plus', 'minus', 'multiply', 'divide', 'equals'].forEach(op => {
        testVideoLoading(op);
    });
    
    // Testa vídeos especiais
    ['correct', 'step_1', 'step_2', 'step_3'].forEach(special => {
        testVideoLoading(special);
    });
}