// ==============================================
// CHAVE DO localStorage
// ==============================================
const STORAGE_KEY = 'cadastro_usuario';

// ==============================================
// CAMPOS DO FORMULÁRIO
// Lista de todos os campos que serão salvos
// ==============================================
const CAMPOS = [
  'nome', 'email', 'telefone', 'nascimento',
  'cep', 'logradouro', 'numero', 'complemento',
  'bairro', 'cidade', 'uf'
];

// ==============================================
// FETCH API — VIACEP
// Busca o endereço pelo CEP informado
// ==============================================
async function buscarCEP(cep) {
  const cepLimpo = cep.replace(/\D/g, '');

  if (cepLimpo.length !== 8) return;

  setStatusCEP('loading');

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);

    if (!response.ok) throw new Error('Erro na requisição');

    const dados = await response.json();

    if (dados.erro) {
      setStatusCEP('error');
      limparEndereco();
      mostrarToast('CEP não encontrado. Verifique e tente novamente.', 'error');
      return;
    }

    preencherEndereco(dados);
    setStatusCEP('success');
    salvarDados();
    mostrarToast('Endereço preenchido automaticamente!', 'success');

  } catch (error) {
    setStatusCEP('error');
    mostrarToast('Erro ao buscar CEP. Verifique sua conexão.', 'error');
  }
}

// ==============================================
// PREENCHER ENDEREÇO NO FORMULÁRIO
// ==============================================
function preencherEndereco(dados) {
  document.getElementById('logradouro').value = dados.logradouro || '';
  document.getElementById('bairro').value     = dados.bairro     || '';
  document.getElementById('cidade').value     = dados.localidade || '';
  document.getElementById('uf').value         = dados.uf         || '';

  // Foca no campo número após preencher
  document.getElementById('numero').focus();
}

function limparEndereco() {
  ['logradouro', 'bairro', 'cidade', 'uf'].forEach(id => {
    document.getElementById(id).value = '';
  });
}

// ==============================================
// STATUS VISUAL DO CEP
// ==============================================
function setStatusCEP(estado) {
  const el = document.getElementById('cep-status');
  const input = document.getElementById('cep');

  el.className = 'cep-status';
  input.className = '';

  const estados = {
    loading: { icon: '⟳', cls: 'loading', inputCls: '' },
    success: { icon: '✓', cls: 'success', inputCls: 'input-success' },
    error:   { icon: '✕', cls: 'error',   inputCls: 'input-error'   },
  };

  const s = estados[estado];
  if (!s) return;

  el.textContent = s.icon;
  el.classList.add(s.cls);
  if (s.inputCls) input.classList.add(s.inputCls);
}

// ==============================================
// WEB STORAGE API — SALVAR
// Salva todos os campos no localStorage
// ==============================================
function salvarDados() {
  const dados = {};
  CAMPOS.forEach(id => {
    dados[id] = document.getElementById(id).value;
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
}

// ==============================================
// WEB STORAGE API — RESTAURAR
// Restaura os dados ao carregar a página
// ==============================================
function restaurarDados() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;

  try {
    const dados = JSON.parse(raw);
    CAMPOS.forEach(id => {
      if (dados[id]) {
        document.getElementById(id).value = dados[id];
      }
    });

    // Se tinha CEP salvo, mostra o ícone de sucesso
    if (dados.cep && dados.logradouro) {
      setStatusCEP('success');
    }
  } catch (e) {
    console.warn('Erro ao restaurar dados:', e);
  }
}

// ==============================================
// LIMPAR FORMULÁRIO
// ==============================================
function limparFormulario() {
  CAMPOS.forEach(id => {
    document.getElementById(id).value = '';
  });

  document.getElementById('cep-status').className = 'cep-status';
  document.getElementById('cep-status').textContent = '';
  document.getElementById('cep').className = '';

  localStorage.removeItem(STORAGE_KEY);
  mostrarToast('Formulário limpo.', 'info');
}

// ==============================================
// TOAST DE NOTIFICAÇÃO
// ==============================================
function mostrarToast(mensagem, tipo = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = mensagem;
  toast.className = `toast toast--${tipo} toast--show`;

  setTimeout(() => {
    toast.className = 'toast';
  }, 3500);
}

// ==============================================
// MÁSCARA DE CEP
// Formata o input: 00000-000
// ==============================================
function mascaraCEP(valor) {
  return valor
    .replace(/\D/g, '')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, 9);
}

// ==============================================
// MÁSCARA DE TELEFONE
// Formata: (00) 00000-0000
// ==============================================
function mascaraTelefone(valor) {
  return valor
    .replace(/\D/g, '')
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2')
    .slice(0, 15);
}

// ==============================================
// INICIALIZAÇÃO — EVENT LISTENERS
// ==============================================
document.addEventListener('DOMContentLoaded', () => {

  // Restaurar dados salvos
  restaurarDados();

  const form = document.getElementById('form-cadastro');

  // Salvar automaticamente ao alterar qualquer campo
  CAMPOS.forEach(id => {
    document.getElementById(id).addEventListener('input', salvarDados);
  });

  // Máscara + busca do CEP
  const inputCEP = document.getElementById('cep');
  inputCEP.addEventListener('input', (e) => {
    e.target.value = mascaraCEP(e.target.value);
    const cepLimpo = e.target.value.replace(/\D/g, '');
    if (cepLimpo.length === 8) {
      buscarCEP(cepLimpo);
    } else {
      document.getElementById('cep-status').className = 'cep-status';
      document.getElementById('cep-status').textContent = '';
    }
  });

  // Máscara de telefone
  document.getElementById('telefone').addEventListener('input', (e) => {
    e.target.value = mascaraTelefone(e.target.value);
  });

  // Submit do formulário
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    salvarDados();
    mostrarToast('Cadastro salvo com sucesso! ✓', 'success');
  });

});