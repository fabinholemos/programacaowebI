const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function lerNumero(texto) {
  const valor = texto.trim();
  if (!/^-?\d+(?:[,.]\d+)?$/.test(valor)) {
    return NaN;
  }
  const numero = Number(valor.replace(',', '.'));
  return Number.isFinite(numero) && Math.abs(numero) <= Number.MAX_SAFE_INTEGER ? numero : NaN;
}

function inteiroPositivo(numero) {
  return Number.isSafeInteger(numero) && numero > 0;
}

function calcularPrecoFinal(preco, percentual) {
  return preco * (1 - percentual / 100);
}

function calcularParcela(total, quantidade) {
  return total / quantidade;
}

function simularInvestimento(inicial, aporte, taxa, meses) {
  let saldo = inicial;
  for (let mes = 1; mes <= meses; mes++) {
    // O saldo rende antes de receber o aporte do mês.
    saldo = saldo * (1 + taxa / 100) + aporte;
  }
  const investido = inicial + aporte * meses;
  return { saldo, investido, rendimento: saldo - investido };
}

function dividirDespesas(total, pessoas) {
  return total / pessoas;
}

function resumoDesconto(preco, taxa) {
  const final = calcularPrecoFinal(preco, taxa);
  return [
    'Preço original: ' + moeda.format(preco),
    'Desconto: ' + taxa.toLocaleString('pt-BR') + '%',
    'Economia: ' + moeda.format(preco - final),
    'Preço final: ' + moeda.format(final)
  ].join('\n');
}

function resumoParcelas(total, quantidade) {
  return [
    'Valor total: ' + moeda.format(total),
    quantidade + ' parcelas sem juros',
    'Valor por parcela (arredondado aos centavos): ' + moeda.format(calcularParcela(total, quantidade))
  ].join('\n');
}

function resumoInvestimento(inicial, aporte, taxa, meses) {
  const resultado = simularInvestimento(inicial, aporte, taxa, meses);
  if (!Number.isFinite(resultado.saldo)) {
    return 'O saldo excede o limite de cálculo. Reduza a taxa ou o período.';
  }
  return [
    'Saldo final: ' + moeda.format(resultado.saldo),
    'Total investido: ' + moeda.format(resultado.investido),
    'Rendimento: ' + moeda.format(resultado.rendimento)
  ].join('\n');
}

function somarDespesas(despesas) {
  let total = 0;
  for (const despesa of despesas) {
    total += despesa.valor;
  }
  return total;
}

function descreverDespesa(despesa) {
  return despesa.descricao + ' — ' + moeda.format(despesa.valor);
}

function ligarFormulario(id, calcular) {
  const formulario = document.getElementById(id);
  const resultado = formulario.querySelector('output');

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    resultado.textContent = calcular(formulario.elements);
  });
}

ligarFormulario('form-desconto', campos => {
  const preco = lerNumero(campos.preco.value);
  const taxa = lerNumero(campos.taxa.value);
  if (!Number.isFinite(preco) || preco < 0) return 'Informe um preço igual ou maior que zero.';
  if (!Number.isFinite(taxa) || taxa < 0 || taxa > 100) return 'Informe um percentual de 0 a 100.';
  return resumoDesconto(preco, taxa);
});

ligarFormulario('form-parcelas', campos => {
  const total = lerNumero(campos.total.value);
  const quantidade = lerNumero(campos.quantidade.value);
  if (!(total > 0)) return 'Informe um valor de compra maior que zero.';
  if (!inteiroPositivo(quantidade)) return 'Informe uma quantidade inteira de parcelas maior que zero.';
  return resumoParcelas(total, quantidade);
});

ligarFormulario('form-investimento', campos => {
  const inicial = lerNumero(campos.inicial.value);
  const aporte = lerNumero(campos.aporte.value);
  const taxa = lerNumero(campos.taxa.value);
  const meses = lerNumero(campos.meses.value);
  if (!(inicial >= 0) || !(aporte >= 0)) return 'Informe valores não negativos para o saldo inicial e o aporte.';
  if (!(taxa >= -100)) return 'Informe uma taxa mensal igual ou maior que −100%.';
  if (!inteiroPositivo(meses) || meses > 1200) return 'Informe um número inteiro de 1 a 1200 meses.';
  return resumoInvestimento(inicial, aporte, taxa, meses);
});

const despesas = [];
const formularioDespesas = document.getElementById('form-despesas');
const lista = document.getElementById('lista-despesas');
const participantes = document.getElementById('participantes');
const mensagem = document.getElementById('mensagem-despesas');
const resumo = document.getElementById('resumo-despesas');
const vazio = document.getElementById('lista-vazia');

function atualizarResumo() {
  const total = somarDespesas(despesas);
  const pessoas = lerNumero(participantes.value);
  const rateio = inteiroPositivo(pessoas)
    ? 'Por pessoa: ' + moeda.format(dividirDespesas(total, pessoas))
    : 'Informe um número inteiro de participantes maior que zero.';
  resumo.textContent = 'Total: ' + moeda.format(total) + '\n' + rateio;
}

function atualizarLista() {
  lista.replaceChildren();
  vazio.hidden = despesas.length > 0;
  despesas.forEach((despesa, indice) => {
    const item = document.createElement('li');
    const texto = document.createElement('span');
    texto.textContent = descreverDespesa(despesa);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = 'Remover';
    botao.setAttribute('aria-label', 'Remover ' + despesa.descricao);
    botao.addEventListener('click', () => {
      despesas.splice(indice, 1);
      mensagem.textContent = 'Despesa removida.';
      atualizarLista();
      formularioDespesas.elements.descricao.focus();
    });
    item.append(texto, botao);
    lista.append(item);
  });
  atualizarResumo();
}

formularioDespesas.addEventListener('submit', evento => {
  evento.preventDefault();
  const campos = formularioDespesas.elements;
  const descricao = campos.descricao.value.trim();
  const valor = lerNumero(campos.valor.value);
  if (descricao === '' || !(valor > 0)) {
    mensagem.textContent = 'Informe uma descrição e um valor maior que zero.';
  } else {
    despesas.push({ descricao, valor });
    formularioDespesas.reset();
    mensagem.textContent = 'Despesa adicionada.';
    atualizarLista();
    campos.descricao.focus();
  }
});

participantes.addEventListener('input', atualizarResumo);
atualizarLista();
