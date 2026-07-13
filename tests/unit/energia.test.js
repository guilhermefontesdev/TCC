/**
 * Testes Unitários — Cálculo de Consumo Energético
 * Valida a fórmula: Potência (kW) × Horas/dia × 30 dias × Tarifa
 */

describe('Cálculo de Consumo Energético', () => {

  function calcularConsumoMensal(potenciaW, horasDia, tarifaKwh = 0.75) {
    const potenciaKw = potenciaW / 1000;
    const kwhMes = potenciaKw * horasDia * 30;
    const custoMes = kwhMes * tarifaKwh;
    return { kwhMes: parseFloat(kwhMes.toFixed(4)), custoMes: parseFloat(custoMes.toFixed(2)) };
  }

  test('TU-CAL-01: Geladeira 100W × 24h/dia → 72 kWh/mês', () => {
    const resultado = calcularConsumoMensal(100, 24);
    expect(resultado.kwhMes).toBeCloseTo(72, 2);
  });

  test('TU-CAL-02: Ar-condicionado 1200W × 8h/dia → 288 kWh/mês', () => {
    const resultado = calcularConsumoMensal(1200, 8);
    expect(resultado.kwhMes).toBeCloseTo(288, 2);
  });

  test('TU-CAL-03: Lâmpada LED 10W × 6h/dia → custo ≈ R$ 1,35', () => {
    const resultado = calcularConsumoMensal(10, 6);
    expect(resultado.custoMes).toBeCloseTo(1.35, 2);
  });

  test('TU-CAL-04: Chuveiro 5500W × 0.33h/dia → consumo alto esperado', () => {
    const resultado = calcularConsumoMensal(5500, 0.33);
    expect(resultado.kwhMes).toBeGreaterThan(50);
  });

  test('TU-CAL-05: Potência zero → consumo zero', () => {
    const resultado = calcularConsumoMensal(0, 8);
    expect(resultado.kwhMes).toBe(0);
    expect(resultado.custoMes).toBe(0);
  });

  test('TU-CAL-06: Horas zero → consumo zero', () => {
    const resultado = calcularConsumoMensal(1000, 0);
    expect(resultado.kwhMes).toBe(0);
  });

  test('TU-CAL-07: Tarifa personalizada R$ 0.90/kWh aumenta custo', () => {
    const padrao = calcularConsumoMensal(500, 4, 0.75);
    const custom  = calcularConsumoMensal(500, 4, 0.90);
    expect(custom.custoMes).toBeGreaterThan(padrao.custoMes);
  });

  test('TU-CAL-08: TV 100W × 5h → 15 kWh/mês', () => {
    const resultado = calcularConsumoMensal(100, 5);
    expect(resultado.kwhMes).toBeCloseTo(15, 2);
  });
});


describe('Validação de Dados de Equipamentos', () => {

  function validarAparelho({ nome, potenciaW, horasDia }) {
    const erros = [];
    if (!nome || nome.trim().length < 2) erros.push('Nome inválido');
    if (typeof potenciaW !== 'number' || potenciaW <= 0) erros.push('Potência deve ser maior que zero');
    if (typeof horasDia !== 'number' || horasDia < 0 || horasDia > 24) erros.push('Horas por dia deve ser entre 0 e 24');
    return erros;
  }

  test('TU-VAL-01: Aparelho válido não gera erros', () => {
    const erros = validarAparelho({ nome: 'Geladeira', potenciaW: 150, horasDia: 24 });
    expect(erros).toHaveLength(0);
  });

  test('TU-VAL-02: Nome vazio gera erro', () => {
    const erros = validarAparelho({ nome: '', potenciaW: 150, horasDia: 8 });
    expect(erros).toContain('Nome inválido');
  });

  test('TU-VAL-03: Potência negativa gera erro', () => {
    const erros = validarAparelho({ nome: 'TV', potenciaW: -100, horasDia: 4 });
    expect(erros).toContain('Potência deve ser maior que zero');
  });

  test('TU-VAL-04: Mais de 24 horas por dia gera erro', () => {
    const erros = validarAparelho({ nome: 'Ar', potenciaW: 1200, horasDia: 25 });
    expect(erros).toContain('Horas por dia deve ser entre 0 e 24');
  });

  test('TU-VAL-05: Potência zero gera erro', () => {
    const erros = validarAparelho({ nome: 'Ar', potenciaW: 0, horasDia: 8 });
    expect(erros).toContain('Potência deve ser maior que zero');
  });
});


describe('Classificação de Eficiência Energética', () => {

  function classificarEficiencia(potenciaW, horasDia) {
    const kwhMes = (potenciaW / 1000) * horasDia * 30;
    if (kwhMes <= 15)  return 'A';
    if (kwhMes <= 30)  return 'B';
    if (kwhMes <= 60)  return 'C';
    if (kwhMes <= 120) return 'D';
    return 'E';
  }

  test('TU-EFI-01: Lâmpada LED 10W/6h → classificação A', () => {
    expect(classificarEficiencia(10, 6)).toBe('A');
  });

  test('TU-EFI-02: TV 100W/5h → 15 kWh → classificação A', () => {
    expect(classificarEficiencia(100, 5)).toBe('A');
  });

  test('TU-EFI-03: Geladeira 100W/24h → 72 kWh → classificação D', () => {
    expect(classificarEficiencia(100, 24)).toBe('D');
  });

  test('TU-EFI-04: Ar-cond 1200W/8h → 288 kWh → classificação E', () => {
    expect(classificarEficiencia(1200, 8)).toBe('E');
  });
});
