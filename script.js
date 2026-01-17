// Variáveis globais
let display = document.getElementById('display');
let expressao = '';
let historico = JSON.parse(localStorage.getItem('historico')) || [];
let novaOperacao = false;

// Inicializar histórico na página
carregarHistorico();

// Adicionar número ao display
function adicionarNumero(numero) {
    if (novaOperacao && numero !== '.') {
        expressao = numero;
        novaOperacao = false;
    } else {
        expressao += numero;
    }
    atualizarDisplay();
}

// Adicionar operador
function adicionarOperador(operador) {
    if (expressao === '' && operador !== '-') return;
    
    // Se o último caractere é um operador, substituir
    const ultimoChar = expressao.slice(-1);
    if (['+', '-', '*', '/'].includes(ultimoChar) && ultimoChar !== '-') {
        expressao = expressao.slice(0, -1) + operador;
    } else if (ultimoChar === '-' && ['+', '*', '/'].includes(operador)) {
        expressao = expressao.slice(0, -1) + operador;
    } else {
        expressao += operador;
    }
    
    novaOperacao = false;
    atualizarDisplay();
}

// Adicionar parênteses
function adicionarParentese(parentese) {
    expressao += parentese;
    atualizarDisplay();
}

// Inserir funções científicas
function inserirFuncao(funcao) {
    if (novaOperacao) {
        expressao = '';
        novaOperacao = false;
    }

    switch (funcao) {
        case 'sin':
            expressao += 'Math.sin(';
            break;
        case 'cos':
            expressao += 'Math.cos(';
            break;
        case 'tan':
            expressao += 'Math.tan(';
            break;
        case 'log':
            expressao += 'Math.log10(';
            break;
        case 'ln':
            expressao += 'Math.log(';
            break;
        case 'sqrt':
            expressao += 'Math.sqrt(';
            break;
        case 'pow2':
            if (expressao) {
                expressao = '(' + expressao + ')**2';
            }
            break;
        case 'pow3':
            if (expressao) {
                expressao = '(' + expressao + ')**3';
            }
            break;
        case 'powN':
            expressao += '**';
            break;
        case 'fact':
            if (expressao) {
                expressao = fatorial(parseFloat(expressao)).toString();
            }
            break;
        case '1/x':
            if (expressao) {
                expressao = '1/(' + expressao + ')';
            }
            break;
        case 'Math.PI':
            expressao += 'Math.PI';
            break;
        case 'Math.E':
            expressao += 'Math.E';
            break;
    }

    atualizarDisplay();
}

// Converter para radianos (funções trigonométricas)
function paraRadianos(graus) {
    return graus * (Math.PI / 180);
}

// Converter para graus (funções trigonométricas)
function paraGraus(radianos) {
    return radianos * (180 / Math.PI);
}

// Calcular fatorial
function fatorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    let resultado = 1;
    for (let i = 2; i <= n; i++) {
        resultado *= i;
    }
    return resultado;
}

// Alternar sinal
function alternarSinal() {
    if (expressao) {
        if (expressao.startsWith('-')) {
            expressao = expressao.substring(1);
        } else {
            expressao = '-' + expressao;
        }
        atualizarDisplay();
    }
}

// Apagar último caractere
function apagarUltimo() {
    expressao = expressao.slice(0, -1);
    atualizarDisplay();
}

// Apagar tudo
function apagarTudo() {
    expressao = '';
    novaOperacao = false;
    atualizarDisplay();
}

// Calcular resultado
function calcular() {
    if (expressao === '') return;

    try {
        // Contar parênteses e adicionar faltantes
        const abrertos = (expressao.match(/\(/g) || []).length;
        const fechados = (expressao.match(/\)/g) || []).length;
        let expr = expressao + ')'.repeat(abrertos - fechados);

        // Substituir constantes e funções
        expr = expr.replace(/Math\.sin\(/g, 'Math.sin(')
                   .replace(/Math\.cos\(/g, 'Math.cos(')
                   .replace(/Math\.tan\(/g, 'Math.tan(');

        // Avaliar expressão
        let resultado = eval(expr);

        // Arredondar para evitar erros de ponto flutuante
        resultado = Math.round(resultado * 1e10) / 1e10;

        // Adicionar ao histórico
        const operacao = expressao + ' = ' + resultado;
        adicionarAoHistorico(operacao);

        // Atualizar display
        expressao = resultado.toString();
        novaOperacao = true;
        atualizarDisplay();

    } catch (erro) {
        display.value = 'Erro: ' + erro.message;
        expressao = '';
        novaOperacao = false;
        setTimeout(() => {
            display.value = '';
        }, 2000);
    }
}

// Atualizar display
function atualizarDisplay() {
    display.value = expressao;
}

// Adicionar ao histórico
function adicionarAoHistorico(operacao) {
    const data = new Date().toLocaleTimeString('pt-BR');
    historico.unshift({ operacao, data });
    
    // Manter apenas os últimos 50 itens
    if (historico.length > 50) {
        historico.pop();
    }

    // Salvar no localStorage
    localStorage.setItem('historico', JSON.stringify(historico));
    carregarHistorico();
}

// Carregar histórico
function carregarHistorico() {
    const historicoDiv = document.getElementById('history');
    historicoDiv.innerHTML = '';

    if (historico.length === 0) {
        historicoDiv.innerHTML = '<div class="history-item">Nenhum histórico</div>';
        return;
    }

    historico.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <strong>${item.operacao}</strong>
            <span> - ${item.data}</span>
        `;
        div.onclick = () => recuperarDoHistorico(item.operacao);
        historicoDiv.appendChild(div);
    });
}

// Recuperar do histórico
function recuperarDoHistorico(operacao) {
    const partes = operacao.split(' = ');
    expressao = partes[0];
    atualizarDisplay();
}

// Limpar histórico
function limparHistorico() {
    if (confirm('Deseja realmente limpar o histórico?')) {
        historico = [];
        localStorage.removeItem('historico');
        carregarHistorico();
    }
}

// Permitir entrada de teclado
document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') {
        adicionarNumero(e.key);
    } else if (e.key === '.') {
        adicionarNumero('.');
    } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        adicionarOperador(e.key);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        calcular();
    } else if (e.key === 'Backspace') {
        apagarUltimo();
    } else if (e.key === 'Escape') {
        apagarTudo();
    } else if (e.key === '(' || e.key === ')') {
        adicionarParentese(e.key);
    }
});
