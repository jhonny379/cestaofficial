// Função para formatar CPF
function formatCPF(cpf) {
    return cpf.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

// Função para formatar telefone
function formatPhone(phone) {
    return phone.replace(/\D/g, '').replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
}

// Função para formatar CEP
function formatCEP(cep) {
    return cep.replace(/\D/g, '').replace(/(\d{5})(\d{3})/, '$1-$2');
}

// Função para inicializar a aplicação
function initializeApp() {
    // Carregar dados salvos do localStorage
    const loadedData = loadDataFromStorage();
    if (loadedData) {
        savedClientData = loadedData;
        console.log('Dados carregados do armazenamento:', savedClientData);
        
        // Atualizar indicador visual se houver dados salvos
        updateSavedDataIndicator(true);
    }
    
    // Configurar efeitos e navegação
    addTouchEffects();
    setupStepNavigation();
    setupClearDataButton();
}

// Função para atualizar indicador visual de dados salvos
function updateSavedDataIndicator(hasSavedData) {
    const qrStep = document.querySelector('.step[data-step="1"]');
    if (qrStep) {
        if (hasSavedData) {
            qrStep.classList.add('has-saved-data');
            qrStep.title = 'Clique para ver dados salvos';
        } else {
            qrStep.classList.remove('has-saved-data');
            qrStep.title = '';
        }
    }
}

// Função para configurar o botão de limpar dados
function setupClearDataButton() {
    const clearBtn = document.getElementById('clearDataBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', function() {
            if (confirm('Tem certeza que deseja limpar todos os dados salvos?')) {
                // Limpar dados do localStorage
                clearStorageData();
                
                // Limpar dados da memória
                savedClientData = null;
                
                // Atualizar indicador visual
                updateSavedDataIndicator(false);
                
                // Voltar para o formulário
                showForm();
                goToStep(0);
                
                // Limpar formulário
                document.getElementById('clientForm').reset();
                
                alert('Dados removidos com sucesso!');
            }
        });
    }
}

// Aplicar máscaras aos campos
document.addEventListener('DOMContentLoaded', function() {
    const cpfInput = document.getElementById('cpf');
    const telefoneInput = document.getElementById('telefone');
    const cepInput = document.getElementById('cep');

    // Inicializar aplicação
    initializeApp();

    cpfInput.addEventListener('input', function(e) {
        e.target.value = formatCPF(e.target.value);
    });

    telefoneInput.addEventListener('input', function(e) {
        e.target.value = formatPhone(e.target.value);
    });

    cepInput.addEventListener('input', function(e) {
        e.target.value = formatCEP(e.target.value);
    });
});

// Função principal para processar o formulário
document.getElementById('clientForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Adicionar feedback visual
    const submitBtn = e.target.querySelector('.btn-submit');
    if (submitBtn) {
        submitBtn.style.transform = 'scale(0.95)';
    }
    
    setTimeout(() => {
        // Capturar dados do formulário
        const formData = {
            nome: document.getElementById('nome').value,
            email: document.getElementById('email').value,
            telefone: document.getElementById('telefone').value,
            cpf: document.getElementById('cpf').value,
            endereco: document.getElementById('endereco').value,
            cidade: document.getElementById('cidade').value,
            cep: document.getElementById('cep').value,

            dataHora: new Date().toLocaleString('pt-BR'),
            id: Date.now() // ID único baseado no timestamp
        };

        // Salvar dados globalmente e no localStorage
        savedClientData = formData;
        
        // Salvar no localStorage
        if (saveDataToStorage(savedClientData)) {
            // Atualizar indicador visual
            updateSavedDataIndicator(true);
        }

        // Exibir dados do cliente
        displayClientData(formData);
        
        // Gerar QR Code
        generateQRCode(formData);
        
        // Mostrar resultado com transição suave
         const form = document.getElementById('clientForm');
         const result = document.getElementById('result');
         
         form.classList.add('hiding');
         setTimeout(() => {
             form.style.display = 'none';
             form.classList.remove('hiding');
             
             result.style.display = 'block';
             result.classList.add('showing');
             setTimeout(() => {
                 result.classList.remove('showing');
             }, 300);
         }, 300);
        
        // Configurar botões
        setupButtons(formData);
        
        // Avançar para próxima etapa
        nextStep();
        
        // Resetar botão
        if (submitBtn) {
            submitBtn.style.transform = '';
        }
    }, 150);
});

