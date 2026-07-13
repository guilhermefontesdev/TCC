/**
 * Testes Unitários — Validação de Autenticação e Usuários
 */

describe('Validação de Cadastro de Usuários', () => {

  function validarCadastro({ nome, email, senha }) {
    const erros = [];
    if (!nome || nome.trim().length < 2) erros.push('Nome deve ter pelo menos 2 caracteres');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) erros.push('Email inválido');
    if (!senha || senha.length < 6) erros.push('Senha deve ter pelo menos 6 caracteres');
    return erros;
  }

  test('TU-AUTH-01: Dados válidos → nenhum erro', () => {
    const erros = validarCadastro({ nome: 'João Silva', email: 'joao@email.com', senha: 'Senha123' });
    expect(erros).toHaveLength(0);
  });

  test('TU-AUTH-02: Nome vazio → erro', () => {
    const erros = validarCadastro({ nome: '', email: 'joao@email.com', senha: 'Senha123' });
    expect(erros).toContain('Nome deve ter pelo menos 2 caracteres');
  });

  test('TU-AUTH-03: Email sem @ → erro', () => {
    const erros = validarCadastro({ nome: 'João', email: 'emailinvalido', senha: 'Senha123' });
    expect(erros).toContain('Email inválido');
  });

  test('TU-AUTH-04: Email sem domínio → erro', () => {
    const erros = validarCadastro({ nome: 'João', email: 'joao@', senha: 'Senha123' });
    expect(erros).toContain('Email inválido');
  });

  test('TU-AUTH-05: Senha com 3 caracteres → erro', () => {
    const erros = validarCadastro({ nome: 'João', email: 'joao@email.com', senha: '123' });
    expect(erros).toContain('Senha deve ter pelo menos 6 caracteres');
  });

  test('TU-AUTH-06: Senha com exatamente 6 caracteres → válida', () => {
    const erros = validarCadastro({ nome: 'João', email: 'joao@email.com', senha: '123456' });
    expect(erros).toHaveLength(0);
  });

  test('TU-AUTH-07: Todos os campos ausentes → 3 erros', () => {
    const erros = validarCadastro({ nome: '', email: '', senha: '' });
    expect(erros).toHaveLength(3);
  });

  test('TU-AUTH-08: Nome com 1 caractere → erro', () => {
    const erros = validarCadastro({ nome: 'A', email: 'a@email.com', senha: 'senha123' });
    expect(erros).toContain('Nome deve ter pelo menos 2 caracteres');
  });
});


describe('Geração de Recomendações', () => {

  function gerarRecomendacoes(dispositivos) {
    const recomendacoes = [];
    for (const d of dispositivos) {
      const kwhMes = (d.potenciaW / 1000) * d.horasDia * 30;
      if (d.categoria === 'climatizacao' && d.horasDia > 8) {
        recomendacoes.push({ tipo: 'economia', aparelho: d.nome, mensagem: 'Reduza o uso do ar-condicionado para 8h/dia' });
      }
      if (kwhMes > 100) {
        recomendacoes.push({ tipo: 'alerta', aparelho: d.nome, mensagem: `Alto consumo: ${kwhMes.toFixed(0)} kWh/mês` });
      }
      if (d.potenciaW > 200 && d.categoria === 'iluminacao') {
        recomendacoes.push({ tipo: 'substituicao', aparelho: d.nome, mensagem: 'Troque por LED de baixo consumo' });
      }
    }
    return recomendacoes;
  }

  test('TU-REC-01: Ar-cond 10h/dia gera recomendação de redução', () => {
    const dispositivos = [{ nome: 'Ar-cond Sala', categoria: 'climatizacao', potenciaW: 1200, horasDia: 10 }];
    const recs = gerarRecomendacoes(dispositivos);
    expect(recs.some(r => r.tipo === 'economia')).toBe(true);
  });

  test('TU-REC-02: Equipamento >100kWh/mês gera alerta', () => {
    const dispositivos = [{ nome: 'Chuveiro', categoria: 'banho', potenciaW: 5500, horasDia: 1 }];
    const recs = gerarRecomendacoes(dispositivos);
    expect(recs.some(r => r.tipo === 'alerta')).toBe(true);
  });

  test('TU-REC-03: Lâmpada incandescente gera recomendação de troca', () => {
    const dispositivos = [{ nome: 'Lâmpada Sala', categoria: 'iluminacao', potenciaW: 300, horasDia: 6 }];
    const recs = gerarRecomendacoes(dispositivos);
    expect(recs.some(r => r.tipo === 'substituicao')).toBe(true);
  });

  test('TU-REC-04: LED 10W não gera recomendação', () => {
    const dispositivos = [{ nome: 'LED', categoria: 'iluminacao', potenciaW: 10, horasDia: 6 }];
    const recs = gerarRecomendacoes(dispositivos);
    expect(recs).toHaveLength(0);
  });

  test('TU-REC-05: Lista vazia → zero recomendações', () => {
    expect(gerarRecomendacoes([])).toHaveLength(0);
  });
});
