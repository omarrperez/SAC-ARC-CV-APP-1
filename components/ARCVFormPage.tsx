
import React, { useState, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

interface ARCVRow {
  day: string;
  month: string;
  year: string;
  invoice: string;
  paidAmount: number;
  baseAmount: number;
  rate: number;
  withheldAmount: number;
  enteradoDate: string;
  enteradoBank: string;
}

const MONTH_NAMES = [
  'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 
  'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
];

const isLeapYear = (year: number) => (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);

const getDaysInMonth = (monthIdx: number, year: number) => {
  const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (monthIdx === 1 && isLeapYear(year)) return 29;
  return days[monthIdx];
};

const generateInitialRows = (year: string = '2026'): ARCVRow[] => 
  MONTH_NAMES.map((_, idx) => ({
    day: getDaysInMonth(idx, parseInt(year)).toString(),
    month: (idx + 1).toString().padStart(2, '0'),
    year: year,
    invoice: '',
    paidAmount: 0,
    baseAmount: 0,
    rate: 0,
    withheldAmount: 0,
    enteradoDate: '',
    enteradoBank: ''
  }));

const INITIAL_AGENT = {
  type: 'JURIDICA',
  name: '',
  rif: '',
  organism: '',
  authorizedPerson: '',
  authRif: '',
  address: '',
  closingDate: '31/12/2026'
};

const INITIAL_BENEFICIARY = {
  name: '',
  type: 'NATURAL',
  rif: '',
  nationality: 'V',
  isResident: 'SI',
  isInCountry: 'SI',
  idNumber: '',
  passport: '',
  address: '',
  from: '01/01/2026',
  to: '31/12/2026'
};

const ARCVFormPage: React.FC = () => {
  const navigate = useNavigate();
  const formRef = useRef<HTMLDivElement>(null);
  const [formKey, setFormKey] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  
  const [agent, setAgent] = useState(INITIAL_AGENT);
  const [beneficiary, setBeneficiary] = useState(INITIAL_BENEFICIARY);
  const [rows, setRows] = useState<ARCVRow[]>(generateInitialRows());

  const handleClosingDateChange = (newDate: string) => {
    setAgent(prev => ({ ...prev, closingDate: newDate }));
    const yearMatch = newDate.match(/\d{4}$/);
    if (yearMatch) {
      const newYear = yearMatch[0];
      const yearNum = parseInt(newYear);
      setBeneficiary(prev => ({
        ...prev,
        from: `01/01/${newYear}`,
        to: `31/12/${newYear}`
      }));
      setRows(prevRows => prevRows.map((row, idx) => ({
        ...row,
        year: newYear,
        day: getDaysInMonth(idx, yearNum).toString()
      })));
    }
  };

  const rowsWithCalculations = useMemo(() => {
    let currentAccumBase = 0;
    let currentAccumWithheld = 0;
    
    return rows.map(row => {
      const base = Number(row.baseAmount) || 0;
      const withheld = Number(row.withheldAmount) || 0;
      currentAccumBase += base;
      currentAccumWithheld += withheld;
      return {
        ...row,
        accumBase: currentAccumBase,
        accumWithheld: currentAccumWithheld
      };
    });
  }, [rows]);

  const handleRowChange = useCallback((idx: number, field: keyof ARCVRow, value: string) => {
    setRows(prevRows => {
      const newRows = [...prevRows];
      const currentRow = { ...newRows[idx] };
      const numericFields: (keyof ARCVRow)[] = ['paidAmount', 'baseAmount', 'rate', 'withheldAmount'];
      
      if (numericFields.includes(field)) {
        const numVal = value === '' ? 0 : parseFloat(value) || 0;
        (currentRow as any)[field] = numVal;
        if (field === 'baseAmount' || field === 'rate') {
          const base = field === 'baseAmount' ? numVal : currentRow.baseAmount;
          const rate = field === 'rate' ? numVal : currentRow.rate;
          currentRow.withheldAmount = (base * rate) / 100;
        }
      } else {
        (currentRow as any)[field] = value;
      }
      newRows[idx] = currentRow;
      return newRows;
    });
  }, []);

  const handleClearTable = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.confirm('¿Desea limpiar TODOS los datos de la tabla?')) {
      setRows(generateInitialRows());
      setAgent({ ...INITIAL_AGENT });
      setBeneficiary({ ...INITIAL_BENEFICIARY });
      setFormKey(prev => prev + 1);
    }
  };

  const formatNum = (num: number) => {
    return new Intl.NumberFormat('de-DE', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }).format(num);
  };

  const handleDownloadPDF = async () => {
    const source = formRef.current;
    if (!source || typeof (window as any).html2pdf === 'undefined') return;

    setIsGenerating(true);

    const clone = source.cloneNode(true) as HTMLElement;
    const staging = document.createElement('div');
    staging.style.position = 'absolute';
    staging.style.left = '-9999px';
    staging.style.top = '-9999px';
    staging.style.width = '210mm';
    staging.appendChild(clone);
    document.body.appendChild(staging);

    clone.style.width = '210mm';
    clone.style.height = '296mm';
    clone.style.padding = '8mm 10mm';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    clone.style.border = 'none';
    clone.style.overflow = 'hidden';
    clone.style.display = 'flex';
    clone.style.flexDirection = 'column';

    const opt = {
      margin: 0,
      filename: `AR-CV_${(beneficiary.name || 'comprobante').replace(/\s+/g, '_')}_2026.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { 
        scale: 3, 
        useCORS: true, 
        letterRendering: true,
        width: 794,
        height: 1120,
        scrollY: 0,
        windowWidth: 794
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true }
    };

    try {
      await (window as any).html2pdf().from(clone).set(opt).save();
    } catch (e) {
      console.error("Error al generar PDF:", e);
    } finally {
      document.body.removeChild(staging);
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-200 dark:bg-background-dark p-2 md:p-8 font-sans text-black">
      <style>{`
        .seniat-table { width: 100%; border-collapse: collapse; border: 2px solid black; }
        .seniat-table th, .seniat-table td { 
          border: 1.5px solid black; 
          padding: 2px 4px; 
          font-size: 8px; 
          text-transform: uppercase;
          color: black;
          line-height: 1.0;
        }
        .header-bg { background-color: #f1f1f1; font-weight: 900; }
        .input-cell { 
          width: 100%; 
          border: none; 
          background: transparent; 
          font-size: 9px; 
          font-weight: 900; 
          text-align: center;
          padding: 0;
          color: black;
        }
        .label-cell { font-weight: 800; font-size: 8px; color: black; line-height: 1.1; }
        .check-box { 
          width: 14px; 
          height: 14px; 
          border: 1.5px solid black; 
          display: inline-flex; 
          align-items: center; 
          justify-content: center; 
          font-size: 10px; 
          font-weight: 900;
          background: white; 
        }
        .input-periodo { 
          border: none; 
          border-bottom: 1px solid black; 
          background: white; 
          width: 90px; 
          text-align: center; 
          font-size: 10px; 
          font-weight: 900; 
          padding: 0; 
          margin-left: 5px;
        }
        .print-container { 
          width: 210mm; 
          height: 297mm;
          background: white;
          padding: 10mm 12mm;
          box-shadow: 0 0 40px rgba(0,0,0,0.1);
          margin: 0 auto;
          box-sizing: border-box;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        @media screen and (max-width: 210mm) {
          .print-container { transform: scale(0.42); transform-origin: top center; margin-bottom: -160mm; }
        }
        @media screen and (min-width: 211mm) and (max-width: 1200px) {
          .print-container { transform: scale(0.65); transform-origin: top center; margin-bottom: -100mm; }
        }
      `}</style>

      {/* Toolbar - Botón azul como pediste */}
      <div className="max-w-[1000px] mx-auto mb-6 flex flex-wrap justify-between items-center no-print bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-gray-300 gap-4">
        <button 
          onClick={() => navigate('/dashboard')} 
          className="bg-blue-600 text-white font-black px-7 py-2.5 rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-95 text-sm tracking-tight"
        >
          VOLVER AL PANEL
        </button>
        <div className="flex flex-wrap gap-3">
          <button 
            type="button"
            onClick={handleClearTable} 
            className="bg-gray-100 text-primary px-5 py-2.5 rounded-xl font-black text-sm border border-gray-300 hover:bg-white transition-colors active:scale-95"
          >
            LIMPIAR TABLA
          </button>
          <button 
            onClick={handleDownloadPDF} 
            disabled={isGenerating}
            className={`bg-red-600 text-white px-7 py-2.5 rounded-xl font-black text-sm shadow-xl transition-all active:scale-95 ${isGenerating ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-700'}`}
          >
            {isGenerating ? 'GENERANDO...' : 'DESCARGAR FORMATO PDF'}
          </button>
        </div>
      </div>

      <div key={formKey} ref={formRef} className="print-container border-2 border-black">
        <div className="text-center mb-3 border-b-[3px] border-black pb-1.5">
          <h1 className="text-xl font-black underline uppercase tracking-tighter">COMPROBANTE DE RETENCIONES VARIAS (AR-CV)</h1>
          <p className="text-xs font-black mt-0.5">DEL IMPUESTO SOBRE LA RENTA (I.S.L.R.)</p>
        </div>

        <div className="seniat-table mb-[-1.5px]">
          <div className="grid grid-cols-2">
            <div className="border-r-2 border-black">
              <div className="header-bg text-center py-1 border-b-2 border-black text-[10px]">DATOS DEL AGENTE DE RETENCION</div>
              <div className="p-2 space-y-1.5">
                <div className="flex items-center gap-3 text-[9px] font-black">
                  TIPO DE AGENTE:
                  <div className="flex gap-2">
                    {['NATURAL', 'JURIDICA', 'PUBLICA'].map(t => (
                      <div key={t} className="flex items-center gap-1 cursor-pointer" onClick={() => setAgent({...agent, type: t})}>
                        <div className="check-box">{agent.type === t ? 'X' : ''}</div>
                        <span className="text-[8px]">{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-3 border-t-2 border-black pt-1">
                  <div className="col-span-2 border-r-2 border-black p-0.5">
                    <div className="label-cell">1. APELLIDO(S) Y NOMBRE(S):</div>
                    <input className="input-cell text-left uppercase !text-[11px]" value={agent.authorizedPerson} onChange={e => setAgent({...agent, authorizedPerson: e.target.value})} />
                  </div>
                  <div className="p-0.5">
                    <div className="label-cell">R.I.F.:</div>
                    <input className="input-cell uppercase !text-[11px] tracking-widest" value={agent.authRif} onChange={e => setAgent({...agent, authRif: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-3 border-t-2 border-black">
                  <div className="col-span-2 border-r-2 border-black p-0.5">
                    <div className="label-cell">2. RAZON SOCIAL:</div>
                    <input className="input-cell text-left uppercase !text-[11px]" value={agent.name} onChange={e => setAgent({...agent, name: e.target.value})} />
                  </div>
                  <div className="p-0.5">
                    <div className="label-cell">R.I.F.:</div>
                    <input className="input-cell uppercase !text-[11px] tracking-widest" value={agent.rif} onChange={e => setAgent({...agent, rif: e.target.value})} />
                  </div>
                </div>
                <div className="grid grid-cols-3 border-t-2 border-black">
                  <div className="col-span-2 border-r-2 border-black p-0.5 h-12">
                    <div className="label-cell">DIRECCION:</div>
                    <textarea className="input-cell text-left uppercase resize-none h-8 !text-[9px] leading-tight" value={agent.address} onChange={e => setAgent({...agent, address: e.target.value})} />
                  </div>
                  <div className="p-0.5 bg-blue-50/20">
                    <div className="label-cell text-center">FECHA CIERRE</div>
                    <input className="input-cell text-center mt-1 font-black !text-[12px] bg-white border border-black/10" value={agent.closingDate} onChange={e => handleClosingDateChange(e.target.value)} />
                  </div>
                </div>
              </div>
            </div>

            <div className="border-l border-black">
              <div className="header-bg text-center py-1 border-b-2 border-black text-[10px]">DATOS DEL BENEFICIARIO</div>
              <div className="grid grid-cols-2 border-b-2 border-black">
                <div className="p-2 border-r-2 border-black">
                  <div className="label-cell">APELLIDO(S) Y NOMBRE(S):</div>
                  <input className="input-cell text-left uppercase font-black !text-[11px]" value={beneficiary.name} onChange={e => setBeneficiary({...beneficiary, name: e.target.value})} />
                </div>
                <div className="p-2">
                  <div className="label-cell">TIPO PERSONA:</div>
                  <div className="flex gap-3 mt-0.5">
                    <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => setBeneficiary({...beneficiary, type: 'NATURAL'})}>
                      <div className="check-box">{beneficiary.type === 'NATURAL' ? 'X' : ''}</div>
                      <span className="text-[8px] font-bold">NAT.</span>
                    </div>
                    <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => setBeneficiary({...beneficiary, type: 'JURIDICA'})}>
                      <div className="check-box">{beneficiary.type === 'JURIDICA' ? 'X' : ''}</div>
                      <span className="text-[8px] font-bold">JUR.</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 border-b-2 border-black">
                <div className="p-2 border-r-2 border-black">
                  <div className="label-cell">CEDULA:</div>
                  <input className="input-cell text-left font-black" value={beneficiary.idNumber} onChange={e => setBeneficiary({...beneficiary, idNumber: e.target.value})} />
                </div>
                <div className="p-2 border-r-2 border-black">
                  <div className="label-cell">PASAPORTE:</div>
                  <input className="input-cell text-left" value={beneficiary.passport} onChange={e => setBeneficiary({...beneficiary, passport: e.target.value})} />
                </div>
                <div className="p-2">
                  <div className="label-cell">R.I.F.:</div>
                  <input className="input-cell text-left uppercase font-black" value={beneficiary.rif} onChange={e => setBeneficiary({...beneficiary, rif: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2">
                <div className="p-2 border-r-2 border-black h-16">
                  <div className="label-cell">DIRECCION:</div>
                  <textarea className="input-cell text-left uppercase resize-none h-10 !text-[9px] leading-tight" value={beneficiary.address} onChange={e => setBeneficiary({...beneficiary, address: e.target.value})} />
                </div>
                <div className="p-2 bg-gray-50/50">
                  <div className="label-cell text-[7px] font-black uppercase text-center border-b border-black pb-0.5 mb-1">PERIODO</div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between"><span className="text-[7px] font-bold">DESDE:</span><input className="input-periodo" value={beneficiary.from} readOnly /></div>
                    <div className="flex items-center justify-between"><span className="text-[7px] font-bold">HASTA:</span><input className="input-periodo" value={beneficiary.to} readOnly /></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="header-bg text-center py-1 border-x-2 border-b-2 border-black text-[10px] font-black">INFORMACION DEL IMPUESTO RETENIDO Y ENTERADO</div>
        <table className="seniat-table border-x-2 border-b-2 flex-grow">
          <thead>
            <tr className="header-bg">
              <th colSpan={3}>FECHA</th>
              <th rowSpan={2} className="w-18">N° FACTURA</th>
              <th rowSpan={2} className="w-24">PAGADO (Bs.)</th>
              <th rowSpan={2} className="w-24">BASE (Bs.)</th>
              <th rowSpan={2} className="w-8">%</th>
              <th rowSpan={2} className="w-20">RETENIDO</th>
              <th rowSpan={2} className="w-24 bg-gray-200/50">BASE ACUM.</th>
              <th rowSpan={2} className="w-24 bg-gray-200/50">IMPTO ACUM.</th>
              <th colSpan={2}>ENTERADO</th>
            </tr>
            <tr className="header-bg">
              <th className="w-5">D</th>
              <th className="w-5">M</th>
              <th className="w-8">A</th>
              <th className="w-18">FECHA</th>
              <th className="w-18">BANCO</th>
            </tr>
          </thead>
          <tbody>
            {rowsWithCalculations.map((row, idx) => (
              <tr key={`${formKey}-${row.year}-${idx}`} className={`h-6.5 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                <td><input className="input-cell" value={row.day} onChange={e => handleRowChange(idx, 'day', e.target.value)} /></td>
                <td className="bg-gray-100/20 font-black">{row.month}</td>
                <td className="font-black">{row.year}</td>
                <td><input className="input-cell uppercase" value={row.invoice} onChange={e => handleRowChange(idx, 'invoice', e.target.value)} /></td>
                <td className="text-right px-1 font-black">{formatNum(row.paidAmount)}</td>
                <td className="text-right px-1 bg-yellow-50/10 font-black"><input type="number" step="0.01" className="input-cell text-right" value={row.baseAmount || ''} onChange={e => handleRowChange(idx, 'baseAmount', e.target.value)} /></td>
                <td><input type="number" step="0.01" className="input-cell" value={row.rate || ''} onChange={e => handleRowChange(idx, 'rate', e.target.value)} /></td>
                <td className="text-right px-1 font-black">{formatNum(row.withheldAmount)}</td>
                <td className="text-right px-1 bg-gray-100/40 font-bold">{formatNum(row.accumBase)}</td>
                <td className="text-right px-1 bg-gray-100/40 font-bold">{formatNum(row.accumWithheld)}</td>
                <td><input className="input-cell !text-[7px]" value={row.enteradoDate} onChange={e => handleRowChange(idx, 'enteradoDate', e.target.value)} /></td>
                <td><input className="input-cell uppercase !text-[7px]" value={row.enteradoBank} onChange={e => handleRowChange(idx, 'enteradoBank', e.target.value)} /></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="header-bg font-black h-8">
              <td colSpan={4} className="text-right px-3 italic text-[9px]">TOTALES EJERCICIO:</td>
              <td className="text-right text-[9px] px-1">{formatNum(rows.reduce((acc, r) => acc + (Number(r.paidAmount) || 0), 0))}</td>
              <td className="text-right text-[9px] px-1">{formatNum(rows.reduce((acc, r) => acc + (Number(r.baseAmount) || 0), 0))}</td>
              <td></td>
              <td className="text-right bg-black text-white text-[9px] px-1">{formatNum(rows.reduce((acc, r) => acc + (Number(r.withheldAmount) || 0), 0))}</td>
              <td colSpan={4} className="bg-white"></td>
            </tr>
          </tfoot>
        </table>

        <div className="grid grid-cols-2 mt-4 gap-12 pb-2">
          <div className="border-t-[2px] border-black pt-1">
            <div className="label-cell text-[10px] mb-6">FIRMA Y SELLO AGENTE:</div>
            <div className="mt-8 border-b border-black w-52 mx-auto"></div>
          </div>
          <div className="border-t-[2px] border-black pt-1">
            <div className="label-cell text-[10px] mb-6">RECEPCIÓN HACIENDA:</div>
            <div className="grid grid-cols-2 gap-3">
              <div className="h-12 border border-black/30 bg-gray-50 flex items-center justify-center text-[8px] font-black uppercase text-gray-400">SELLO</div>
              <div className="h-12 border border-black/30 bg-gray-50 flex items-center justify-center text-[8px] font-black uppercase text-gray-400">FISCAL</div>
            </div>
          </div>
        </div>

        <div className="mt-auto text-center text-[8px] text-gray-400 font-black uppercase border-t border-black/10 pt-2 pb-2">
          SAC AR-CV VEN | VENEZUELA 2026
        </div>
      </div>
    </div>
  );
};

export default ARCVFormPage;
