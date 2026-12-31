/* QInsight Inspection & NDT: the seven report forms, sketch pad, printed report (Option B) and its PDF. Used by ndt.js through window.VRF.
 * Built from the approved demo of 31 Dec 2026. Readings and results are never filled in for the inspector. */
(function () {
'use strict';
if (window.VRF) return;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dm = d => d ? d.split('-').reverse().join('.') : '';
/* The seven report formats as data: fields, form sections, report layout. Labels follow the formats Amit sent. */
let TODAY = '';
const T = (l, x) => ({ l, t: 'text', ...x }), N = (l, u, x) => ({ l, t: 'num', u, ...x }), D = (l, x) => ({ l, t: 'date', ...x }),
  P = (l, o, x) => ({ l, t: 'pick', o, ...x }), I = (l, kind, x) => ({ l, t: 'inst', kind, ...x }), TB = (l, cols, x) => ({ l, t: 'table', cols, ...x }), CH = kinds => ({ l: 'Chemical Details', t: 'chem', kinds });
const OBS = ['No relevant indication observed'], NODEV = 'No deviation observed from procedure';
const SURF = ['As Weld', 'As machined', 'As cast', 'As forged', 'As Ground'], STAGE = ['After Final Weld', 'After machining', 'After HT', 'Before HT', 'After Hydro'];
const AR = 'Accept / Reject';
const common = () => ({
  customer: T('Customer & Contact info.', { from: 1 }), location: T('Location of Testing', { from: 1 }), job: T('Job Identification', { def: 'As per Annexure A' }),
  rdate: D('Date of Report', { def: '@today' }), exam: D('Date of Examination'), receipt: D('Date of Receipt of test item'),
  dim: T('Dimensions', { def: 'As per Annexure A' }), material: T('Material*'), surf: P('Surface Condition', SURF, { multi: 1, other: 1 }), stage: P('Stage of Inspection', STAGE, { multi: 1, other: 1 }),
  dev: T('Deviation from Standard or Procedure', { def: NODEV }), clean: T('Post Cleaning by', { def: 'Cloth wiping with Cleaner' }),
  temp: N('Surface Temperature of the object', '°C'), thermo: I('Thermometer', 'temp'), result: T('Result of Examination', { q: OBS }), remarks: P('Remarks', ['Accepted', 'Not accepted'])
});
const who = t => ({ t, sig: ['Performed & Evaluated by', 'Authorised by', 'Witness by'] });
const nabl = { ulr: T('ULR No.', { auto: 1 }), uid: T('UID No.', { auto: 1 }) }, dg = { disc: T('Discipline', { def: 'Non destructive' }), group: T('Group', { def: 'Metal and Alloys' }) };
/* ---------- PT ---------- */
const ptF = o => ({ ...common(), accept: P('Acceptance Criteria', ['ASME Sec VIII Mandatory Appendix 8 Div 1 Edition 2025'], { other: 1, def: 0 }), proc: P('Procedure No.', [o.proc], { other: 1, def: 0 }),
  method: P('Method of Testing', ['Visible Solvent removable', 'Fluorescent Solvent removable']), dwell: N('Dwell Time', 'min', { def: '15' }), devt: N('Development time', 'min', { def: '10' }),
  dry1: N('Drying Time after Pre cleaning', 'min', { def: '2' }), dry2: N('Drying Time after excess removal', 'min', { def: '5' }), excess: P('Excess removal By', ['Cloth wiping with Cleaner'], { other: 1, def: 0 }),
  papp: P('Penetrant Application by', ['Spraying', 'Brushing', 'Pouring', 'Dipping/Immersion']), dapp: P('Developer Application by', ['Spraying', 'Dipping']),
  light: P('Lighting equipment used', ['White light', 'Day light', 'UV-A lamp']), lux: N('Light intensity', 'lux', { min: 1076, hint: 'Minimum 1076 lux required' }), meter: I('Light Intensity Meter Details', 'lux'), chem: CH(['Cleaner', 'Penetrant', 'Developer']) });
const ptTech = ['method', 'dwell', 'devt', 'dry1', 'dry2', 'excess', 'papp', 'dapp', 'clean', 'dev'];
const mtF = o => ({ ...common(), accept: P('Acceptance Criteria', ['ASME Sec VIII Mandatory Appendix 6 Div 1 Edition 2025'], { other: 1, def: 0 }), proc: P('Procedure No.', [o.proc], { other: 1, def: 0 }), code: T('Code /Specification', { def: 'ASME Sec V Article 7 Edition 2025' }),
  equip: I('MT Equipment No.', 'mt'), method: P('Method of Testing', ['Wet Visible', 'Wet Fluorescent', 'Dry Visible']), current: P('Type of Current', ['AC', 'DC', 'HWDC'], { other: 1, inline: 1 }), sens: T('Sensitivity Check', { q: ['Yes, by pie gauge and by lifting 4.5 kg weight', 'ASTM pie gauge'] }),
  demag: T('Demagnetization', { q: ['NA', 'AC Coil'] }), curreq: T('Current required', { q: ['NA'] }), conc: T('Concentration Check', { ph: 'e.g. 0.2 ml/100 ml' }), pole1: T('Pole Spacing For Examination', { q: ['0 - 100 mm', 'NA'] }), pole2: T('Pole Spacing For Calibration', { q: ['0 - 100 mm', 'NA'] }),
  tech: P('Testing Technique', ['Electromagnetic Yoke', 'Head shot', 'Coil shot'], { other: 1 }), light: P('Lighting equipment used', ['UVA Lamp', 'White light']), uva: N('Light intensity', '', { hint: 'µW/cm² for UVA, lux for white light' }), meter: I('Light Intensity Meter Details', 'uv'),
  drawing: T('Drawing No.& Rev.', { q: ['NA'] }), part: T('Part No.', { q: ['As per Annexure A', 'NA'] }), chem: CH(['Cleaner', 'Powder']) });
const mtTech = ['equip', 'method', 'current', 'curreq', 'tech', 'pole1', 'pole2', 'sens', 'conc', 'demag', 'clean', 'dev'];
const mtGrid = top => [...top, ['surf', 'stage'], ['accept', 'proc'], ['code', 'method'], ['equip', 'sens'], ['current', 'demag'], ['curreq', 'dev'], ['conc', 'pole1'], ['tech', 'pole2'], [['light', 'uva'], 'drawing'], ['meter', 'part'], [['temp', 'thermo'], 'clean'], { t: 'chem' }];
/* ---------- UT ---------- */
const USURF = [...SURF, 'As Rolled'], USTAGE = ['After final Weld', 'After machined', 'After cast', 'After forged', 'After Ground', 'After Rolled'];
const utF = o => { const c = common(); delete c.result; delete c.remarks; delete c.dim; delete c.job; return { ...c, customer: T('Customer', { from: 1 }), contact: T('Contact Person of Customer and Contact info.', { from: 1 }), tested: T('Tested By', { auto: 1 }), material: T('Material Specification*'), surf: P('Surface Condition', USURF, { multi: 1, other: 1 }), stage: P('Stage of Exam', USTAGE, { multi: 1, other: 1 }),
  po: T('P.O. No.', { from: 1 }), drawing: T('Drg. No. & Rev', { q: ['As per annexure', 'NA'] }), thk: T('Welding Thickness', { q: ['As per annexure', 'NA'] }), scan: T('Scanning Surface', { q: ['From Shell top surface', '100% scanning in two perpendicular directions'] }), part: T('Part No. / Heat No.', { q: ['NA'] }), wproc: T('Welding Process', { q: ['NA'] }), project: T('Project', { q: ['NA'] }), projno: T('Project No.', { q: ['NA'] }),
  equip: I('U.T. Equipment', 'ut'), probes: TB('Probe & Calibration Detail', [['sr', 'Probe Sr. No.'], ['probe', 'Probe'], ['f', 'Frequency'], ['w', 'Type / Wave'], ['size', 'Size'], ['range', 'Calibration Range'], ['gain', 'Ref. Gain'], ['tc', 'Transfer correction']], { one: 'probe' }),
  refb: T('Ref. Calibration Block', { def: 'IIW V2 Block' }), basb: T('Basic Calibration Block', { q: o.basb }), proc: P('Procedure No.', [o.proc], { other: 1, def: 0 }), accept: P('Acceptance Standard', [o.accept], { other: 1, def: 0 }), mtest: P('Method of Test', ['Contact Pulse echo'], { other: 1, def: 0 }), sgain: P('Scanning Gain', ['Reference dB + 6dB'], { other: 1, def: 0 }),
  speed: P('Scanning Speed', ['<150 mm/sec'], { def: 0 }), cover: P('Scanning Coverage', ['100% Weld + HAZ', '100%'], { other: 1 }), coup: P('Couplant Used', ['Oil', 'Water', 'Grease'], { other: 1, inline: 1 }), verify: P('Verification of Equipment (Sensitivity and Range)', ['Start of Test', 'Middle of test', 'End Of Test'], { multi: 1, all: 1, inline: 1 }),
  temp: N('Temperature of object', '°C'), tempb: N('Temperature of Cal. Block', '°C'),
  defects: TB('Defect details', [['id', 'Job Identification'], ['joint', 'Weld Joint details and identification no.'], ['ref', 'Distance from Ref. (mm)'], ['depth', 'Depth (mm)'], ['wc', 'Discontinuity distance from weld centre (mm)'], ['size', 'Size of defect (mm)'], ['amp', '% Amplitude wrt DAC/DGS'], ['type', 'Type of Defect'], ['ar', AR, 'ar']], { opt: 1, one: 'defect', hint: 'Only when there is something to record. Leave empty and the report prints "As per Annexure A".' }),
  result: T('Observation & Remark', { q: ['No relevant indication observed, hence accepted'] }), remarks: P('Overall result', ['Accepted', 'Not accepted']) }; };
const utTech = ['proc', 'accept', 'mtest', 'sgain', 'speed', 'cover', 'coup', 'verify', 'temp', 'thermo', 'tempb', 'clean', 'dev'];
const utGrid = extra => [['customer', 'tested'], ['location', 'contact'], ...extra, { h: 'Job Details' }, ['exam', 'receipt'], ['material', 'po'], ['surf', 'stage'], ['drawing', 'thk'], ['scan', 'part'], ['wproc', 'project'], ['projno', null], { h: 'U.T. Equipments Detail' }, { ut: 1 }, { t: 'probes', h: 'Probe & Calibration Detail' }, ['refb', 'basb'], { h: 'Examination Detail' }, ['proc', 'accept'], ['mtest', 'sgain'], ['speed', 'cover'], ['coup', 'verify'], [['temp', 'thermo'], 'tempb'], ['clean', 'dev'], { sk: 1 }, { t: 'defects' }, ['result']];
const NDT = {
  PT: { ...who('Liquid Penetrant Examination Report'), sig: ['Reviewed & Examined by', 'Authorised by', 'Witness by'], c: 'PT', n: 'Penetrant (PT)', lh: 'q', no: 'QINSIGHT/NDT/26-27/', fmt: 'IQS/PT/F01-R.02',
    f: { ...ptF({ proc: 'IQS/NDE/PT/02 Rev.03' }), job: T('Job Identification'), project: T('Project', { q: ['NA'] }), drawing: T('Drawing No.', { q: ['NA'] }), rows: TB('Results', [['id', 'Job Identification'], ['tag', 'Tag No.'], ['dim', 'Dimension'], ['qty', 'Quantity'], ['obs', 'Type and Location of Discontinuity', 'obs'], ['ar', 'Remark', 'ar']], { one: 'job' }) },
    s: [['Customer and job', ['customer', 'location', 'job', 'exam', 'receipt', 'rdate', 'material', 'project', 'drawing']], ['Condition and standard', ['surf', 'stage', 'accept', 'proc']], ['Technique', ptTech], ['Light, temperature and chemicals', ['light', 'lux', 'meter', 'temp', 'thermo', 'chem']], ['Results', ['rows', 'result', 'remarks']]],
    g: [['customer'], ['location'], ['job'], ['exam', 'receipt'], ['material', 'project'], ['surf', 'stage'], ['accept', 'proc'], ['drawing', 'method'], ['dwell', 'dry1'], ['devt', 'dry2'], ['excess', 'papp'], [['light', 'lux'], 'dapp'], ['meter', 'clean'], [['temp', 'thermo'], 'dev'], { t: 'chem' }, { t: 'rows' }, ['result'], ['remarks']] },
  MT: { ...who('Magnetic Particle Examination Report'), c: 'MT', n: 'Magnetic particle (MT)', lh: 'q', no: 'QINSIGHT/NDT/26-27/', fmt: 'IQS/MT/F01-R.02',
    f: { ...mtF({ proc: 'IQS/NDE/MT/04 Rev.03' }), rows: TB('Annexure A', [['id', 'Job Identification'], ['sf', 'Examined Surface'], ['stg', 'Stage of Inspection'], ['qty', 'Quantity'], ['obs', 'Observation', 'obs'], ['ar', AR, 'ar']], { one: 'job' }) },
    s: [['Customer and job', ['customer', 'location', 'job', 'exam', 'receipt', 'rdate', 'dim', 'material', 'drawing', 'part']], ['Condition and standard', ['surf', 'stage', 'accept', 'proc', 'code']], ['Technique', mtTech], ['Light, temperature and chemicals', ['light', 'uva', 'meter', 'temp', 'thermo', 'chem']], ['Results', ['rows', 'result', 'remarks']]],
    g: [...mtGrid([['customer'], ['location'], ['job'], ['exam', 'receipt'], ['dim', 'material']]), { t: 'rows', h: 'Annexure A' }, ['result'], ['remarks']] },
  VT: { ...who('Visual Examination Report'), sig: ['Evaluated by', 'Authorised by', 'Stamp & Signature'], c: 'VT', n: 'Visual (VT)', lh: 'q', no: 'QINSIGHT/NDT/26-27/', fmt: 'QInsight/VT/F01-R.01', org: 'Qinsight',
    f: { customer: T('Customer Name & Contact Person Details', { from: 1 }), exam: D('Date of Examination'), rdate: D('Report Issued on', { def: '@today' }), material: T('Material'), jobd: T('Job Details'), welder: T('Welder Name'), wno: T('Welder No'), wps: T('WPS No'), joint: T('Joint type', { ph: 'e.g. Single "V" butt joint' }), drawing: T('Drawing & revision', { q: ['NA'] }), po: T('P.O. No.', { from: 1 }),
      quality: T('Quality Requirement', { def: 'ISO 5817 Level B' }), iproc: T('Inspection Procedure', { def: 'EN ISO 17637 Ed. 2016' }), used: P('Used Equipment', ['Weld Gauge', 'Vernier caliper', 'Mirror', 'Borescope'], { multi: 1, other: 1, inline: 1 }), scope: T('Scope of Examination', { def: 'Weld joints + 10 mm on each side of weld' }), supo: T('Supplier order No.', { def: 'NA' }), inso: T("Inspector's order No.", { def: 'NA' }),
      meth: T('Method acc. with', { def: 'EN ISO 17637:2016' }), instr: T('Instruction', { opt: 1 }), dist: N('Viewing distance', 'mm'), light: P('Illuminance', ['Supplemental white light', 'Day light']), lux: N('Light intensity', 'lux'), meter: I('Lux Meter Details', 'lux'), dirn: T('Direction of Illuminance', { q: ['Approx. 60° to the weld'] }), wproc: T('Welding Process', { q: ['TIG (141)', 'SMAW (111)', 'NA'] }),
      surf: P('Surface Condition', ['As welded', 'As Ground', 'As machined'], { other: 1, inline: 1 }), temp: N('Environment Temperature', '°C'), thermo: I('Temperature measuring device', 'temp'), part: T('Part No.', { q: ['NA'] }), evac: T('Evaluation acc. with', { def: 'ISO 5817 Level B' }), pos: T('Welding Position', { ph: 'e.g. PH-L045' }), evalt: T('Evaluation', { long: 1, q: ['No relevant indication observed on both sides and over the width of the weld, hence accepted'] }),
      rows: TB('Weld results', [['id', 'Weld Marking'], ['dim', 'Dimensions Ø/ d (mm)'], ['obs', 'Observations (Type and Location of discontinuity)', 'obs'], ['ar', 'Acceptable', 'yn'], ['rep', 'Repair', '', 1], ['cust', 'Accepted by Customer', '', 1]], { one: 'weld' }), remarks: P('Result of Test', ['Accepted', 'Not accepted']) },
    s: [['Customer and job', ['customer', 'exam', 'rdate', 'material', 'jobd', 'joint', 'welder', 'wno', 'wps', 'wproc', 'pos', 'drawing', 'part', 'po', 'supo', 'inso']], ['Standard and scope', ['quality', 'iproc', 'evac', 'scope', 'used', 'surf']], ['Test technique', ['meth', 'instr', 'dist', 'light', 'lux', 'meter', 'dirn', 'temp', 'thermo']], ['Results', ['rows', 'evalt', 'remarks']]],
    g: [['customer'], ['exam', 'jobd'], ['material', 'joint'], ['welder', 'wno'], ['wps', 'wproc'], ['drawing', 'po'], ['quality', 'iproc'], ['used', 'scope'], ['supo', 'inso'], { h: 'Test Technique' }, ['meth', 'instr'], ['dist', 'dirn'], [['light', 'lux'], 'meter'], ['surf', ['temp', 'thermo']], ['part', 'pos'], ['evac'], ['evalt'], { t: 'rows' }, ['remarks'], ['rdate']] },
  UT: { ...who('Ultrasonic Examination Report'), c: 'UT', n: 'Ultrasonic (UT)', lh: 'q', no: 'QINSIGHT/NDT/26-27/', fmt: 'IQS/UT/F01-R.02', skReq: 1,
    f: { ...utF({ proc: 'IQS/NDE/UTW/01 Rev.02', accept: 'ASME Sec VIII Mandatory Appendix 12 Div 1 Edition 2025', basb: ['75 mm DAC block with 5 mm SDH'] }), rows: TB('Annexure A', [['wo', 'W.O.No.'], ['item', 'Item No.'], ['dr', 'Drawing No.'], ['se', 'SE Ref No.', '', 1], ['nz', 'Nozzle THK', '', 1], ['nsize', 'Nozzle Size', '', 1], ['joint', 'Joint'], ['area', 'Accessible Area', 'yes'], ['obs', 'Observation', 'obs'], ['ar', AR, 'ar']], { one: 'item', annex: 1 }) },
    s: [['Customer and job', ['customer', 'contact', 'location', 'tested', 'exam', 'receipt', 'rdate', 'material', 'po', 'drawing', 'thk', 'scan', 'part', 'wproc', 'project', 'projno']], ['Condition', ['surf', 'stage']], ['Equipment and probes', ['equip', 'probes', 'refb', 'basb']], ['Examination', utTech], ['Results', ['rows', 'defects', 'result', 'remarks']]], g: utGrid([]) },
  NUT: { ...who('Ultrasonic Examination Report'), nabl: 1, c: 'UT', n: 'NABL Ultrasonic (UT)', lh: 'n', no: 'IQS/NABL/NDE/26/', fmt: 'IQS/UT/F01-R.02', skReq: 1,
    f: { ...utF({ proc: 'IQS/NDE/UTF/01 Rev.04 (As per ASME Sec V Article 23 SA 388 Edition 2025)', accept: 'ASME Sec V Article 23 SA 388 Edition 2025', basb: ['Set backwall echo 80% FSH on job itself'] }), ...nabl, group: dg.group, rows: TB('Annexure A', [['id', 'Material Description'], ['dim', 'Dimension (mm)'], ['qty', 'Quantity'], ['obs', 'Observation', 'obs'], ['ar', AR, 'ar']], { one: 'item', annex: 1 }) },
    s: [['Customer and job', ['customer', 'contact', 'location', 'tested', 'ulr', 'uid', 'group', 'exam', 'receipt', 'rdate', 'material', 'po', 'drawing', 'thk', 'scan', 'part', 'wproc', 'project', 'projno']], ['Condition', ['surf', 'stage']], ['Equipment and probes', ['equip', 'probes', 'refb', 'basb']], ['Examination', utTech], ['Results', ['rows', 'defects', 'result', 'remarks']]], g: utGrid([['ulr', 'uid'], ['group']]) },
  NMT: { ...who('Magnetic Particle Examination Report'), nabl: 1, c: 'MT', n: 'NABL Magnetic particle (MT)', lh: 'n', no: 'IQS/NABL/NDE/26/', fmt: 'IQS/MT/F01-R.02',
    f: { ...mtF({ proc: 'IQS/NDE/MT/04 Rev.06' }), job: T('Job Identification'), dim: T('Dimensions'), ...nabl, uid: T('Sample UID No.', { auto: 1 }), ...dg, rows: TB('Results', [['id', 'Job Identification'], ['desc', 'Description of Job'], ['qty', 'Quantity'], ['obs', 'Observation', 'obs'], ['ar', 'Remark', 'ar']], { one: 'job' }) },
    s: [['Customer and job', ['customer', 'location', 'job', 'exam', 'receipt', 'rdate', 'ulr', 'uid', 'disc', 'group', 'dim', 'material', 'drawing', 'part']], ['Condition and standard', ['surf', 'stage', 'accept', 'proc', 'code']], ['Technique', mtTech], ['Light, temperature and chemicals', ['light', 'uva', 'meter', 'temp', 'thermo', 'chem']], ['Results', ['rows', 'result', 'remarks']]],
    g: [...mtGrid([['customer'], ['location'], ['job'], ['exam', 'receipt'], ['disc', 'group'], ['ulr', 'uid'], ['dim', 'material']]), { t: 'rows' }, ['result'], ['remarks']] },
  NPT: { ...who('Liquid Penetrant Examination Report'), nabl: 1, c: 'PT', n: 'NABL Penetrant (PT)', lh: 'n', no: 'IQS/NABL/NDE/26/', fmt: 'IQS/PT/F01-R.02',
    f: { ...ptF({ proc: 'IQS/NDE/PT/02 Rev.06' }), ...nabl, code: T('Code /Specification', { def: 'ASME BPVC Section V, Article 6 and Section VIII Div. 1 Mandatory Appendix 8, Edition 2025' }), watch: I('Stop Watch', 'watch'), rows: TB('Annexure A', [['gr', 'Subcon GRPO No.'], ['item', 'Item Code'], ['proj', 'Project', '', 1], ['mat', 'Material'], ['heat', 'Heat No.'], ['desc', 'Description'], ['qty', 'Quantity'], ['obs', 'Observations', 'obs'], ['ar', AR, 'ar']], { one: 'item', annex: 1 }) },
    s: [['Customer and job', ['customer', 'location', 'job', 'exam', 'receipt', 'rdate', 'ulr', 'uid', 'dim', 'material']], ['Condition and standard', ['surf', 'stage', 'accept', 'proc', 'code']], ['Technique', ptTech], ['Light, temperature and chemicals', ['light', 'lux', 'meter', 'watch', 'temp', 'thermo', 'chem']], ['Results', ['rows', 'result', 'remarks']]],
    g: [['customer'], ['location'], ['job'], ['exam', 'receipt'], ['dim', 'material'], ['ulr', 'uid'], ['surf', 'stage'], ['accept', 'proc'], ['code', 'method'], ['dwell', 'dry1'], ['devt', 'dry2'], ['excess', 'papp'], [['light', 'lux'], 'dapp'], ['meter', 'watch'], [['temp', 'thermo'], 'clean'], ['dev'], { t: 'chem' }, { t: 'rows', h: 'Annexure A' }, ['result'], ['remarks']] }
};
delete NDT.PT.f.dim;

/* Sketch pad: shapes kept as a list, drawn as SVG so the report stays sharp. */
const SKW = 800, SKH = 460, COL = ['#111111', '#c62828', '#1565c0', '#2e7d32'];
const r1 = n => Math.round(n * 10) / 10;
function head(x1, y1, x2, y2, c) { const a = Math.atan2(y2 - y1, x2 - x1), p = d => r1(x2 - 14 * Math.cos(a + d)) + ',' + r1(y2 - 14 * Math.sin(a + d)); return `<polygon points="${r1(x2)},${r1(y2)} ${p(.4)} ${p(-.4)}" fill="${c}"/>`; }
function shape(s, i) {
  const c = s.c || COL[0], st = `stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"`, g = `<g data-si="${i}">`; let h = '';
  if (s.k === 'pen') h = `<polyline points="${s.p.map(q => q.join(',')).join(' ')}" ${st}/>`;
  else if (s.k === 'box') h = `<rect x="${Math.min(s.x1, s.x2)}" y="${Math.min(s.y1, s.y2)}" width="${Math.abs(s.x2 - s.x1)}" height="${Math.abs(s.y2 - s.y1)}" ${st}/>`;
  else if (s.k === 'circle') h = `<ellipse cx="${(s.x1 + s.x2) / 2}" cy="${(s.y1 + s.y2) / 2}" rx="${Math.abs(s.x2 - s.x1) / 2}" ry="${Math.abs(s.y2 - s.y1) / 2}" ${st}/>`;
  else if (s.k === 'text') h = `<text x="${s.x1}" y="${s.y1}" fill="${c}" font-size="22" font-family="Calibri,Carlito,Arial,sans-serif">${esc(s.t)}</text>`;
  else h = `<line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" ${st}/>` + (s.k !== 'line' ? head(s.x1, s.y1, s.x2, s.y2, c) : '') + (s.k === 'dim' ? head(s.x2, s.y2, s.x1, s.y1, c) : '');
  return g + h + '</g>';
}
const L_ = (x1, y1, x2, y2, c, k) => ({ k: k || 'line', x1, y1, x2, y2, c }), TX = (x1, y1, t, c) => ({ k: 'text', x1, y1, t, c });
const STARTS = {
  'Butt weld': [L_(60, 180, 340, 180), L_(60, 320, 385, 320), L_(60, 180, 60, 320), L_(340, 180, 385, 320), L_(460, 180, 740, 180), L_(415, 320, 740, 320), L_(740, 180, 740, 320), L_(460, 180, 415, 320), { k: 'pen', p: [[340, 180], [370, 162], [400, 156], [430, 162], [460, 180]] }, L_(385, 320, 415, 320), L_(30, 180, 30, 320, 0, 'dim')],
  'Nozzle to shell': [L_(50, 220, 510, 220), L_(50, 380, 610, 380), L_(50, 220, 50, 380), L_(510, 220, 610, 380), { k: 'pen', p: [[510, 220], [540, 200], [575, 198], [620, 215]] }, { k: 'box', x1: 620, y1: 60, x2: 720, y2: 380 }, { k: 'box', x1: 160, y1: 185, x2: 220, y2: 220 }, { k: 'box', x1: 270, y1: 185, x2: 330, y2: 220 }, { k: 'box', x1: 380, y1: 185, x2: 440, y2: 220 }, TX(172, 210, '70°'), TX(282, 210, '60°'), TX(398, 210, '0°'), L_(190, 220, 350, 380, COL[2]), L_(350, 380, 540, 275, COL[2]), L_(300, 220, 480, 380, COL[2]), L_(480, 380, 580, 330, COL[2]), L_(410, 220, 410, 380, COL[2])],
  'Block, 0° probe': [{ k: 'box', x1: 50, y1: 200, x2: 520, y2: 330 }, { k: 'box', x1: 600, y1: 200, x2: 720, y2: 330 }, { k: 'box', x1: 90, y1: 170, x2: 130, y2: 200, c: COL[1] }, L_(110, 200, 110, 330, COL[2]), { k: 'box', x1: 720, y1: 245, x2: 750, y2: 285, c: COL[1] }, L_(600, 265, 720, 265, COL[2]), TX(145, 175, '0° Position 1'), TX(640, 185, '0° Position 2')],
  'Pipe': [{ k: 'circle', x1: 60, y1: 140, x2: 260, y2: 340 }, { k: 'circle', x1: 90, y1: 170, x2: 230, y2: 310 }, { k: 'box', x1: 340, y1: 140, x2: 740, y2: 340 }, L_(540, 140, 540, 340, COL[1]), TX(550, 130, 'Weld')]
};
const svgOf = (sk, cls) => `<svg class="${cls || ''}" viewBox="0 0 ${SKW} ${SKH}" role="img" aria-label="${esc(sk.cap || 'Sketch')}">${sk.sh.map(shape).join('')}</svg>`;
let SK = null; // open pad
function padHtml() {
  const tools = [['pen', 'Pen'], ['line', 'Line'], ['arrow', 'Arrow'], ['dim', 'Size arrow'], ['box', 'Box'], ['circle', 'Circle'], ['text', 'Text'], ['erase', 'Rub out']];
  return `<div class="pad" role="dialog" aria-modal="true" aria-label="Sketch pad"><div class="pbar"><input id="skCap" value="${esc(SK.cap)}" aria-label="Sketch title" placeholder="Sketch title, e.g. Scanning sketch"><button class="b pri" data-sk="done">Done</button></div>
  <div class="ptools">${tools.map(t => `<button data-tool="${t[0]}" class="${SK.tool === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}<span class="cols">${COL.map((c, i) => `<button data-col="${c}" class="sw ${SK.col === c ? 'on' : ''}" style="background:${c}" aria-label="${['Black', 'Red', 'Blue', 'Green'][i]}"></button>`).join('')}</span></div>
  ${SK.tool === 'text' ? '<div class="ptext"><input id="skTx" placeholder="Type the text, then tap where it goes" aria-label="Text to place" value="' + esc(SK.tx || '') + '"></div>' : ''}
  <svg id="skSvg" viewBox="0 0 ${SKW} ${SKH}">${SK.sh.map(shape).join('')}</svg>
  <div class="ptools"><button data-sk="undo" ${SK.sh.length ? '' : 'disabled'}>Undo</button><button data-sk="clear" ${SK.sh.length ? '' : 'disabled'}>Clear</button><span class="lbl">Start from</span>${Object.keys(STARTS).map(k => `<button data-start="${k}">${k}</button>`).join('')}</div></div>`;
}
function openPad(sk, done) {
  SK = { tool: 'pen', col: COL[0], cap: sk.cap || '', sh: JSON.parse(JSON.stringify(sk.sh || [])), tx: '' };
  const o = document.createElement('div'); o.className = 'vrf ov padov'; document.body.appendChild(o);
  const draw = () => { o.innerHTML = padHtml(); const s = o.querySelector('#skSvg'); s.onpointerdown = down; s.onpointermove = move; s.onpointerup = s.onpointercancel = up; const t = o.querySelector('#skTx'); if (t) { t.oninput = () => SK.tx = t.value; if (!SK.tx) t.focus(); } o.querySelector('#skCap').oninput = e => SK.cap = e.target.value; };
  let cur = null;
  const pt = e => { const s = o.querySelector('#skSvg'), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return [r1(Math.max(0, Math.min(SKW, p.x))), r1(Math.max(0, Math.min(SKH, p.y)))]; };
  const rub = e => { const el = document.elementFromPoint(e.clientX, e.clientY), g = el && el.closest('[data-si]'); if (g) { SK.sh.splice(+g.dataset.si, 1); live(); } };
  const live = () => { o.querySelector('#skSvg').innerHTML = SK.sh.concat(cur ? [cur] : []).map(shape).join(''); };
  function down(e) {
    e.preventDefault(); const [x, y] = pt(e);
    if (SK.tool === 'text') { if (SK.tx.trim()) { SK.sh.push({ k: 'text', x1: x, y1: y, t: SK.tx.trim(), c: SK.col }); SK.tx = ''; draw(); } else o.querySelector('#skTx').focus(); return; }
    if (SK.tool === 'erase') { cur = null; SK.rub = 1; rub(e); return; }
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {}
    cur = SK.tool === 'pen' ? { k: 'pen', p: [[x, y]], c: SK.col } : { k: SK.tool, x1: x, y1: y, x2: x, y2: y, c: SK.col };
  }
  function move(e) { if (SK.rub && SK.tool === 'erase') return rub(e); if (!cur) return; const [x, y] = pt(e); if (cur.k === 'pen') { const l = cur.p[cur.p.length - 1]; if (Math.hypot(l[0] - x, l[1] - y) > 2) cur.p.push([x, y]); } else { cur.x2 = x; cur.y2 = y; } live(); }
  function up() { if (SK.rub) { SK.rub = 0; draw(); return; } if (!cur) return; const c = cur; cur = null; if (c.k === 'pen' ? c.p.length > 1 : Math.hypot(c.x2 - c.x1, c.y2 - c.y1) > 5) SK.sh.push(c); draw(); }
  o.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.tool) SK.tool = b.dataset.tool; else if (b.dataset.col) SK.col = b.dataset.col; else if (b.dataset.start) SK.sh = SK.sh.concat(JSON.parse(JSON.stringify(STARTS[b.dataset.start]))); else if (b.dataset.sk === 'undo') SK.sh.pop(); else if (b.dataset.sk === 'clear') SK.sh = []; else if (b.dataset.sk === 'done') { const r = { cap: SK.cap.trim() || 'Sketch', sh: SK.sh }; o.remove(); SK = null; done(r); return; } draw(); };
  draw();
}

const CSS_ = ".vrf{--navy:#0e2841;--or:#e97132;--teal:#156082;--gr:#1f8a5b;--ln:#d5dce4;--mu:#55646f;color-scheme:light;font:16px/1.4 Calibri,Carlito,\"Segoe UI\",Arial,sans-serif;color:#1d2a35;text-align:left}.vrf *{box-sizing:border-box}.vrf button,.vrf input,.vrf select,.vrf textarea{font:inherit;color:inherit}.vrf button{cursor:pointer}.vrf [hidden]{display:none!important}.vrf :focus-visible{outline:3px solid var(--or);outline-offset:1px}.vrfw{container-type:inline-size;display:grid;grid-template-columns:minmax(0,1fr);gap:12px;max-width:1040px;margin:0 auto}\n.vrf h2{margin:0;font-size:19px;color:var(--navy);text-wrap:balance}\n.vrf .m{color:var(--mu);font-size:14px;margin:2px 0;overflow-wrap:anywhere}\n.vrf i{font-style:normal;color:var(--mu);font-weight:400;font-size:13px}\n.vrf .sp{flex:1}\n.vrf .zz \n.card{background:#fff;border-radius:14px;padding:14px 16px;box-shadow:0 1px 3px rgba(14,40,65,.12);min-width:0}\n.vrf .b,.vrf .ch,.vrf .q{border-radius:9px;border:1px solid #b9c6d2;background:#fff;color:var(--navy);min-height:42px;padding:6px 14px;font-weight:700;display:inline-flex;align-items:center;text-align:left;cursor:pointer}\n.vrf .b.pri{background:var(--navy);border-color:var(--navy);color:#fff}\n.vrf .b:disabled{background:#e8ebef;border-color:#cfd6dd;color:#5b6771}\n.vrf .q{font-weight:400;font-size:14px;min-height:34px;padding:3px 10px;border-style:dashed}\n.vrf .ch{font-weight:400;padding:4px 12px}\n.vrf .ch.on{background:var(--teal);border-color:var(--teal);color:#fff;font-weight:700}\n.vrf .ch.on.bad{background:#b3261e;border-color:#b3261e}\n.vrf .lk{border:0;background:none;color:var(--teal);font-weight:700;padding:6px 4px;min-height:36px}\n.vrf .lk.r{color:#b3261e}\n.vrf .lbl{color:var(--mu);font-size:14px;align-self:center}\n.vrf .qs,.vrf .pk,.vrf .acts{display:flex;gap:7px;flex-wrap:wrap;align-items:center}\n.vrf .qs{margin-top:8px}\n.vrf .end{justify-content:flex-end;margin-top:14px}\n.vrf .pl{font-size:13px;font-weight:700;border-radius:99px;padding:2px 10px;white-space:nowrap}\n.vrf .pl.ok{background:#e2f3ea;color:#176b46}\n.vrf .pl.no{background:#fbe6db;color:#9a3f0c}\n.vrf .pl.dr{background:#e5edf4;color:#25506f}\n.vrf .pl.nb{background:var(--navy);color:#fff}\n.vrf .vis{border-top:1px solid var(--ln);padding:12px 0 4px;margin-top:8px}\n.vrf .vh{display:flex;gap:4px 10px;flex-wrap:wrap;align-items:center}\n.vrf .rr{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px 14px;align-items:center;padding:8px 0 8px 12px;border-left:3px solid var(--ln);margin:6px 0}\n.vrf .sec{padding:0;position:relative}\n.vrf .sh{width:100%;border:0;background:none;display:flex;gap:10px;align-items:center;padding:13px 16px;text-align:left;font-size:17px;color:var(--navy)}\n.vrf .nn{background:var(--navy);color:#fff;border-radius:50%;width:26px;height:26px;display:grid;place-items:center;font-size:14px;font-weight:700;flex:none}\n.vrf .sh b{flex:1}\n.vrf .ar{width:16px}\n.vrf .ckh{position:absolute;right:150px;top:13px}\n.vrf .sh .ss{margin-left:auto}\n.vrf .sec .sh{padding-right:16px}\n.vrf .sb{padding:2px 16px 16px;border-top:1px solid var(--ln)}\n.vrf .g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 18px;margin-top:12px}\n.vrf .f{min-width:0;border-radius:9px}\n.vrf .f.w{grid-column:1/-1}\n.vrf .lb{display:block;font-weight:700;font-size:15px;margin-bottom:5px;color:var(--navy)}\n.vrf input:not([type=checkbox]),.vrf select,.vrf textarea{width:100%;border:1px solid #aebbc7;border-radius:9px;background:#fff;min-height:42px;padding:7px 10px;font-size:16px}\n.vrf input:disabled,.vrf textarea:disabled{background:#f0f2f5;color:#47545f}\n.vrf .pk+input{margin-top:7px}\n.vrf .ro{background:#eef2f6;border-radius:9px;padding:9px 10px;min-height:42px;overflow-wrap:anywhere}\n.vrf .un{display:flex;gap:8px;align-items:center}\n.vrf .un input{max-width:160px}\n.vrf .warn,.vrf .err{color:#a3410d;font-size:14px;font-weight:700}\n.vrf .err{color:#b3261e;margin-top:4px}\n.vrf .tri{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px;align-items:end}\n.vrf .tri.four{grid-template-columns:repeat(4,minmax(0,1fr))}\n.vrf .tri label{font-size:13px}\n.vrf .cm{margin-bottom:10px}\n.vrf .tr{border:1px solid var(--ln);border-radius:10px;margin-bottom:10px;overflow:hidden}\n.vrf .th{display:flex;justify-content:space-between;align-items:center;background:#eef2f6;padding:0 10px}\n.vrf .tc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:10px}\n.vrf .cl{min-width:0;display:block}\n.vrf .cl>span{display:block;font-size:14px;font-weight:700;margin-bottom:3px}\n.vrf .cl.wide{grid-column:span 2}\n.vrf .cl .q{margin-top:6px}\n.vrf .chk{display:flex;gap:10px;align-items:flex-start;margin-top:14px}\n.vrf .chk input{width:22px;height:22px;flex:none;margin:1px 0 0}\n.vrf .figsf{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:12px}\n.vrf figure{margin:0;min-width:0}\n.vrf figcaption{font-weight:700;margin-top:4px}\n.vrf .thumb{border:1px solid var(--ln);border-radius:9px;background:#fff;overflow:hidden;margin-bottom:6px}\n.vrf .thumb svg,.vrf .thumb img{display:block;width:100%;max-height:220px;object-fit:contain}\n.vrf .pdf{padding:40px 10px;text-align:center;color:var(--mu)}\n.vrf .bar{position:sticky;bottom:0;background:#fff;border-radius:14px;box-shadow:0 -2px 10px rgba(14,40,65,.18);padding:9px 12px;display:flex;gap:8px;align-items:center;z-index:5}\n.vrf .bar #left{flex:1;font-weight:700;color:#9a3f0c;white-space:nowrap}\n.vrf .fl{box-shadow:0 0 0 4px #f8d5c1}\n.vrf .hold,.vrf .okb{background:#fdf1ea;border:1px solid #eeb594;border-radius:10px;padding:10px 12px;margin:10px 0}\n.vrf .okb{background:#e8f5ee;border-color:#9fd0b7}\n.vrf .hr{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px}\n.vrf ul{margin:8px 0 0;padding-left:20px}\n.vrf li{margin:5px 0}\n.vrf.ov,.vrf .ov{position:fixed;inset:0;background:rgba(14,40,65,.5);z-index:60;display:flex;align-items:center;justify-content:center;padding:14px}\n.vrf .dlg{background:#fff;border-radius:14px;padding:16px;width:min(520px,100%);max-height:88vh;overflow:auto}\n.vrf .dlg label{display:block;font-weight:700;font-size:14px;margin:10px 0 4px}\n.vrf .dlg textarea{min-height:90px}\n.vrf .row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}\n.vrf .btn{border:1px solid var(--navy);background:#fff;color:var(--navy);border-radius:9px;min-height:42px;padding:0 16px;font-weight:700}\n.vrf .btn.pri{background:var(--navy);color:#fff}\n.vrf .cm-i{border-top:1px solid var(--ln);padding:8px 0}\n.vrf .cm-i p{margin:2px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}\n.vrf .el button{display:block;width:100%;text-align:left;border:0;border-top:1px solid var(--ln);background:none;padding:10px 2px;color:var(--teal);font-weight:700}\n.vrf.padov,.vrf .padov{padding:6px}\n.vrf .pad{background:#fff;border-radius:14px;padding:10px;width:min(980px,100%);max-height:98vh;overflow:auto;display:grid;grid-template-columns:minmax(0,1fr);gap:8px}\n.vrf .pbar{display:flex;gap:8px}\n.vrf .ptools{display:flex;gap:6px;flex-wrap:wrap;align-items:center}\n.vrf .ptools button{border:1px solid #b9c6d2;background:#fff;border-radius:8px;min-height:40px;padding:0 11px}\n.vrf .ptools button.on{background:var(--teal);color:#fff;border-color:var(--teal);font-weight:700}\n.vrf .ptools button:disabled{color:#7b8791;background:#eef1f4}\n.vrf .cols{display:flex;gap:6px;margin-left:auto}\n.vrf .ptools .sw{width:40px;padding:0;border:3px solid #fff;box-shadow:0 0 0 1px #b9c6d2}\n.vrf .ptools .sw.on{box-shadow:0 0 0 3px var(--or)}\n.vrf #skSvg{width:100%;height:auto;max-height:66vh;border:2px solid var(--navy);border-radius:8px;touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none;background:#fff linear-gradient(#e9eef3 1px,transparent 1px) 0 0/100% 5%}\n.vrf .pvw{overflow:hidden;min-width:0}\n.vrf .pvw.big{overflow:auto}\n.vrf.pvz,.vrf .pvz{width:794px;margin:0 auto;display:grid;gap:16px}\n.vrf .sheet{width:794px;min-height:1123px;background:#fff;color:#111;padding:22px 30px 14px;font:11.5px/1.25 Calibri,Carlito,Arial,sans-serif;display:flex;flex-direction:column;position:relative;box-shadow:0 1px 6px rgba(14,40,65,.3)}\n.vrf .lh{display:flex;align-items:center;gap:8px;border:1px solid #333;border-bottom:0;padding:4px 8px}\n.vrf .lh img{flex:1;min-width:0;height:108px;object-fit:contain}\n.vrf .qr{font-size:9px;text-align:center;flex:none}\n.vrf .qr span{display:block;width:62px;height:62px;border:1px solid #333;background:repeating-conic-gradient(#222 0 25%,#fff 0 50%) 0 0/12px 12px}\n.vrf .rt{border:1px solid #333;text-align:center;font-weight:700;font-size:15px;padding:2px}\n.vrf .sheet table{border-collapse:collapse;width:100%}\n.vrf .kv{table-layout:fixed}\n.vrf .kv>tbody>tr>td{border:1px solid #333;padding:2px 5px;vertical-align:middle;overflow-wrap:anywhere;width:31%}\n.vrf .kv>tbody>tr>td.l{font-weight:700;width:19%}\n.vrf .sheet .hd{font-weight:700;text-align:center;border:1px solid #333;padding:2px;background:#f3f3f3}\n.vrf .kv>tbody>tr>td.n{padding:0}\n.vrf .ticks td{padding:1px 0;border-bottom:1px solid #bbb}\n.vrf .ticks tr:last-child td{border:0}\n.vrf .ticks td:last-child{width:22px;text-align:center}\n.vrf .tk{font-size:13px}\n.vrf .gt td,.vrf .gt th{border:1px solid #333;padding:2px 4px;text-align:center;overflow-wrap:anywhere}\n.vrf .gt{font-size:11px}\n.vrf .kv .gt tr:first-child>*{border-top:0}\n.vrf .kv .gt tr>*:first-child{border-left:0}\n.vrf .kv .gt tr>*:last-child{border-right:0}\n.vrf .kv .gt tr:last-child>*{border-bottom:0}\n.vrf .apa{text-align:center;padding:4px}\n.vrf .sg{table-layout:fixed;margin-top:-1px}\n.vrf .sg td{border:1px solid #333;text-align:center;padding:3px;vertical-align:bottom;height:52px}\n.vrf .sg tr+tr td{height:auto}\n.vrf .sg .ws{height:44px;width:120px}\n.vrf .ft{margin-top:auto;padding-top:6px;font-size:10px}\n.vrf .ft p{margin:0 0 4px}\n.vrf .ft div{display:flex;justify-content:space-between}\n.vrf .ban{display:none}\n.vrf .figs{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}\n.vrf .fig{width:100%;border:1px solid #333}\n.vrf .fig .hd{border-width:0 0 1px}\n.vrf .fig.half{width:calc(50% - 4px)}\n.vrf .fig svg{display:block;width:100%;max-height:330px}\n.vrf .fig img{display:block;width:100%;max-height:270px;object-fit:contain}\n.vrf .bl{height:260px}\n.vrf .wm{position:absolute;inset:0;display:grid;place-items:center;font-size:130px;font-weight:700;color:rgba(200,60,20,.09);transform:rotate(-30deg);pointer-events:none}\n.vrf.st-b .lh,.vrf .st-b .lh{border:0}\n.vrf.st-b .rt,.vrf .st-b .rt{background:var(--navy);color:#fff;border:0;border-top:4px solid var(--or);font-size:18px;text-align:left;padding:5px 12px;margin-bottom:6px}\n.vrf.st-b .ban,.vrf .st-b .ban{display:flex;gap:12px;align-items:center;border:1px solid var(--gr);background:#e6f3ec;border-radius:6px;padding:6px 12px;margin-bottom:6px}\n.vrf .ban b{font-size:18px;color:#176b46}\n.vrf .ban.bad{border-color:#b3261e!important;background:#fbe9e7!important}\n.vrf .ban.bad b{color:#b3261e}\n.vrf.st-b .kv>tbody>tr>td,.vrf .st-b .kv>tbody>tr>td,.vrf.st-b .sg td,.vrf .st-b .sg td,.vrf.st-b .fig,.vrf .st-b .fig{border-color:#cdd6df}\n.vrf.st-b .kv>tbody>tr>td.l,.vrf .st-b .kv>tbody>tr>td.l{color:#51606d;font-weight:400;background:#f7f9fb}\n.vrf.st-b .hd,.vrf .st-b .hd{background:#e8eef4;color:var(--navy);text-align:left;padding:3px 8px;border-color:#cdd6df}\n.vrf.st-b .gt th,.vrf .st-b .gt th{background:var(--navy);color:#fff}\n.vrf.st-b .gt td,.vrf .st-b .gt td,.vrf.st-b .gt th,.vrf .st-b .gt th{border-color:#cdd6df}\n.vrf.st-b .tk,.vrf .st-b .tk{color:var(--gr)}\n@container (max-width:640px){.vrf .g2,.vrf .tc{grid-template-columns:minmax(0,1fr)}\n.vrf .cl.wide{grid-column:auto}\n.vrf .tri,.vrf .tri.four{grid-template-columns:1fr 1fr}\n.vrf .rr{grid-template-columns:minmax(0,1fr) auto}\n.vrf .rr .acts{grid-column:1/-1}\n.vrf .hr{align-items:flex-start;flex-direction:column}\n.vrf .bar{flex-wrap:wrap;gap:6px}\n.vrf .bar #left{flex:1 0 100%}\n.vrf .bar .b{padding:6px 10px;flex:1;justify-content:center}\n.vrf .ckh{position:static;display:block;padding:0 0 8px 45px}\n.vrf .sh{padding-bottom:6px;font-size:16px}\n.vrf .card{padding:12px}\n.vrf .sec{padding:0}\n.vrf .sb{padding:2px 12px 14px}\n.vrf .end .b{width:100%;justify-content:center}\n.vrf .figsf{grid-template-columns:minmax(0,1fr)}\n}@media(max-width:700px){.vrf .dev{display:none!important}\n.vrf .sp{display:none}\n}.vrf.pvz,.vrf .pvz{transform-origin:0 0}\n.vrf .t1.sheet{font-size:11px;padding-top:14px}\n.vrf .t1 .lh img{height:92px}\n.vrf .t1 .kv>tbody>tr>td{padding-top:1px;padding-bottom:1px}\n.vrf .t2.sheet{font-size:10.5px;line-height:1.18;padding-top:10px;padding-bottom:8px}\n.vrf .t2 .lh img{height:76px}\n.vrf .t2 .ticks td{padding:0}\n.vrf .t2 .gt{font-size:10px}\n.vrf .t3.sheet{font-size:9.8px;line-height:1.12}\n.vrf .t3 .lh img{height:64px}\n.vrf .t3 .sg td{height:40px}\n.vrf .t3 .tk{font-size:11px;line-height:1}\n.vrf .t3 .gt{font-size:9.5px}\n.vrf .t3 .gt td,.vrf .t3 .gt th{padding-top:1px;padding-bottom:1px}\n.vrf .bar #left.dn{color:#176b46}\n.vrf .kv col{width:31%}\n.vrf .kv col.c1{width:19%}\n.vrf .gt td,.vrf .gt th{overflow-wrap:break-word}\n\n.vrf .bar{bottom:0}@media(max-width:899px){.vrf .bar{bottom:calc(64px + env(safe-area-inset-bottom))}}\n.vrf.off{position:fixed;left:-3000px;top:0;width:794px;z-index:-1}.vrf.off .sheet{box-shadow:none}\n.vrf .lhq{justify-content:space-between;padding:2px 2px 8px;gap:20px}.vrf .lhq .ad{display:flex;flex-direction:column;gap:2px;font-size:11px;color:#44535f}.vrf .lhq b{font-size:16px;line-height:1.25;color:#0e2841}.vrf .lh.lhq img{flex:none;height:56px;width:auto}.vrf .lh{justify-content:center}.vrf .lh:not(.lhq) img{flex:0 1 auto;height:auto!important;width:auto;max-width:100%;max-height:100px;object-fit:fill}.vrf .lh .qr+img{max-width:600px}.vrf .fig img{width:auto;max-width:100%;height:auto;margin:0 auto;object-fit:fill}.vrf .qr svg{display:block;width:74px;height:74px}\n.vrf .px .figs{margin:8px 0}.vrf .sheet .hold{font-size:12px}\n";
/* ---------- the printed report (Option B), built from the same field list ---------- */
const ok = '<b class="tk">✓</b>';
const instOf = (rep, k) => { const x = rep.v[k]; return x && typeof x === 'object' ? x : null; };
const chemOf = x => x && typeof x === 'object' ? x : null;
const mon = s => s ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+s.slice(5, 7) - 1] + '-' + s.slice(2, 4) : '';
function valHtml(rep, k) {
  if (Array.isArray(k)) return k.map(x => valHtml(rep, x)).filter(Boolean).join(', ');
  const f = NDT[rep.m].f[k]; let v = rep.v[k]; if (!f) return '';
  if (k === 'ulr') v = rep.ulr || 'Given on approval'; if (k === 'uid') v = rep.uid || 'Given on approval';
  if (f.t === 'date') return dm(v);
  if (f.t === 'num') return v ? esc(v) + ' ' + esc(k === 'uva' ? ((rep.v.light || {}).s || [])[0] === 'White light' ? 'lux' : 'µW/cm²' : f.u) : '';
  if (f.t === 'inst') { const i = instOf(rep, k); return i ? esc([i.n, i.m, i.s].filter(Boolean).join(' ')) + (i.due ? '<br>Cal. due: ' + dm(i.due) : '') : ''; }
  if (f.t === 'pick') {
    const s = (v && v.s) || [], ot = s.includes('Other');
    if (f.o.length === 1 && !f.other) return s.length ? esc(f.o[0]) + ' ' + ok : '';
    if (k === 'remarks' || k === 'light') return esc(s.join(', '));
    if (f.inline) return f.o.map(o => esc(o) + (s.includes(o) ? ' ' + ok : '')).join(' &nbsp; ') + (f.other ? '<br>Other (Specify): ' + (ot ? esc(v.o) + ' ' + ok : 'NA') : '');
    return '<table class="ticks">' + f.o.map(o => `<tr><td>${esc(o)}</td><td>${s.includes(o) ? ok : ''}</td></tr>`).join('') + (f.other ? `<tr><td>Other (Specify): ${ot ? esc(v.o) : 'NA'}</td><td>${ot ? ok : ''}</td></tr>` : '') + '</table>';
  }
  return esc(v || '').replace(/\n/g, '<br>');
}
const labOf = (rep, k) => { const f = NDT[rep.m].f, a = Array.isArray(k) ? k[0] : k; return a === 'light' && Array.isArray(k) ? (rep.m === 'VT' ? 'Illuminance Intensity' : 'Lighting equipment used & Intensity') : f[a].l; };
const trRow = (f, r, i) => `<tr><td>${i + 1}</td>${f.cols.map(c => `<td>${esc(r[c[0]] || '-')}</td>`).join('')}</tr>`;
const thRow = f => `<tr><th>Sr. No.</th>${f.cols.map(c => `<th>${esc(c[1])}</th>`).join('')}</tr>`;
const tblHtml = (f, rows) => `<table class="gt">${thRow(f)}${rows.map((r, i) => trRow(f, r, i)).join('')}</table>`;
const hasEnd = rep => rep.sk.length || rep.att.length || rep.blank;
/* QInsight letterhead: only the QInsight logo, company name in capitals at 12 points (Amit, 31 Dec 2026) */
const letterQ = () => `<div class="lh lhq"><div class="ad"><b>QINSIGHT CONSOL PRIVATE LIMITED</b><span>Office No. 508, 5th Floor, Building No. 1, Siddharth Towers, S. No. 12/3B, Kothrud, Pune 411 038, India</span><span>support@iqs-ndt.org · www.iqs-ndt.org · +91 96899 28561</span></div><img src="logo.png" alt="QInsight"></div>`;
function qrSvg(t) { try { const q = window.qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let p = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c} ${r}h1v1h-1z`; return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" shape-rendering="crispEdges"><path fill="#111" d="${p}"/></svg>`; } catch (e) { return ''; } }
/** All sheets as HTML. force: the result rows go to Annexure A because they do not fit on page 1. The sheets are then split to A4 by pages(). */
function reportHtml(rep, force) {
  const M = NDT[rep.m], v = rep.v, rows = v.rows || [], annex = M.f.rows.annex || force, two = annex || hasEnd(rep), appr = rep.st === 'Approved';
  const qr = M.nabl && rep.ulr ? qrSvg('ULR ' + rep.ulr + '\nReport ' + rep.no + '\nUID ' + rep.uid + '\nDate ' + dm(v.rdate)) : '';
  const lh = (M.lh === 'q' ? letterQ() : `<div class="lh">${qr ? `<div class="qr">${qr}</div>` : ''}<img src="vr-lh-${M.lh}.png" alt="Insight Quality Services letterhead"></div>`) + `<div class="rt">${esc(M.t)}</div>`;
  const no = `<table class="kv"><tr><td class="l">Report No.</td><td>${esc(rep.no || 'Given on approval')}</td><td class="l">Date of Report</td><td>${dm(v.rdate)}</td></tr></table>`;
  const sig = `<table class="sg"><tr><td>${rep.signed ? '<b>' + esc(rep.who) + '</b><br>NDE ' + M.c + ' Level ' + esc(rep.lvl || '') + '<br>Date: ' + dm(v.rdate) : ''}</td><td>${appr ? '<b>' + esc(rep.apBy) + '</b><br>Date: ' + dm(rep.apOn) : ''}</td><td>${rep.wsign && rep.wsign.sh.length ? svgOf(rep.wsign, 'ws') + '<br>' : ''}${esc(rep.wname || '')}</td></tr><tr>${M.sig.map(s => `<td><b>${s}</b></td>`).join('')}</tr></table>`;
  const row = r => {
    if (r.h && !r.t) return `<tr><td colspan="4" class="hd">${esc(r.h)}</td></tr>`;
    if (r.ut) { const i = instOf(rep, 'equip') || {}; return `<tr><td class="l">Make</td><td>${esc(i.n || '')}</td><td class="l">Serial No.</td><td>${esc(i.s || '')}</td></tr><tr><td class="l">Model</td><td>${esc(i.m || '')}</td><td class="l">Calibration Due Date</td><td>${dm(i.due)}</td></tr>`; }
    if (r.sk) return `<tr><td class="l">Scanning Sketch</td><td colspan="3">As per Annexure A</td></tr>`;
    if (r.t === 'chem') return `<tr><td colspan="4" class="n"><table class="gt"><tr><th>Chemical Details</th><th>Manufacture</th><th>Product Code</th><th>Lot No</th><th>Expiry Date</th></tr>${M.f.chem.kinds.map(k => { const c = chemOf((v.chem || {})[k]) || {}; return `<tr><td>${k} used</td><td>${esc(c.n || '')}</td><td>${esc(c.p || '')}</td><td>${esc(c.lot || '')}</td><td>${mon(c.exp)}</td></tr>`; }).join('')}</table></td></tr>`;
    if (r.t) { const f = M.f[r.t], rw = v[r.t] || [], h = r.h ? `<tr><td colspan="4" class="hd">${esc(r.h)}</td></tr>` : ''; const body = r.t === 'rows' && annex || !rw.length ? '<div class="apa">' + (r.t === 'probes' ? '' : 'As Per Annexure A') + '</div>' : tblHtml(f, rw); return h + `<tr><td colspan="4" class="n">${body}</td></tr>`; }
    if (r.length === 1) return `<tr><td class="l">${esc(labOf(rep, r[0]))}</td><td colspan="3">${valHtml(rep, r[0])}</td></tr>`;
    return '<tr>' + r.map(k => k ? `<td class="l">${esc(labOf(rep, k))}</td><td>${valHtml(rep, k)}</td>` : '<td></td><td></td>').join('') + '</tr>';
  };
  const disc = '<p><b>Disclaimer:</b> Above results are solely based on above tested item. This report shall not be reproduced except in full without approval of ' + (M.org || 'IQS') + ' to provide assurance that parts of a report are not taken out of context.<br>* Information as provided by the customer</p>';
  const foot = first => `<div class="ft">${first ? disc : ''}<div><span class="pgn"></span><span class="eor"></span><span>Format No. ${M.fmt}</span></div></div>`;
  const res = ((v.remarks || {}).s || [])[0], bad = res === 'Not accepted', wm = appr ? '' : `<div class="wm">${rep.st === 'Submitted' ? '' : 'DRAFT'}</div>`;
  const p1 = `<div class="sheet p1">${wm}${lh}${res ? `<div class="ban ${bad ? 'bad' : ''}"><b>${bad ? 'NOT ACCEPTED' : 'ACCEPTED'}</b><span>${esc(v.result || v.evalt || '')}</span></div>` : ''}${no}<table class="kv"><colgroup><col class="c1"><col><col class="c1"><col></colgroup>${M.g.map(row).join('')}</table>${sig}${foot(1)}</div>`;
  if (!two) return p1;
  const pics = rep.sk.map(s => `<div class="fig"><div class="hd">${esc(s.cap)}</div>${svgOf(s)}</div>`).join('') + rep.att.map(a => `<div class="fig half"><div class="hd">${esc(a.cap || a.name)}</div>${/^data:image/.test(a.url || '') ? `<img src="${a.url}" alt="${esc(a.cap || a.name)}">` : `<div class="apa">${esc(a.name)}<br>PDF pages follow after the last page</div>`}</div>`).join('') + (rep.blank ? '<div class="fig"><div class="hd">Sketch</div><div class="bl"></div></div>' : '');
  return p1 + `<div class="sheet px">${wm}${lh}${no}${annex ? `<div class="hd">Annexure A</div>${tblHtml(M.f.rows, rows)}` : '<div class="hd">Sketches and photos</div>'}<div class="figs">${pics}</div>${sig}${foot()}</div>`;
}
const A4H = 1123;
/** Draws the sheets into z and splits them so that none is longer than A4. */
function pages(z, rep) {
  const over = s => s.offsetHeight > A4H + 1, tight = s => ['t1', 't2', 't3'].some(c => { if (!over(s)) return true; s.classList.add(c); return !over(s); }) || !over(s);
  z.innerHTML = reportHtml(rep);
  if (!NDT[rep.m].f.rows.annex && !tight(z.querySelector('.p1'))) z.innerHTML = reportHtml(rep, true);
  tight(z.querySelector('.p1'));
  let s = z.querySelector('.px'), guard = 0;
  while (s && over(s) && guard++ < 60) {
    const nx = s.cloneNode(true), T = s.querySelector(':scope>.gt'), nT = nx.querySelector(':scope>.gt'), F = s.querySelector('.figs'), nF = nx.querySelector('.figs');
    nF.innerHTML = ''; if (nT) [...nT.rows].slice(1).forEach(r => r.remove()); let moved = 0;
    while (over(s) && F.children.length && (F.children.length > 1 || (T && T.rows.length > 1))) { nF.insertBefore(F.lastElementChild, nF.firstChild); moved++; }
    while (over(s) && T && T.rows.length > 2) { const b = nT.tBodies[0]; b.insertBefore(T.rows[T.rows.length - 1], b.rows[1] || null); moved++; }
    if (!moved) break;
    if (nT && nT.rows.length < 2) { const h = nT.previousElementSibling; nT.remove(); if (h && h.classList.contains('hd')) h.textContent = 'Sketches and photos'; }
    s.after(nx); s = nx;
  }
  const L = [...z.querySelectorAll('.sheet')], pdf = rep.att.some(a => /^data:application\/pdf/.test(a.url || ''));
  L.forEach((p, i) => { p.querySelector('.pgn').textContent = 'Page ' + (i + 1) + ' of ' + L.length; p.querySelector('.eor').textContent = i < L.length - 1 ? '' : pdf ? 'Attached PDF pages follow' : 'End of report'; });
  return L;
}
const libs = {};
const lib = (f, g) => window[g] ? Promise.resolve(window[g]) : libs[f] || (libs[f] = new Promise((y, n) => { const s = document.createElement('script'); s.src = f; s.onload = () => y(window[g]); s.onerror = () => { delete libs[f]; n(new Error('A part of the app could not load. Check the connection and try again.')); }; document.head.appendChild(s); }));
const b64u8 = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
const u8b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
const imgsReady = z => Promise.all([...z.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
/** Sheets of HTML (794 px wide) to a PDF, one A4 page each. extra: data URLs of PDFs to add at the end. Returns base64. */
async function sheetsPdf(draw, title, extra) {
  const [h2c, PL] = await Promise.all([lib('html2canvas.min.js', 'html2canvas'), lib('pdf-lib.min.js', 'PDFLib')]);
  const z = document.createElement('div'); z.className = 'vrf pvz st-b off'; document.body.appendChild(z);
  try {
    draw(z); await imgsReady(z); const L = draw(z) || [...z.querySelectorAll('.sheet')]; await imgsReady(z);   // drawn twice: the pictures have their size only after loading
    const doc = await PL.PDFDocument.create(); doc.setTitle(title || 'Report'); doc.setCreator('QInsight');
    for (const s of L) {
      const c = await h2c(s, { scale: 2, backgroundColor: '#ffffff', logging: false, useCORS: true, windowWidth: 1200 }), j = await doc.embedJpg(c.toDataURL('image/jpeg', .9)), k = Math.min(595.28 / j.width, 841.89 / j.height), p = doc.addPage([595.28, 841.89]);
      p.drawImage(j, { x: (595.28 - j.width * k) / 2, y: 841.89 - j.height * k, width: j.width * k, height: j.height * k }); c.width = c.height = 0;
    }
    for (const u of extra || []) { const x = await PL.PDFDocument.load(b64u8(u.split(',')[1]), { ignoreEncryption: true }); (await doc.copyPages(x, x.getPageIndices())).forEach(p => doc.addPage(p)); }
    return u8b64(await doc.save());
  } finally { z.remove(); }
}
async function makePdf(rep) { if (NDT[rep.m].nabl) await lib('qrcode.js', 'qrcode'); return sheetsPdf(z => pages(z, rep), (rep.no || 'Report') + ' ' + NDT[rep.m].t, rep.att.map(a => a.url).filter(u => /^data:application\/pdf/.test(u || ''))); }

/* ---------- a report: new, checks ---------- */
const clone = o => JSON.parse(JSON.stringify(o));
let X = null;   // the open report: { rep, ctx, host, sec, view, big }
const setDates = c => { TODAY = c.today; };
function mkRep(c) {
  const m = c.r.k, M = NDT[m], v = {}, o = c.order || {}, n = c.visit.need || {}, cust = o.client || n.client || '', con = [o.contact || n.contact, o.phone].filter(Boolean).join(', ');
  for (const k in M.f) { const f = M.f[k]; v[k] = f.t === 'pick' ? { s: f.def != null ? [f.o[f.def]] : [], o: '' } : f.t === 'table' ? [] : f.t === 'chem' ? {} : f.def === '@today' ? c.today : f.def || ''; }
  v.customer = m === 'UT' || m === 'NUT' ? cust : [cust, con].filter(Boolean).join(', '); if (M.f.contact) v.contact = [con, o.email].filter(Boolean).join(', ');
  if (M.f.location) v.location = o.place || n.place || ''; if (M.f.po) v.po = o.po || ''; v.exam = c.visit.start; if (M.f.tested) v.tested = c.visit.people.filter(p => p.role === 'Inspector').map(p => p.name).join(', ');
  return { m, v, sk: [], att: [], blank: false, wname: '', wsign: null, signed: false, who: c.me.name, lvl: c.level || '' };
}
/* numbers and approval always come from the server record */
const stamp = (rep, r) => Object.assign(rep, { no: r.no || '', ulr: r.ulr || '', uid: r.uid || '', st: r.st, apBy: r.apBy || '', apOn: r.apOn || '', who: r.by && (r.st === 'Submitted' || r.st === 'Approved') ? r.by : rep.who });
const SETUP = ['equip', 'meter', 'thermo', 'watch', 'chem', 'method', 'papp', 'dapp', 'light', 'current', 'tech', 'pole1', 'pole2', 'basb', 'probes', 'coup', 'cover', 'used', 'dirn'];
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
function keepSetup(rep) { const o = {}; SETUP.forEach(k => { if (rep.v[k] !== undefined) o[k] = rep.v[k]; }); try { localStorage.setItem('vrfSetup:' + rep.m, JSON.stringify(o)); } catch (e) {} }
const regOf = kind => (X.ctx.reg || []).filter(r => r.k === kind);
const pick4 = (r, ks) => { const o = { id: r.id }; ks.forEach(k => { if (r[k]) o[k] = r[k]; }); return o; };
/* photos and drafts are kept on the device (IndexedDB) while the form is being filled */
const DBX = (mode, fn) => new Promise(y => { try { const q = indexedDB.open('qtsNdt', 1); q.onupgradeneeded = () => q.result.createObjectStore('r'); q.onerror = () => y(null); q.onsuccess = () => { try { const t = q.result.transaction('r', mode), g = fn(t.objectStore('r')); t.oncomplete = () => { y(g ? g.result : null); q.result.close(); }; t.onerror = t.onabort = () => { y(null); q.result.close(); }; } catch (e) { y(null); } }; } catch (e) { y(null); } });
const local = { get: id => DBX('readonly', s => s.get(id)), put: (id, o) => DBX('readwrite', s => s.put(o, id)), del: id => DBX('readwrite', s => s.delete(id)) };
let tm = 0; const save = () => { const x = X; clearTimeout(tm); if (!x || x.ro) return; tm = setTimeout(() => local.put(x.ctx.r.id, { rep: clone(x.rep), at: Date.now() }), 400); };
function check(rep) {
  const M = NDT[rep.m], v = rep.v, E = [], add = (k, t) => E.push({ k, t }), ex = v.exam || TODAY, vis = X && X.ctx.visit;
  for (const k in M.f) {
    const f = M.f[k], x = v[k]; if (k === 'ulr' || k === 'uid' || (f.opt && f.t !== 'table')) continue;
    if (f.t === 'pick') { if (!x.s.length) add(k, f.l + ': pick one'); else if (x.s.includes('Other') && !x.o.trim()) add(k, f.l + ': say what "Other" is'); else if (f.all && x.s.length < f.o.length) add(k, f.l + ': all three checks are needed'); }
    else if (f.t === 'inst') { const i = instOf(rep, k); if (!i || !i.n || !i.s || !i.due) add(k, f.l + ': choose the instrument'); else if (i.due < ex) add(k, f.l + ': calibration was due on ' + dm(i.due) + ', before the examination'); }
    else if (f.t === 'chem') f.kinds.forEach(c => { const y = chemOf(x[c]); if (!y || !y.n || !y.lot || !y.exp) add(k, c + ': choose the batch'); else if (y.exp < ex.slice(0, 7)) add(k, c + ': batch expired in ' + mon(y.exp)); });
    else if (f.t === 'table') { if (!x.length && !f.opt) add(k, f.l + ': add at least one ' + f.one); x.forEach((r, i) => { const miss = f.cols.filter(c => !c[3] && !String(r[c[0]] || '').trim()); if (miss.length) add(k, f.l + ', row ' + (i + 1) + ': ' + miss.map(c => c[1]).join(', ')); }); }
    else if (!String(x || '').trim()) add(k, f.l);
  }
  if (v.exam && v.exam > TODAY) add('exam', 'Date of Examination is in the future');
  if (vis && v.exam && (v.exam < vis.start || v.exam > vis.end)) add('exam', 'Date of Examination is outside the visit dates');
  if (v.receipt && v.exam && v.receipt > v.exam) add('receipt', 'The item was received after it was examined');
  if (v.rdate && v.exam && v.rdate < v.exam) add('rdate', 'The report date is before the examination');
  const rej = (v.rows || []).concat(v.defects || []).some(r => r.ar === 'Reject' || r.ar === 'No'), rm = v.remarks.s[0];
  if (rej && rm === 'Accepted') add('remarks', 'A row is rejected, but the overall result says Accepted'); if (!rej && rm === 'Not accepted') add('remarks', 'The overall result says Not accepted, but no row is rejected');
  if (rm === 'Not accepted' && /accepted/i.test(v.result || v.evalt || '') && !/not accepted/i.test(v.result || v.evalt || '')) add(v.evalt ? 'evalt' : 'result', 'The remark says accepted, but the overall result says Not accepted');
  if (M.skReq && !rep.sk.length && !rep.att.length) add('_sk', 'Scanning sketch: draw it or attach it');
  if (!rep.lvl) add('_sign', 'Choose your certification level'); if (!rep.signed) add('_sign', 'Confirm that you performed and evaluated the test');
  return E;
}
const secOf = (M, k) => k === '_sk' ? 'sk' : k === '_sign' ? 'sign' : M.s.findIndex(s => s[1].includes(k));

/* ---------- the form ---------- */
function fld(rep, k) {
  const f = NDT[rep.m].f[k], v = rep.v[k], id = 'f_' + k, q = (f.q || []).map(o => `<button class="q" data-q="${k}" data-v="${esc(o)}">${esc(o)}</button>`).join(''), cls = 'f' + (['table', 'chem'].includes(f.t) || f.long || k === 'customer' || (f.t === 'pick' && (f.o.length > 3 || f.o[0].length > 30)) ? ' w' : ''), auto = k === 'ulr' || k === 'uid';
  let h = '';
  if (f.t === 'text') h = auto ? `<div class="ro">${esc(rep[k] || 'Given by the app when you submit')}</div>` : (f.long ? `<textarea id="${id}" data-k="${k}" rows="2">${esc(v)}</textarea>` : `<input id="${id}" data-k="${k}" value="${esc(v)}" placeholder="${esc(f.ph || '')}">`) + (q ? `<div class="qs">${q}</div>` : '');
  else if (f.t === 'num') h = `<div class="un"><input id="${id}" data-k="${k}" inputmode="decimal" value="${esc(v)}"><span>${esc(k === 'uva' ? '' : f.u)}</span></div>${f.hint ? `<div class="m">${esc(f.hint)}</div>` : ''}<div class="warn" id="w_${k}">${numWarn(f, v)}</div>`;
  else if (f.t === 'date') h = `<input type="date" id="${id}" data-k="${k}" value="${esc(v)}">`;
  else if (f.t === 'pick') h = `<div class="pk">${f.o.concat(f.other ? ['Other'] : []).map(o => `<button class="ch ${v.s.includes(o) ? 'on' : ''}" aria-pressed="${v.s.includes(o)}" data-pk="${k}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>${v.s.includes('Other') ? `<input data-ko="${k}" aria-label="${esc(f.l)}, other" placeholder="Specify" value="${esc(v.o)}">` : ''}`;
  else if (f.t === 'inst') { const i = instOf(rep, k), o = i && !i.id, ex = rep.v.exam || TODAY, R = regOf(f.kind); h = `<select id="${id}" data-in="${k}"><option value="">Choose</option>${i && i.id && !R.some(x => x.id === i.id) ? `<option value="${esc(i.id)}" selected>${esc([i.n, i.m, i.s].filter(Boolean).join(' '))}</option>` : ''}${R.map(x => `<option value="${esc(x.id)}" ${i && i.id === x.id ? 'selected' : ''}>${esc([x.n, x.m, x.s].filter(Boolean).join(' '))} · due ${dm(x.due)}${x.due < ex ? ' · OVERDUE' : ''}</option>`).join('')}<option value="_" ${o ? 'selected' : ''}>Not in the list, type it</option></select>${o ? `<div class="tri ${f.kind === 'ut' ? 'four' : ''}"><input data-io="${k}.n" placeholder="Make" aria-label="Make" value="${esc(i.n)}">${f.kind === 'ut' ? `<input data-io="${k}.m" placeholder="Model" aria-label="Model" value="${esc(i.m)}">` : ''}<input data-io="${k}.s" placeholder="Serial / ID No." aria-label="Serial No." value="${esc(i.s)}"><label>Cal. due<input type="date" data-io="${k}.due" value="${esc(i.due)}"></label></div>` : ''}${i && i.due && i.due < ex ? `<div class="err">Calibration was due on ${dm(i.due)}. Choose a valid instrument.</div>` : ''}`; }
  else if (f.t === 'chem') h = f.kinds.map(c => { const y = chemOf(v[c]), o = y && !y.id, ex = (rep.v.exam || TODAY).slice(0, 7), R = regOf(c); return `<div class="cm"><label for="c_${c}">${c} used</label><select id="c_${c}" data-ch="${c}"><option value="">Choose the batch</option>${y && y.id && !R.some(x => x.id === y.id) ? `<option value="${esc(y.id)}" selected>${esc(y.n + ' ' + y.p)}</option>` : ''}${R.map(z => `<option value="${esc(z.id)}" ${y && y.id === z.id ? 'selected' : ''}>${esc(z.n + ' ' + z.p)} · lot ${esc(z.lot)} · ${mon(z.exp)}${z.exp < ex ? ' · EXPIRED' : ''}</option>`).join('')}<option value="_" ${o ? 'selected' : ''}>Not in the list, type it</option></select>${o ? `<div class="tri four"><input data-co="${c}.n" placeholder="Manufacture" aria-label="Manufacture" value="${esc(y.n)}"><input data-co="${c}.p" placeholder="Product code" aria-label="Product code" value="${esc(y.p)}"><input data-co="${c}.lot" placeholder="Lot No" aria-label="Lot No" value="${esc(y.lot)}"><label>Expiry<input type="month" data-co="${c}.exp" value="${esc(y.exp)}"></label></div>` : ''}${y && y.exp && y.exp < ex ? `<div class="err">This batch expired in ${mon(y.exp)}. Choose another.</div>` : ''}</div>`; }).join('');
  else if (f.t === 'table') { const pre = k === 'probes' ? regOf('probe') : []; h = `${f.hint ? `<p class="m">${esc(f.hint)}</p>` : ''}${v.map((r, i) => `<div class="tr" data-row="${i}"><div class="th"><b>${i + 1}</b><span class="acts"><button class="lk" data-dup="${k}.${i}">Copy row</button><button class="lk r" data-del="${k}.${i}">Remove</button></span></div><div class="tc">${f.cols.map(c => cell(k, i, c, r[c[0]])).join('')}</div></div>`).join('')}<div class="qs"><button class="b" data-add="${k}">+ Add ${f.one}</button>${pre.map((p, i) => `<button class="q" data-preset="${k}.${i}">+ ${esc(p.probe)} (${esc(p.sr)})</button>`).join('')}</div>${k === 'rows' ? '<p class="m">Many items? Copy the rows in Excel and paste them into the first box; the columns fill in order.</p>' : ''}`; }
  const lb = ['text', 'num', 'date', 'inst'].includes(f.t) && !auto;
  return `<div class="${cls}" id="fx_${k}"><${lb ? 'label for="' + id + '"' : 'div'} class="lb">${esc(f.l)}${f.opt ? ' <i>optional</i>' : ''}</${lb ? 'label' : 'div'}>${h}</div>`;
}
const numWarn = (f, v) => f.min && v && +v < f.min ? 'Below the ' + f.min + ' ' + f.u + ' minimum' : '';
function cell(k, i, c, x) {
  const n = `data-c="${k}.${i}.${c[0]}"`, L = `<span>${esc(c[1])}${c[3] ? ' <i>optional</i>' : ''}</span>`;
  if (['ar', 'yn', 'yes'].includes(c[2])) return `<div class="cl">${L}<div class="pk">${(c[2] === 'ar' ? ['Accept', 'Reject'] : ['Yes', 'No']).map(o => `<button class="ch ${x === o ? 'on' + (c[2] !== 'yes' && (o === 'Reject' || o === 'No') ? ' bad' : '') : ''}" aria-pressed="${x === o}" data-cp="${k}.${i}.${c[0]}" data-v="${o}">${o}</button>`).join('')}</div></div>`;
  return `<label class="cl ${c[2] === 'obs' ? 'wide' : ''}">${L}<input ${n} value="${esc(x)}">${c[2] === 'obs' && !x ? `<button class="q" data-cp="${k}.${i}.${c[0]}" data-v="${OBS[0]}">${OBS[0]}</button>` : ''}</label>`;
}
const secSt = n => n ? `<span class="pl no">${n} left</span>` : '<span class="pl ok">Done</span>';
function cnt(rep) { const M = NDT[rep.m], c = {}; check(rep).forEach(e => { const s = secOf(M, e.k); c[s] = (c[s] || 0) + 1; }); return c; }
function vForm() {
  const rep = X.rep, c0 = X.ctx, M = NDT[rep.m], c = cnt(rep), tot = Object.values(c).reduce((a, b) => a + b, 0);
  const sec = (i, t, body) => { const o = X.sec[i] !== undefined ? X.sec[i] : i === 0; return `<section class="card sec ${o ? 'open' : ''}" id="s_${i}"><button class="sh" data-sec="${i}" aria-expanded="${o}"><span class="nn">${typeof i === 'number' ? i + 1 : i === 'sk' ? M.s.length + 1 : M.s.length + 2}</span><b>${esc(t)}</b><span class="ss" id="ss_${i}">${i === 'sk' && !c[i] && !hasEnd(rep) ? '<span class="pl dr">Optional</span>' : secSt(c[i])}</span><span class="ar">${o ? '▴' : '▾'}</span></button>${o ? `<div class="sb">${body}</div>` : ''}</section>`; };
  return `<div class="card"><button class="lk" data-back="1">‹ Back</button><h2>${esc(M.t)}${M.nabl ? ' <span class="pl nb">NABL</span>' : ''}</h2><p class="m">${esc(c0.title)} · ${esc(M.fmt)}</p>${c0.r.back && c0.r.st === 'Sent back' ? `<div class="hold"><b>To correct:</b> ${esc(c0.r.back)}</div>` : ''}
    <div class="qs">${lsGet('vrfSetup:' + rep.m) ? `<button class="b" data-setup="1">Same set-up as my last ${M.c} report</button>` : ''}<label class="b">Upload a finished PDF instead<input type="file" accept="application/pdf,.pdf" data-up="1" hidden></label></div></div>
  ${M.s.map((s, i) => sec(i, s[0], `<div class="g2">${s[1].map(k => fld(rep, k)).join('')}</div>`)).join('')}
  ${sec('sk', M.skReq ? 'Scanning sketch and photos' : 'Sketches and photos', skHtml(rep))}
  ${sec('sign', 'Sign', `<div class="f" style="margin-top:12px"><div class="lb">My certification level in ${M.c}</div><div class="pk">${['I', 'II', 'III'].map(l => `<button class="ch ${rep.lvl === l ? 'on' : ''}" aria-pressed="${rep.lvl === l}" data-lvl="${l}">Level ${l}</button>`).join('')}</div></div><label class="chk"><input type="checkbox" data-sign="1" ${rep.signed ? 'checked' : ''}><span>I, <b>${esc(rep.who)}</b>, performed and evaluated this test.</span></label><div class="g2"><div class="f"><label class="lb" for="wn">Witness by <i>optional</i></label><input id="wn" data-wn="1" placeholder="Name and company" value="${esc(rep.wname)}"></div><div class="f"><div class="lb">Witness signature <i>optional</i></div>${rep.wsign && rep.wsign.sh.length ? `<div class="thumb">${svgOf(rep.wsign)}</div>` : ''}<button class="b" data-ws="1">${rep.wsign ? 'Sign again' : 'Sign on screen'}</button></div></div><p class="m">"Authorised by" is filled when ${esc(c0.ad)} approves the report.</p>`)}
  <div class="bar"><span id="left" class="${tot ? '' : 'dn'}">${tot ? tot + ' left' : 'Complete'}</span><button class="b" data-savex="1">Save draft</button><button class="b" data-pv="1">Preview</button><button class="b pri" data-send="1">Submit</button></div>`;
}
function skHtml(rep) {
  return `<div class="figsf">${rep.sk.map((s, i) => `<figure><div class="thumb">${svgOf(s)}</div><figcaption>${esc(s.cap)}</figcaption><div class="qs"><button class="b" data-ske="${i}">Edit</button><button class="lk r" data-skd="${i}">Remove</button></div></figure>`).join('')}${rep.att.map((a, i) => `<figure><div class="thumb">${/^data:image/.test(a.url) ? `<img src="${a.url}" alt="">` : `<div class="pdf">PDF<br>${esc(a.name)}</div>`}</div><input data-ac="${i}" aria-label="Caption" placeholder="Caption" value="${esc(a.cap)}"><div class="qs"><button class="lk r" data-ad="${i}">Remove</button></div></figure>`).join('')}</div>
  <div class="qs"><button class="b pri" data-skn="1">Draw a sketch</button><label class="b">Attach sketch or photo<input type="file" accept="image/*,application/pdf" multiple data-at="1" hidden></label></div>
  <label class="chk"><input type="checkbox" data-bl="1" ${rep.blank ? 'checked' : ''}><span>Leave an empty sketch box in the report, to draw by hand after printing</span></label>`;
}
function vView() {
  return `<div class="card"><button class="lk" data-${X.ro ? 'back' : 'form'}="1">‹ ${X.ro ? 'Back' : 'Back to the form'}</button><h2>${esc(NDT[X.rep.m].t)}</h2><p class="m">${esc(X.ctx.title)}${X.rep.st === 'Approved' || X.rep.st === 'Submitted' ? '' : ' · it carries a DRAFT mark until it is submitted'}</p><div class="qs"><button class="b" data-big="1">${X.big ? 'Fit to screen' : 'Full size'}</button><button class="b" data-dl="1">Download PDF</button>${X.ctx.acts || ''}</div></div><div class="pvw ${X.big ? 'big' : ''}"><div class="pvz st-b" id="pvz"></div></div>`;
}
function render(top) {
  if (!X) return; X.host.innerHTML = '<div class="vrf"><div class="vrfw">' + (X.view === 'form' ? vForm() : vView()) + '</div></div>';
  if (X.view !== 'form') { const z = X.host.querySelector('#pvz'); pages(z, X.rep); fit(); const x = X; imgsReady(z).then(() => { if (X === x && z.isConnected) { pages(z, x.rep); fit(); } }); }
  if (top) scrollTo(0, 0);
}
function fit() { const z = X && X.host.querySelector('#pvz'); if (!z) return; const w = z.parentNode, k = X.big ? 1 : Math.min(1, w.clientWidth / 796); z.style.transform = k < 1 ? `scale(${k})` : ''; z.style.transformOrigin = '0 0'; z.style.marginLeft = k < 1 ? '0' : 'auto'; w.style.height = k < 1 ? Math.ceil(z.offsetHeight * k) + 'px' : ''; }
addEventListener('resize', fit);
const $h = s => X && X.host.querySelector(s);
function stat() { if (!X || X.view !== 'form') return; const rep = X.rep, c = cnt(rep), t = Object.values(c).reduce((a, b) => a + b, 0); [...NDT[rep.m].s.keys(), 'sk', 'sign'].forEach(i => { const e = $h('#ss_' + i); if (e) e.innerHTML = i === 'sk' && !c[i] && !hasEnd(rep) ? '<span class="pl dr">Optional</span>' : secSt(c[i]); }); const l = $h('#left'); l.textContent = t ? t + ' left' : 'Complete'; l.className = t ? '' : 'dn'; }
const touch = () => { stat(); save(); };
const toast = t => X.ctx.toast(t);
function dlg(h) { const o = document.createElement('div'); o.className = 'vrf ov'; o.innerHTML = '<div class="dlg" role="dialog" aria-modal="true">' + h + '</div>'; document.body.appendChild(o); o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-x]')) o.remove(); }); return o; }
/** The person visited and, for orders per job, the quantity: asked once, at the submit. */
function askVisit(title, needNo) {
  const c = X.ctx, L = c.lines || [];
  return new Promise(y => {
    const o = dlg(`<h2>${esc(title)}</h2>${needNo ? '<label for="av-n">Report number *</label><input id="av-n">' : ''}<label for="av-p">Person visited at the customer *</label><input id="av-p" value="${esc(c.visit.person || '')}">${L.length ? '<p class="m" style="margin-top:10px">Quantity done on this visit *</p>' + L.map(l => `<label for="av-${l.i}">${esc(l.d)}</label><input id="av-${l.i}" type="number" min="0" step="any" inputmode="decimal" value="${esc((c.visit.qty || {})[l.i] || '')}">`).join('') : ''}<div class="err" id="av-e"></div><div class="row"><button class="btn" data-x="1">Cancel</button><button class="btn pri" id="av-ok">Submit report</button></div>`);
    o.querySelector('#av-ok').onclick = () => { const g = i => o.querySelector('#av-' + i).value.trim(), r = { person: g('p'), qty: {}, no: needNo ? g('n') : '' }; L.forEach(l => { r.qty[l.i] = g(l.i); }); const e = needNo && !r.no ? 'Enter the report number.' : !r.person ? 'Enter the person you visited.' : L.length && !L.some(l => +r.qty[l.i] > 0) ? 'Enter the quantity done.' : ''; if (e) { o.querySelector('#av-e').textContent = e; return; } o.remove(); y(r); };
    o.addEventListener('click', () => { if (!o.isConnected) y(null); });
  });
}
async function busy(t, fn) { const o = document.createElement('div'); o.className = 'vrf ov'; o.innerHTML = `<div class="dlg" style="text-align:center"><b>${esc(t)}</b><p class="m">Please keep the app open.</p></div>`; document.body.appendChild(o); try { return await fn(); } finally { o.remove(); } }
async function trySend() {
  const x = X, rep = x.rep, E = check(rep);
  if (E.length) { const o = dlg(`<h2>${E.length} thing${E.length > 1 ? 's' : ''} left before you can submit</h2><p class="m">Your draft is saved on this device.</p><div class="el">${E.map(e => `<button data-jump="${e.k}">${esc(e.t)}</button>`).join('')}</div><div class="row"><button class="btn" data-x="1">Close</button></div>`); o.addEventListener('click', e => { const b = e.target.closest('[data-jump]'); if (b) { o.remove(); jump(b.dataset.jump); } }); return; }
  if (!navigator.onLine) return toast('You are offline. The report is saved on this device; submit it when you are connected.');
  const a = await askVisit('Submit the report'); if (!a) return;
  try {
    const r = await busy('Submitting the report…', () => x.ctx.send({ data: rep, person: a.person, qty: a.qty, lvl: rep.lvl, res: rep.v.remarks.s[0] || '' }));
    keepSetup(rep); clearTimeout(tm); await local.del(x.ctx.r.id); stamp(rep, r);
    try { await busy('Making the PDF…', async () => x.ctx.pdf(await makePdf(rep))); } catch (e) { console.error(e); }   // made again when the report is opened or approved
    if (X === x) X = null; x.ctx.done(r);
  } catch (e) { toast(e.network ? 'Connection lost. Your report is saved on this device; submit it again.' : e.message); }
}
async function sendPdf(f) {
  const x = X; if (!f) return; if (!/\.pdf$/i.test(f.name)) return toast('Please choose a PDF'); if (f.size > 20 * 1048576) return toast('This PDF is larger than 20 MB');
  const a = await askVisit('Upload ' + f.name, true); if (!a) return;
  try { const b = (await dataUrl(f)).split(',')[1], r = await busy('Uploading the report…', () => x.ctx.send({ pdf: b, person: a.person, qty: a.qty, no: a.no })); await local.del(x.ctx.r.id); if (X === x) X = null; x.ctx.done(r); } catch (e) { toast(e.network ? 'Connection lost. Please upload it again.' : e.message); }
}
const dataUrl = f => new Promise((y, n) => { const r = new FileReader(); r.onload = () => y(r.result); r.onerror = () => n(new Error('The file could not be read')); r.readAsDataURL(f); });
function jump(k) { const rep = X.rep, i = secOf(NDT[rep.m], k); X.view = 'form'; X.sec[i] = true; render(); const e = $h('#fx_' + k) || $h('#s_' + i); e.scrollIntoView({ block: 'center' }); e.classList.add('fl'); }
async function onClick(e) {
  const b = e.target.closest('button'); if (!b || !X) return; const d = b.dataset, rep = X.rep, v = rep.v, x = X, M = NDT[rep.m];
  if (d.back) { clearTimeout(tm); if (!X.ro) await local.put(X.ctx.r.id, { rep: clone(rep), at: Date.now() }); X = null; x.ctx.back(); }
  else if (d.form) { X.view = 'form'; render(1); } else if (d.big) { X.big = !X.big; render(); }
  else if (d.dl) { try { const p = await busy('Making the PDF…', () => makePdf(rep)); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b64u8(p)], { type: 'application/pdf' })); a.download = (rep.no || 'Draft report').replace(/\//g, '-') + '.pdf'; a.click(); } catch (er) { x.ctx.toast(er.message); } }
  else if (d.act) x.ctx.onAct(d.act);
  else if (X.ro) return;
  else if (d.sec !== undefined) { const i = d.sec, o = X.sec[i] !== undefined ? X.sec[i] : i === '0'; X.sec[i] = !o; render(); }
  else if (d.q) { v[d.q] = d.v; touch(); render(); }
  else if (d.pk) { const f = M.f[d.pk], p = v[d.pk], h = p.s.includes(d.v); p.s = f.multi ? (h ? p.s.filter(y => y !== d.v) : p.s.concat(d.v)) : h ? [] : [d.v]; touch(); render(); }
  else if (d.cp) { const [k, i, c] = d.cp.split('.'); v[k][i][c] = v[k][i][c] === d.v ? '' : d.v; touch(); render(); }
  else if (d.add) { v[d.add].push({}); touch(); render(); } else if (d.preset) { const [k, i] = d.preset.split('.'), p = regOf('probe')[i]; v[k].push({ sr: p.sr, probe: p.probe, f: p.f, w: p.w, size: p.size }); touch(); render(); }
  else if (d.dup) { const [k, i] = d.dup.split('.'); v[k].splice(+i + 1, 0, clone(v[k][i])); touch(); render(); } else if (d.del) { const [k, i] = d.del.split('.'); v[k].splice(+i, 1); touch(); render(); }
  else if (d.setup) { const s = lsGet('vrfSetup:' + rep.m) || {}; for (const k in s) if (M.f[k]) { v[k] = clone(s[k]); const kind = M.f[k].kind, L = kind && v[k] && v[k].id ? regOf(kind).find(r => r.id === v[k].id) : null; if (L) v[k] = pick4(L, ['n', 'm', 's', 'due']); } if (v.probes) v.probes.forEach(p => { p.gain = ''; }); touch(); render(); toast('Equipment, chemicals and technique copied. Readings and results stay empty.'); }
  else if (d.skn) openPad({ cap: M.skReq && !rep.sk.length ? 'Scanning Sketch' : '', sh: [] }, r => { if (r.sh.length) { rep.sk.push(r); touch(); } render(); });
  else if (d.ske) openPad(rep.sk[d.ske], r => { if (r.sh.length) rep.sk[d.ske] = r; touch(); render(); });
  else if (d.skd) { rep.sk.splice(+d.skd, 1); touch(); render(); } else if (d.ad) { rep.att.splice(+d.ad, 1); touch(); render(); }
  else if (d.ws) openPad({ cap: 'Witness signature', sh: [] }, r => { rep.wsign = r.sh.length ? r : null; touch(); render(); });
  else if (d.lvl) { rep.lvl = rep.lvl === d.lvl ? '' : d.lvl; touch(); render(); }
  else if (d.savex) { save(); try { await busy('Saving the draft…', () => x.ctx.draft(rep)); toast('Draft saved. You can continue on any device.'); } catch (er) { x.ctx.toast(er.network ? 'Saved on this device. It is not on the server yet.' : er.message); } }
  else if (d.pv) { if (M.nabl) lib('qrcode.js', 'qrcode').catch(() => {}); X.view = 'pv'; render(1); } else if (d.send) trySend();
}
function onInput(e) {
  if (!X || X.ro) return; const t = e.target, d = t.dataset, rep = X.rep, v = rep.v;
  if (d.k) { v[d.k] = t.value; const f = NDT[rep.m].f[d.k], w = $h('#w_' + d.k); if (w) w.textContent = numWarn(f, t.value); touch(); }
  else if (d.ko) { v[d.ko].o = t.value; touch(); } else if (d.io) { const [k, p] = d.io.split('.'); v[k][p] = t.value; touch(); } else if (d.co) { const [k, p] = d.co.split('.'); v.chem[k][p] = t.value; touch(); }
  else if (d.c) { const [k, i, c] = d.c.split('.'); v[k][i][c] = t.value; touch(); } else if (d.wn) { rep.wname = t.value; touch(); } else if (d.ac) { rep.att[d.ac].cap = t.value; touch(); }
}
function onChange(e) {
  if (!X || X.ro) return; const t = e.target, d = t.dataset, rep = X.rep, v = rep.v;
  if (d.in) { const r = regOf(NDT[rep.m].f[d.in].kind).find(y => y.id === t.value); v[d.in] = t.value === '_' ? { n: '', m: '', s: '', due: '' } : r ? pick4(r, ['n', 'm', 's', 'due']) : ''; touch(); render(); }
  else if (d.ch) { const r = regOf(d.ch).find(y => y.id === t.value); v.chem[d.ch] = t.value === '_' ? { n: '', p: '', lot: '', exp: '' } : r ? pick4(r, ['n', 'p', 'lot', 'exp']) : ''; touch(); render(); }
  else if (d.k === 'exam' || (d.io && /due$/.test(d.io)) || (d.co && /exp$/.test(d.co))) render();
  else if (d.sign) { rep.signed = t.checked; touch(); } else if (d.bl) { rep.blank = t.checked; touch(); }
  else if (d.up) sendPdf(t.files[0]); else if (d.at) attach([...t.files], rep);
}
async function attach(fs, rep) {
  for (const f of fs) {
    const pdf = /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name), used = rep.att.reduce((s, a) => s + a.url.length, 0);
    try {
      let u; if (pdf) { u = await dataUrl(f); u = 'data:application/pdf;base64,' + u.split(',')[1]; }
      else { const im = await createImageBitmap(f), s = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); u = c.toDataURL('image/jpeg', .8); }
      if (used + u.length > 12e6) { toast(f.name + ' does not fit: all files together can be about 9 MB'); continue; }
      rep.att.push({ name: f.name, cap: '', url: u });
    } catch (e) { toast(f.name + ' could not be read'); }
  }
  touch(); if (X && X.rep === rep) render();
}
function onPaste(e) {
  const d = e.target.dataset; if (!X || !d || !d.c) return; const tx = e.clipboardData ? e.clipboardData.getData('text') : ''; if (!/[\t\n]/.test(tx.trim())) return; e.preventDefault();
  const [k, i, c] = d.c.split('.'), rep = X.rep, cols = NDT[rep.m].f[k].cols, c0 = cols.findIndex(x => x[0] === c), T = rep.v[k];
  tx.replace(/\r/g, '').replace(/\n+$/, '').split('\n').forEach((ln, n) => { const r = T[+i + n] || (T[+i + n] = {}); ln.split('\t').forEach((x, m) => { const cc = cols[c0 + m]; if (!cc) return; x = x.trim(); if (cc[2] === 'ar') x = /^rej/i.test(x) ? 'Reject' : /^acc/i.test(x) ? 'Accept' : ''; else if (cc[2] === 'yn' || cc[2] === 'yes') x = /^y/i.test(x) ? 'Yes' : /^n/i.test(x) ? 'No' : ''; r[cc[0]] = x; }); });
  touch(); render(); toast('Rows pasted');
}
function css() { if (document.getElementById('vrf-css')) return; const s = document.createElement('style'); s.id = 'vrf-css'; s.textContent = CSS_; document.head.appendChild(s); }
function mount(c, o) { css(); setDates(c); X = Object.assign({ ctx: c, host: c.host, sec: {}, view: 'form', big: false }, o); if (!c.host.dataset.vrf) { c.host.dataset.vrf = 1; c.host.addEventListener('click', onClick); c.host.addEventListener('input', onInput); c.host.addEventListener('change', onChange); c.host.addEventListener('paste', onPaste); } render(1); }
window.VRF = {
  has: k => !!NDT[k], name: k => NDT[k] && NDT[k].c, sheetsPdf, letterQ, css, saveB64: (b, n, t) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b64u8(b)], { type: t || 'application/pdf' })); a.download = n; a.click(); }, dataUrl,
  /** The form. c: { host, r, visit, order, me, level, today, reg, ad, title, lines, toast, load(), draft(rep), send(payload), pdf(b64), done(r), back() } */
  async open(c) {
    css(); const L = await local.get(c.r.id); let rep = null;
    if (c.r.data) { try { const s = await c.load(); if (s && s.data) rep = s.data; const at = s && s.rep && s.rep.saved ? new Date(s.rep.saved.replace(' ', 'T') + '+05:30').getTime() : 0; if (L && L.rep && (c.r.st === 'Sent back' ? L.at > Date.parse((c.r.on || '2000-01-01') + 'T00:00') : L.at > at)) rep = L.rep; } catch (e) { if (!L) throw e; rep = L.rep; } } else if (L) rep = L.rep;
    if (!rep || rep.m !== c.r.k) rep = mkRep(c); rep.who = c.me.name; rep.lvl = rep.lvl || c.level || ''; stamp(rep, c.r); rep.st = c.r.st; mount(c, { rep });
  },
  /** View only. c.acts: extra buttons (data-act), c.onAct(name). */
  async view(c) { const s = await c.load(); if (!s || !s.data) throw new Error('This report has no form.'); if (NDT[s.data.m].nabl) await lib('qrcode.js', 'qrcode').catch(() => {}); mount(c, { rep: stamp(s.data, s.rep || c.r), view: 'pv', ro: true }); },
  /** PDF (base64) of a stored report, from the server's data and record. */
  async pdfOf(s, today) { css(); TODAY = today; return makePdf(stamp(s.data, s.rep)); },
  close() { clearTimeout(tm); if (X && !X.ro) local.put(X.ctx.r.id, { rep: clone(X.rep), at: Date.now() }); X = null; }, open_: () => X, _: { NDT, check, pages, reportHtml, makePdf }
};
})();