// Função para exibir os dados do cliente
function displayClientData(data) {
    const clientDataDiv = document.getElementById('clientData');
    clientDataDiv.innerHTML = `
        <h3>Dados do Cliente</h3>
        <p><strong>Nome:</strong> ${data.nome}</p>
        <p><strong>E-mail:</strong> ${data.email}</p>
        <p><strong>Telefone:</strong> ${data.telefone}</p>
        <p><strong>CPF:</strong> ${data.cpf}</p>
        <p><strong>Endereço:</strong> ${data.endereco}</p>
        <p><strong>Cidade:</strong> ${data.cidade}</p>
        <p><strong>CEP:</strong> ${data.cep}</p>

        <p><strong>Data/Hora do Cadastro:</strong> ${data.dataHora}</p>
        <p><strong>ID do Cliente:</strong> ${data.id}</p>
    `;
}

// Função para gerar QR Code
function generateQRCode(data) {
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = ''; // Limpar QR code anterior
    
    try {
        // Criar string com os dados para o QR code
        const qrData = `CLIENTE: ${data.nome}\nEMAIL: ${data.email}\nTELEFONE: ${data.telefone}\nCPF: ${data.cpf}\nENDEREÇO: ${data.endereco}\nCIDADE: ${data.cidade}\nCEP: ${data.cep}\nDATA: ${data.dataHora}\nID: ${data.id}`;
        
        // Verificar se a biblioteca QRious está disponível
        if (typeof QRious !== 'undefined') {
            // Usar QRious
            const canvas = document.createElement('canvas');
            qrContainer.appendChild(canvas);
            
            const qr = new QRious({
                element: canvas,
                value: qrData,
                size: 200,
                background: '#ffffff',
                foreground: '#000000',
                level: 'M'
            });
            
            console.log('QR Code gerado com sucesso usando QRious!');
        } else {
            // Fallback: criar um QR code simples usando uma API online
            const qrImg = document.createElement('img');
            const encodedData = encodeURIComponent(qrData);
            qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedData}`;
            qrImg.alt = 'QR Code do Cliente';
            qrImg.style.maxWidth = '200px';
            qrImg.style.height = 'auto';
            qrImg.style.border = '2px solid #ddd';
            qrImg.style.borderRadius = '8px';
            
            qrImg.onerror = function() {
                qrContainer.innerHTML = '<p style="color: #dc3545; text-align: center; padding: 20px;">Erro ao gerar QR Code. Verifique sua conexão com a internet.</p>';
            };
            
            qrContainer.appendChild(qrImg);
            console.log('QR Code gerado usando API online!');
        }
    } catch (error) {
        console.error('Erro ao gerar QR Code:', error);
        qrContainer.innerHTML = '<p style="color: #dc3545; text-align: center; padding: 20px;">Erro ao gerar QR Code. Tente novamente.</p>';
    }
}

// Função para adicionar efeitos de toque
function addTouchEffects() {
    const touchElements = document.querySelectorAll('.touch-feedback');
    
    touchElements.forEach(element => {
        element.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.98)';
            this.style.opacity = '0.8';
        });
        
        element.addEventListener('touchend', function() {
            setTimeout(() => {
                this.style.transform = '';
                this.style.opacity = '0.8';
            }, 100);
        });
    });
}

// Variável global para armazenar dados salvos
let savedClientData = null;

// Função para salvar dados no localStorage
function saveDataToStorage(data) {
    try {
        localStorage.setItem('clientData', JSON.stringify(data));
        console.log('Dados salvos com sucesso!');
        return true;
    } catch (error) {
        console.error('Erro ao salvar dados:', error);
        return false;
    }
}

// Função para carregar dados do localStorage
function loadDataFromStorage() {
    try {
        const savedData = localStorage.getItem('clientData');
        if (savedData) {
            return JSON.parse(savedData);
        }
        return null;
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        return null;
    }
}

// Função para limpar dados do localStorage
function clearStorageData() {
    try {
        localStorage.removeItem('clientData');
        console.log('Dados removidos do armazenamento!');
    } catch (error) {
        console.error('Erro ao limpar dados:', error);
    }
}

// Função para configurar navegação por etapas
function setupStepNavigation() {
    const steps = document.querySelectorAll('.progress-step');
    
    steps.forEach((step, index) => {
        step.addEventListener('click', () => {
            if (index === 1 && savedClientData) {
                // Se clicar no QR Code e houver dados salvos, mostrar os dados
                showSavedData();
                goToStep(index);
            } else if (index === 0) {
                // Voltar para o formulário
                showForm();
                goToStep(index);
            }
        });
    });
}

// Função para ir para uma etapa específica
function goToStep(stepIndex) {
    const steps = document.querySelectorAll('.progress-step');
    
    steps.forEach((step, index) => {
        step.classList.remove('active', 'completed');
        
        if (index < stepIndex) {
            step.classList.add('completed');
        } else if (index === stepIndex) {
            step.classList.add('active');
        }
    });
    
    // Atualizar barra de progresso
    const progressBar = document.querySelector('.progress-indicator::before');
    if (progressBar) {
        const progressWidth = (stepIndex / (steps.length - 1)) * 100;
        progressBar.style.width = `${progressWidth}%`;
    }
}

// Função para avançar para próxima etapa
function nextStep() {
    const steps = document.querySelectorAll('.progress-step');
    const activeStep = document.querySelector('.progress-step.active');
    const currentIndex = Array.from(steps).indexOf(activeStep);
    
    if (currentIndex < steps.length - 1) {
        goToStep(currentIndex + 1);
    }
}

// Função para configurar os botões
function setupButtons(data) {
    // Botão Salvar Dados
    document.getElementById('saveData').onclick = function() {
        saveClientData(data);
    };
    
    // Botão Novo Cliente
    document.getElementById('newClient').onclick = function() {
        resetForm();
    };
}

// Função para salvar dados no localStorage
function saveClientData(data) {
    try {
        // Obter dados existentes
        let savedClients = JSON.parse(localStorage.getItem('clientesCadastrados')) || [];
        
        // Adicionar novo cliente
        savedClients.push(data);
        
        // Salvar no localStorage
        localStorage.setItem('clientesCadastrados', JSON.stringify(savedClients));
        
        // Mostrar mensagem de sucesso
        showSuccessMessage('Dados salvos com sucesso!');
        
    } catch (error) {
        console.error('Erro ao salvar dados:', error);
        alert('Erro ao salvar os dados. Tente novamente.');
    }
}

// Função para mostrar mensagem de sucesso
function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.textContent = message;
    
    const resultContainer = document.getElementById('result');
    resultContainer.insertBefore(successDiv, resultContainer.firstChild);
    
    // Remover mensagem após 3 segundos
    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

// Função para resetar o formulário
function resetForm() {
    document.getElementById('clientForm').reset();
    document.getElementById('clientForm').style.display = 'block';
    document.getElementById('result').style.display = 'none';
    
    // Limpar dados salvos
    savedClientData = null;
    
    // Voltar para primeira etapa
    goToStep(0);
    
    // Remover mensagens de sucesso
    const successMessages = document.querySelectorAll('.success-message');
    successMessages.forEach(msg => msg.remove());
}

// Função para mostrar formulário com transição suave
function showForm() {
    const form = document.getElementById('clientForm');
    const result = document.getElementById('result');
    
    // Esconder resultado com transição
    if (result.style.display !== 'none') {
        result.classList.add('hiding');
        setTimeout(() => {
            result.style.display = 'none';
            result.classList.remove('hiding');
        }, 300);
    }
    
    // Mostrar formulário com transição
    setTimeout(() => {
        form.style.display = 'block';
        form.classList.add('showing');
        setTimeout(() => {
            form.classList.remove('showing');
        }, 300);
    }, 150);
}

// Função para mostrar dados salvos com transição suave
function showSavedData() {
    if (savedClientData) {
        const form = document.getElementById('clientForm');
        const result = document.getElementById('result');
        
        // Esconder formulário com transição
        if (form.style.display !== 'none') {
            form.classList.add('hiding');
            setTimeout(() => {
                form.style.display = 'none';
                form.classList.remove('hiding');
            }, 300);
        }
        
        // Preparar dados
        displayClientData(savedClientData);
        generateQRCode(savedClientData);
        setupButtons(savedClientData);
        
        // Mostrar resultado com transição
        setTimeout(() => {
            result.style.display = 'block';
            result.classList.add('showing');
            setTimeout(() => {
                result.classList.remove('showing');
            }, 300);
        }, 150);
    }
}

// Função para validar CPF (básica)
function validateCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    return cpf.length === 11;
}

// Função para validar e-mail
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Adicionar validações em tempo real
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('clientForm');
    const inputs = form.querySelectorAll('input[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
    });
});

// Função para validar campo individual
function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    // Remover mensagem de erro anterior
    const existingError = field.parentNode.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Validações específicas
    switch (field.id) {
        case 'email':
            if (value && !validateEmail(value)) {
                isValid = false;
                errorMessage = 'E-mail inválido';
            }
            break;
        case 'cpf':
            if (value && !validateCPF(value)) {
                isValid = false;
                errorMessage = 'CPF deve ter 11 dígitos';
            }
            break;
    }
    
    // Mostrar erro se inválido
    if (!isValid) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = '#dc3545';
        errorDiv.style.fontSize = '0.85em';
        errorDiv.style.marginTop = '5px';
        errorDiv.textContent = errorMessage;
        field.parentNode.appendChild(errorDiv);
        field.style.borderColor = '#dc3545';
    } else {
        field.style.borderColor = '#e1e5e9';
    }
    
    return isValid;
}