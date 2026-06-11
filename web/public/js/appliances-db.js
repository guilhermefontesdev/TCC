/**
 * EcoFlux Appliances DB v2.0
 * Base de dados técnicos de eletrodomésticos baseada em dados do INMETRO/PROCEL
 * Utilizada para busca automática ao cadastrar aparelhos
 */

const APPLIANCES_DB = [
  // ── AR-CONDICIONADO ───────────────────────────────────────────────────────
  { id:'ac01', brand:'LG', model:'S4-W09WA5WA', fullName:'LG Dual Inverter S4-W09 9.000 BTU', category:'ar-condicionado', categoryLabel:'Ar-condicionado', power:850, voltage:'220V', btu:9000, efficiency:'A', procel:true, consumoMensal:61.2, icon:'❄️', color:'#dbeafe', tags:['lg','split','inverter','9000','btu','sala'] },
  { id:'ac02', brand:'LG', model:'S4-W12WA3QA', fullName:'LG Dual Inverter 12.000 BTU', category:'ar-condicionado', categoryLabel:'Ar-condicionado', power:1100, voltage:'220V', btu:12000, efficiency:'A', procel:true, consumoMensal:79.2, icon:'❄️', color:'#dbeafe', tags:['lg','split','inverter','12000','btu'] },
  { id:'ac03', brand:'Samsung', model:'AR09TSHZBWKNAZ', fullName:'Samsung Wind-Free Essential 9.000 BTU', category:'ar-condicionado', categoryLabel:'Ar-condicionado', power:870, voltage:'220V', btu:9000, efficiency:'A', procel:true, consumoMensal:62.6, icon:'❄️', color:'#dbeafe', tags:['samsung','wind-free','split','9000'] },
  { id:'ac04', brand:'Samsung', model:'AR12TSHZBWKNAZ', fullName:'Samsung Wind-Free 12.000 BTU', category:'ar-condicionado', categoryLabel:'Ar-condicionado', power:1150, voltage:'220V', btu:12000, efficiency:'A', procel:true, consumoMensal:82.8, icon:'❄️', color:'#dbeafe', tags:['samsung','wind-free','split','12000'] },
  { id:'ac05', brand:'Midea', model:'MS4-12CR-N2', fullName:'Midea Inverter Plus 12.000 BTU', category:'ar-condicionado', categoryLabel:'Ar-condicionado', power:1050, voltage:'220V', btu:12000, efficiency:'A', procel:true, consumoMensal:75.6, icon:'❄️', color:'#dbeafe', tags:['midea','inverter','12000','btu'] },
  { id:'ac06', brand:'Electrolux', model:'QI09F', fullName:'Electrolux QI09F Inverter 9.000 BTU', category:'ar-condicionado', categoryLabel:'Ar-condicionado', power:860, voltage:'220V', btu:9000, efficiency:'A', procel:true, consumoMensal:61.9, icon:'❄️', color:'#dbeafe', tags:['electrolux','inverter','9000','btu'] },
  { id:'ac07', brand:'Springer Midea', model:'42MBCA12M5', fullName:'Springer Midea Inverter 12.000 BTU', category:'ar-condicionado', categoryLabel:'Ar-condicionado', power:1080, voltage:'220V', btu:12000, efficiency:'A', procel:true, consumoMensal:77.8, icon:'❄️', color:'#dbeafe', tags:['springer','midea','inverter','12000'] },

  // ── GELADEIRA / REFRIGERADOR ──────────────────────────────────────────────
  { id:'ge01', brand:'Brastemp', model:'BRM44HB', fullName:'Brastemp BRM44HB Frost Free 375L', category:'geladeira', categoryLabel:'Geladeira', power:90, voltage:'Bivolt', liters:375, efficiency:'A', procel:true, consumoMensal:43.2, icon:'🧊', color:'#e0f2fe', tags:['brastemp','frost-free','375l','geladeira'] },
  { id:'ge02', brand:'Consul', model:'CRM44AB', fullName:'Consul CRM44AB Frost Free 386L', category:'geladeira', categoryLabel:'Geladeira', power:87, voltage:'Bivolt', liters:386, efficiency:'A', procel:true, consumoMensal:41.8, icon:'🧊', color:'#e0f2fe', tags:['consul','frost-free','386l','geladeira'] },
  { id:'ge03', brand:'Electrolux', model:'IF55S', fullName:'Electrolux IF55S Frost Free 490L', category:'geladeira', categoryLabel:'Geladeira', power:105, voltage:'220V', liters:490, efficiency:'A', procel:true, consumoMensal:50.4, icon:'🧊', color:'#e0f2fe', tags:['electrolux','frost-free','490l','duplex'] },
  { id:'ge04', brand:'Samsung', model:'RT38K5A0KS8', fullName:'Samsung RT38 Frost Free 385L', category:'geladeira', categoryLabel:'Geladeira', power:95, voltage:'Bivolt', liters:385, efficiency:'A', procel:true, consumoMensal:45.6, icon:'🧊', color:'#e0f2fe', tags:['samsung','frost-free','385l','geladeira'] },
  { id:'ge05', brand:'LG', model:'GC-X257CSAV', fullName:'LG Bottom Freezer Frost Free 451L', category:'geladeira', categoryLabel:'Geladeira', power:112, voltage:'Bivolt', liters:451, efficiency:'A', procel:true, consumoMensal:53.8, icon:'🧊', color:'#e0f2fe', tags:['lg','frost-free','451l','bottom-freezer'] },
  { id:'ge06', brand:'Consul', model:'CRM50HB', fullName:'Consul CRM50HB Frost Free 437L', category:'geladeira', categoryLabel:'Geladeira', power:100, voltage:'Bivolt', liters:437, efficiency:'A', procel:true, consumoMensal:48.0, icon:'🧊', color:'#e0f2fe', tags:['consul','frost-free','437l'] },

  // ── MÁQUINA DE LAVAR ──────────────────────────────────────────────────────
  { id:'ml01', brand:'Brastemp', model:'BWS11AB', fullName:'Brastemp BWS11AB Lava e Seca 11kg', category:'maquina-lavar', categoryLabel:'Máquina de Lavar', power:2100, voltage:'Bivolt', kg:11, efficiency:'A', procel:true, consumoMensal:25.2, icon:'👕', color:'#ede9fe', tags:['brastemp','lava-seca','11kg','lavadora'] },
  { id:'ml02', brand:'Samsung', model:'WD11T504DBX', fullName:'Samsung WD11T Lava e Seca 11kg', category:'maquina-lavar', categoryLabel:'Máquina de Lavar', power:2000, voltage:'Bivolt', kg:11, efficiency:'A', procel:true, consumoMensal:24.0, icon:'👕', color:'#ede9fe', tags:['samsung','lava-seca','11kg'] },
  { id:'ml03', brand:'LG', model:'VC4011WVT', fullName:'LG VC4011 Lava e Seca 11kg AI', category:'maquina-lavar', categoryLabel:'Máquina de Lavar', power:2050, voltage:'Bivolt', kg:11, efficiency:'A', procel:true, consumoMensal:24.6, icon:'👕', color:'#ede9fe', tags:['lg','lava-seca','11kg','ai'] },
  { id:'ml04', brand:'Electrolux', model:'LSD11', fullName:'Electrolux LSD11 Lava e Seca 11kg', category:'maquina-lavar', categoryLabel:'Máquina de Lavar', power:1950, voltage:'Bivolt', kg:11, efficiency:'A', procel:true, consumoMensal:23.4, icon:'👕', color:'#ede9fe', tags:['electrolux','lava-seca','11kg'] },

  // ── CHUVEIRO ELÉTRICO ─────────────────────────────────────────────────────
  { id:'ch01', brand:'Lorenzetti', model:'Acqua Storm', fullName:'Lorenzetti Acqua Storm 7800W Bivolt', category:'chuveiro', categoryLabel:'Chuveiro Elétrico', power:7800, voltage:'Bivolt', efficiency:'C', procel:false, consumoMensal:28.1, icon:'🚿', color:'#fef9c3', tags:['lorenzetti','acqua-storm','7800w','chuveiro'] },
  { id:'ch02', brand:'Lorenzetti', model:'Advanced 8T', fullName:'Lorenzetti Advanced 8T 7500W', category:'chuveiro', categoryLabel:'Chuveiro Elétrico', power:7500, voltage:'Bivolt', efficiency:'C', procel:false, consumoMensal:27.0, icon:'🚿', color:'#fef9c3', tags:['lorenzetti','advanced','7500w'] },
  { id:'ch03', brand:'Cardal', model:'Jet Turbo', fullName:'Cardal Jet Turbo 7500W Bivolt', category:'chuveiro', categoryLabel:'Chuveiro Elétrico', power:7500, voltage:'Bivolt', efficiency:'C', procel:false, consumoMensal:27.0, icon:'🚿', color:'#fef9c3', tags:['cardal','jet-turbo','7500w','chuveiro'] },
  { id:'ch04', brand:'Hydra', model:'Corona', fullName:'Hydra Corona 5500W 127V', category:'chuveiro', categoryLabel:'Chuveiro Elétrico', power:5500, voltage:'127V', efficiency:'B', procel:false, consumoMensal:19.8, icon:'🚿', color:'#fef9c3', tags:['hydra','corona','5500w','chuveiro'] },

  // ── TELEVISÃO ─────────────────────────────────────────────────────────────
  { id:'tv01', brand:'Samsung', model:'UN65TU7020G', fullName:'Samsung 65" Crystal UHD 4K TU7020', category:'televisao', categoryLabel:'Televisão', power:145, voltage:'Bivolt', inches:65, efficiency:'A', procel:true, consumoMensal:26.1, icon:'📺', color:'#f0fdf4', tags:['samsung','65','4k','crystal','uhd'] },
  { id:'tv02', brand:'LG', model:'55UP7750PSB', fullName:'LG 55" UHD 4K Smart TV UP7750', category:'televisao', categoryLabel:'Televisão', power:100, voltage:'Bivolt', inches:55, efficiency:'A', procel:true, consumoMensal:18.0, icon:'📺', color:'#f0fdf4', tags:['lg','55','4k','smart','uhd'] },
  { id:'tv03', brand:'Samsung', model:'QN55Q80BAGXZD', fullName:'Samsung 55" QLED 4K Q80B', category:'televisao', categoryLabel:'Televisão', power:120, voltage:'Bivolt', inches:55, efficiency:'A', procel:true, consumoMensal:21.6, icon:'📺', color:'#f0fdf4', tags:['samsung','55','qled','4k','q80'] },
  { id:'tv04', brand:'TCL', model:'55P635', fullName:'TCL 55" P635 4K Smart Android TV', category:'televisao', categoryLabel:'Televisão', power:110, voltage:'Bivolt', inches:55, efficiency:'A', procel:true, consumoMensal:19.8, icon:'📺', color:'#f0fdf4', tags:['tcl','55','4k','android','smart'] },

  // ── MICROONDAS ────────────────────────────────────────────────────────────
  { id:'mo01', brand:'LG', model:'MS3053R', fullName:'LG MS3053R 30L 900W Intellowave', category:'microondas', categoryLabel:'Microondas', power:900, voltage:'Bivolt', liters:30, efficiency:'A', procel:true, consumoMensal:3.2, icon:'📡', color:'#fff7ed', tags:['lg','30l','900w','microondas'] },
  { id:'mo02', brand:'Brastemp', model:'BMG45AB', fullName:'Brastemp BMG45AB 32L Grill 900W', category:'microondas', categoryLabel:'Microondas', power:900, voltage:'Bivolt', liters:32, efficiency:'A', procel:true, consumoMensal:3.2, icon:'📡', color:'#fff7ed', tags:['brastemp','32l','grill','900w'] },
  { id:'mo03', brand:'Electrolux', model:'ME41S', fullName:'Electrolux ME41S 31L 1050W', category:'microondas', categoryLabel:'Microondas', power:1050, voltage:'Bivolt', liters:31, efficiency:'A', procel:true, consumoMensal:3.8, icon:'📡', color:'#fff7ed', tags:['electrolux','31l','1050w','microondas'] },

  // ── COMPUTADOR / NOTEBOOK ─────────────────────────────────────────────────
  { id:'nb01', brand:'Dell', model:'Inspiron 15 3520', fullName:'Dell Inspiron 15 3520 i5 16GB', category:'computador', categoryLabel:'Computador/Notebook', power:65, voltage:'Bivolt', efficiency:'A', procel:false, consumoMensal:11.7, icon:'💻', color:'#f5f3ff', tags:['dell','inspiron','notebook','i5','16gb'] },
  { id:'nb02', brand:'Lenovo', model:'IdeaPad 3i Gen 7', fullName:'Lenovo IdeaPad 3i 15" i5 12ª geração', category:'computador', categoryLabel:'Computador/Notebook', power:65, voltage:'Bivolt', efficiency:'A', procel:false, consumoMensal:11.7, icon:'💻', color:'#f5f3ff', tags:['lenovo','ideapad','notebook','i5'] },
  { id:'nb03', brand:'Samsung', model:'Book Pro 360', fullName:'Samsung Galaxy Book Pro 360 13.3"', category:'computador', categoryLabel:'Computador/Notebook', power:65, voltage:'Bivolt', efficiency:'A', procel:false, consumoMensal:11.7, icon:'💻', color:'#f5f3ff', tags:['samsung','book-pro','notebook','360'] },
  { id:'nb04', brand:'Positivo', model:'Motion C4500', fullName:'Positivo Motion C4500 Celeron 4GB', category:'computador', categoryLabel:'Computador/Notebook', power:45, voltage:'Bivolt', efficiency:'A', procel:false, consumoMensal:8.1, icon:'💻', color:'#f5f3ff', tags:['positivo','motion','notebook','celeron'] },
  { id:'nb05', brand:'ASUS', model:'PC Gamer ROG', fullName:'ASUS ROG Desktop RTX 4070', category:'computador', categoryLabel:'Computador/Notebook', power:450, voltage:'Bivolt', efficiency:'B', procel:false, consumoMensal:81.0, icon:'🖥️', color:'#f5f3ff', tags:['asus','rog','gamer','desktop','rtx','4070'] },

  // ── LÂMPADA ───────────────────────────────────────────────────────────────
  { id:'la01', brand:'Philips', model:'CorePro LED 9W', fullName:'Philips CorePro LED 9W 6500K E27', category:'lampada', categoryLabel:'Lâmpada', power:9, voltage:'Bivolt', efficiency:'A', procel:true, consumoMensal:0.54, icon:'💡', color:'#fefce8', tags:['philips','led','9w','6500k','e27'] },
  { id:'la02', brand:'Osram', model:'LED Value 9W', fullName:'Osram LED Value Classic A 9W 3000K', category:'lampada', categoryLabel:'Lâmpada', power:9, voltage:'Bivolt', efficiency:'A', procel:true, consumoMensal:0.54, icon:'💡', color:'#fefce8', tags:['osram','led','9w','3000k','bulb'] },
  { id:'la03', brand:'GE', model:'LED 12W Downlight', fullName:'GE Downlight LED 12W 4000K GU10', category:'lampada', categoryLabel:'Lâmpada', power:12, voltage:'Bivolt', efficiency:'A', procel:true, consumoMensal:0.72, icon:'💡', color:'#fefce8', tags:['ge','led','12w','downlight','gu10'] },

  // ── FORNO ELÉTRICO ────────────────────────────────────────────────────────
  { id:'fo01', brand:'Electrolux', model:'OE8MR', fullName:'Electrolux OE8MR Forno Elétrico 80L', category:'forno', categoryLabel:'Forno Elétrico', power:2100, voltage:'220V', liters:80, efficiency:'B', procel:false, consumoMensal:16.8, icon:'🔥', color:'#fff1f2', tags:['electrolux','forno','80l','2100w'] },
  { id:'fo02', brand:'Brastemp', model:'BOC84AE', fullName:'Brastemp BOC84AE Forno Elétrico 84L', category:'forno', categoryLabel:'Forno Elétrico', power:2200, voltage:'220V', liters:84, efficiency:'B', procel:false, consumoMensal:17.6, icon:'🔥', color:'#fff1f2', tags:['brastemp','forno','84l','2200w'] },

  // ── FERRO DE PASSAR ───────────────────────────────────────────────────────
  { id:'fi01', brand:'Mondial', model:'I-10 Vapor', fullName:'Mondial I-10 Ferro a Vapor 1000W', category:'ferro', categoryLabel:'Ferro de Passar', power:1000, voltage:'Bivolt', efficiency:'B', procel:false, consumoMensal:1.5, icon:'👔', color:'#f0fdf4', tags:['mondial','ferro','vapor','1000w'] },
  { id:'fi02', brand:'Philco', model:'PFR20SI', fullName:'Philco PFR20SI Ferro a Vapor 2000W', category:'ferro', categoryLabel:'Ferro de Passar', power:2000, voltage:'Bivolt', efficiency:'B', procel:false, consumoMensal:3.0, icon:'👔', color:'#f0fdf4', tags:['philco','ferro','vapor','2000w'] },

  // ── CAFETEIRA ─────────────────────────────────────────────────────────────
  { id:'ca01', brand:'Nespresso', model:'Essenza Mini', fullName:'Nespresso Essenza Mini 1310W', category:'cafeteira', categoryLabel:'Cafeteira', power:1310, voltage:'Bivolt', efficiency:'B', procel:false, consumoMensal:2.6, icon:'☕', color:'#fdf4ff', tags:['nespresso','essenza','mini','1310w','capsulas'] },
  { id:'ca02', brand:'Cafeteira Britânia', model:'CP40', fullName:'Britânia CP40 Cafeteira 40 Xícaras 800W', category:'cafeteira', categoryLabel:'Cafeteira', power:800, voltage:'Bivolt', efficiency:'B', procel:false, consumoMensal:1.6, icon:'☕', color:'#fdf4ff', tags:['britania','cp40','40','xic','800w'] },
  { id:'ca03', brand:'Delonghi', model:'ESAM 6704', fullName:'Delonghi PrimaDonna Elite ESAM 6704', category:'cafeteira', categoryLabel:'Cafeteira', power:1450, voltage:'Bivolt', efficiency:'B', procel:false, consumoMensal:2.9, icon:'☕', color:'#fdf4ff', tags:['delonghi','primadonna','elite','espresso'] },

  // ── LAVA-LOUÇAS ───────────────────────────────────────────────────────────
  { id:'ll01', brand:'Brastemp', model:'BLF08AS', fullName:'Brastemp BLF08AS Lava-Louças 8 Serviços', category:'lava-loucas', categoryLabel:'Lava-louças', power:1350, voltage:'Bivolt', servicos:8, efficiency:'A', procel:true, consumoMensal:14.9, icon:'🍽️', color:'#ecfdf5', tags:['brastemp','lava-loucas','8','servicos'] },
  { id:'ll02', brand:'Electrolux', model:'LE08F', fullName:'Electrolux LE08F Lava-Louças 8 Serviços', category:'lava-loucas', categoryLabel:'Lava-louças', power:1300, voltage:'Bivolt', servicos:8, efficiency:'A', procel:true, consumoMensal:14.4, icon:'🍽️', color:'#ecfdf5', tags:['electrolux','lava-loucas','8','servicos'] },

  // ── AR-PURIFICADOR ────────────────────────────────────────────────────────
  { id:'ap01', brand:'Philips', model:'AC1215/10', fullName:'Philips AC1215 Purificador de Ar Serie 1000', category:'purificador', categoryLabel:'Purificador de Ar', power:55, voltage:'Bivolt', efficiency:'A', procel:false, consumoMensal:9.9, icon:'🌬️', color:'#f0f9ff', tags:['philips','purificador','ar','ac1215'] },
  { id:'ap02', brand:'LG', model:'PS-R350WS', fullName:'LG PS-R350 PuriCare 360° Purificador', category:'purificador', categoryLabel:'Purificador de Ar', power:65, voltage:'Bivolt', efficiency:'A', procel:false, consumoMensal:11.7, icon:'🌬️', color:'#f0f9ff', tags:['lg','purificador','puricare','360'] },

  // ── FREEZER ───────────────────────────────────────────────────────────────
  { id:'fr01', brand:'Consul', model:'CHB53EB', fullName:'Consul CHB53EB Freezer Horizontal 285L', category:'freezer', categoryLabel:'Freezer', power:100, voltage:'Bivolt', liters:285, efficiency:'A', procel:true, consumoMensal:48.0, icon:'🧊', color:'#eff6ff', tags:['consul','freezer','horizontal','285l'] },
  { id:'fr02', brand:'Brastemp', model:'BVR28GB', fullName:'Brastemp BVR28GB Freezer Vertical 228L', category:'freezer', categoryLabel:'Freezer', power:95, voltage:'Bivolt', liters:228, efficiency:'A', procel:true, consumoMensal:45.6, icon:'🧊', color:'#eff6ff', tags:['brastemp','freezer','vertical','228l'] },
];

