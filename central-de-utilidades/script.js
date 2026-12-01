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

function pedirNumero(mensagem, validar, erro) {
  while (true) {
    const resposta = prompt(mensagem);
    if (resposta === null) {
      return null;
    }
    const numero = lerNumero(resposta);
    if (Number.isFinite(numero) && validar(numero)) {
      return numero;
    } else {
      alert(erro);
    }
  }
}

function executarDesconto() {
  const preco = pedirNumero('Preço original em R$', valor => valor >= 0, 'Informe um preço válido, igual ou maior que zero.');
  if (preco === null) return;
  const taxa = pedirNumero('Desconto em %', valor => valor >= 0 && valor <= 100, 'Informe um percentual entre 0 e 100.');
  if (taxa === null) return;
  alert(resumoDesconto(preco, taxa));
}

function executarParcelas() {
  const total = pedirNumero('Valor da compra em R$', valor => valor > 0, 'Informe um valor maior que zero.');
  if (total === null) return;
  const quantidade = pedirNumero('Quantidade de parcelas', inteiroPositivo, 'Informe uma quantidade inteira maior que zero.');
  if (quantidade === null) return;
  alert(resumoParcelas(total, quantidade));
}

function executarInvestimento() {
  const inicial = pedirNumero('Valor inicial em R$', valor => valor >= 0, 'Informe um valor igual ou maior que zero.');
  if (inicial === null) return;
  const aporte = pedirNumero('Aporte mensal em R$', valor => valor >= 0, 'Informe um valor igual ou maior que zero.');
  if (aporte === null) return;
  const taxa = pedirNumero('Taxa mensal em %', valor => valor >= -100, 'Informe uma taxa igual ou maior que −100%.');
  if (taxa === null) return;
  const meses = pedirNumero('Período em meses (1 a 1200)', valor => inteiroPositivo(valor) && valor <= 1200, 'Informe um número inteiro de 1 a 1200 meses.');
  if (meses === null) return;
  alert(resumoInvestimento(inicial, aporte, taxa, meses));
}

function abrirFerramenta(opcao) {
  switch (opcao) {
    case 'desconto':
      executarDesconto();
      break;
    case 'parcelas':
      executarParcelas();
      break;
    case 'investimento':
      executarInvestimento();
      break;
    case 'despesas':
      executarDivisor();
      break;
  }
}

function executarDivisor() {
  const despesas = [];
  let descricao;
  do {
    descricao = prompt('Descrição da despesa (deixe em branco para encerrar)');
    if (descricao === null) return;
    descricao = descricao.trim();
    if (descricao !== '') {
      const valor = pedirNumero('Valor da despesa em R$', numero => numero > 0, 'Informe um valor maior que zero.');
      if (valor === null) return;
      despesas.push({ descricao, valor });
    }
  } while (descricao !== '');

  if (despesas.length === 0) {
    alert('Nenhuma despesa cadastrada.');
    return;
  }

  const pessoas = pedirNumero('Quantidade de pessoas', inteiroPositivo, 'Informe um número inteiro maior que zero.');
  if (pessoas === null) return;
  const total = somarDespesas(despesas);
  alert([
    'Despesas cadastradas',
    ...despesas.map(descreverDespesa),
    '',
    'Total: ' + moeda.format(total),
    'Pessoas: ' + pessoas,
    'Por pessoa: ' + moeda.format(dividirDespesas(total, pessoas))
  ].join('\n'));
}