/**
 * Busca aparelhos por texto (modelo, marca ou nome)
 * Retorna até `limit` resultados ordenados por relevância
 */
function searchAppliances(query, limit = 8) {
  if (!query || query.trim().length < 2) return [];
  const q = query.toLowerCase().trim();
  const terms = q.split(/\s+/);

  const scored = APPLIANCES_DB.map(a => {
    let score = 0;
    const haystack = [a.model, a.brand, a.fullName, a.categoryLabel, ...a.tags].join(' ').toLowerCase();
    terms.forEach(t => {
      if (a.model.toLowerCase().includes(t)) score += 5;
      else if (a.brand.toLowerCase().includes(t)) score += 4;
      else if (a.fullName.toLowerCase().includes(t)) score += 3;
      else if (a.categoryLabel.toLowerCase().includes(t)) score += 2;
      else if (haystack.includes(t)) score += 1;
    });
    return { ...a, score };
  }).filter(a => a.score > 0);

  return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/**
 * Busca por ID
 */
function getApplianceById(id) {
  return APPLIANCES_DB.find(a => a.id === id) || null;
}

/**
 * Calcula consumo mensal estimado (kWh)
 * @param {number} powerW - potência em Watts
 * @param {number} dailyHours - horas de uso por dia
 */
function calcMonthlyKwh(powerW, dailyHours) {
  return +((powerW / 1000) * dailyHours * 30).toFixed(2);
}

/**
 * Calcula custo mensal estimado (R$)
 * @param {number} kwhMonth - consumo mensal em kWh
 * @param {number} tariff - tarifa em R$/kWh (padrão EcoFlux: 0.75)
 */
function calcMonthlyCost(kwhMonth, tariff = 0.75) {
  return +(kwhMonth * tariff).toFixed(2);
}

window.APPLIANCES_DB = APPLIANCES_DB;
window.searchAppliances = searchAppliances;
window.getApplianceById = getApplianceById;
window.calcMonthlyKwh = calcMonthlyKwh;
window.calcMonthlyCost = calcMonthlyCost;
