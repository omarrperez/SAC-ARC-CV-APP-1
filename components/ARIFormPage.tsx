
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ARIFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  
  const initialData = {
    personalType: 'ADM', 
    name: '',
    id: '',
    idType: 'V',
    rif: '',
    employers: { a: '', b: '', c: '', d: '' },
    variationMonth: '',
    year: '2026', 
    remunA: 0.00,
    remunB: 0.00,
    remunC: 0.00,
    remunD: 0.00,
    utValue: 43.00,
    desgrav1: 0.00,
    desgrav2: 0.00,
    desgrav3: 0.00,
    desgrav4: 0.00,
    cargaFamiliarCount: 0,
    impuestoRetenidoAnteriorBs: 0.00,
    useDesgravamenUnico: true
  };

  const [formData, setFormData] = useState(initialData);

  // --- LÓGICA DE CÁLCULOS ---
  const ut = formData.utValue || 1;
  const totalRemunBs = (formData.remunA || 0) + (formData.remunB || 0) + (formData.remunC || 0) + (formData.remunD || 0);
  const casillaBUT = totalRemunBs / ut;
  const totalDesgravBs = (formData.desgrav1 || 0) + (formData.desgrav2 || 0) + (formData.desgrav3 || 0) + (formData.desgrav4 || 0);
  const casillaDUT = totalDesgravBs / ut;
  const desgravUnicoUT = 774;
  const desgravElegidoUT = formData.useDesgravamenUnico ? desgravUnicoUT : casillaDUT;
  const casillaFUT = Math.max(0, casillaBUT - desgravElegidoUT);

  const calcularImpuestoG = (f: number) => {
    if (f <= 0) return 0;
    if (f <= 1000) return f * 0.06;
    if (f <= 1500) return (f * 0.09) - 30;
    if (f <= 2000) return (f * 0.12) - 75;
    if (f <= 2500) return (f * 0.16) - 155;
    if (f <= 3000) return (f * 0.20) - 255;
    if (f <= 4000) return (f * 0.24) - 375;
    if (f <= 6000) return (f * 0.29) - 575;
    return (f * 0.34) - 875;
  };
  const casillaGUT = calcularImpuestoG(casillaFUT);

  const rebajaPersonal = 10;
  const rebajaCargaFamiliar = (formData.cargaFamiliarCount || 0) * 10;
  const retencionExcesoUT = (formData.impuestoRetenidoAnteriorBs || 0) / ut;
  const totalRebajasUT = rebajaPersonal + rebajaCargaFamiliar + retencionExcesoUT;
  const casillaIUT = Math.max(0, casillaGUT - totalRebajasUT);
  const porcentajeJ = casillaBUT > 0 ? (casillaIUT / casillaBUT) * 100 : 0;

  const handleNumericInput = (field: string, value: string) => {
    const val = value === '' ? 0 : parseFloat(value);
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const formatNum = (num: number, decimals: number = 2) => {
    return new Intl.NumberFormat('de-DE', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    }).format(num);
  };

  // --- SOLUCIÓN PDF: RENDERIZADO EN ÁREA DE STAGING INVISIBLE ---
  const handleDownloadPDF = async () => {
    const source = document.getElementById('ari-content');
    if (!source || typeof (window as any).html2pdf === 'undefined') return;

    setIsGenerating(true);

    const clone = source.cloneNode(true) as HTMLElement;
    const staging = document.createElement('div');
    staging.style.position = 'absolute';
    staging.style.left = '-9999px';
    staging.style.top = '-9999px';
    staging.style.width = '210mm';
    staging.style.height = '297mm';
    staging.appendChild(clone);
    document.body.appendChild(staging);

    clone.style.transform = 'none';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    clone.style.border = 'none';

    const opt = {
      margin: 0,
      filename: `AR-I_${formData.name.replace(/\s+/g, '_') || 'DOC'}.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { 
        scale: 3,
        useCORS: true,
        letterRendering: true,
        width: 794,
        height: 1123,
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true }
    };

    try {
      await (window as any).html2pdf().from(clone).set(opt).save();
    } catch (e) {
      console.error(e);
      alert("Error crítico en PDF.");
    } finally {
      document.body.removeChild(staging);
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 flex flex-col items-center font-serif">
      <style>{`
        /* VISOR DE UI (CON ESCALADO) */
        .a4-container {
          width: 210mm;
          height: 297mm;
          background-color: white;
          padding: 12mm 15mm;
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
          color: black;
          position: relative;
        }

        .ari-table { width: 100%; border-collapse: collapse; border: 1.5px solid black; }
        .ari-table td, .ari-table th { border: 1.5px solid black; padding: 3px 5px; font-size: 8px; line-height: 1.1; }
        .label-bold { font-size: 7px; font-weight: 800; text-transform: uppercase; color: black; display: block; margin-bottom: 2px; }
        .input-ari { border: none; background: transparent; width: 100%; font-size: 10px; font-weight: 900; color: black; padding: 0; }
        .bg-gray-seniat { background-color: #f5f5f5; }
        .box-title { background: black; color: white; padding: 1px 4px; font-weight: 900; font-size: 10px; display: inline-block; }

        @media screen and (max-width: 210mm) {
          .a4-container { transform: scale(0.4); transform-origin: top center; margin-bottom: -180mm; }
        }
        @media screen and (min-width: 211mm) and (max-width: 1200px) {
          .a4-container { transform: scale(0.65); transform-origin: top center; margin-bottom: -100mm; }
        }
      `}</style>

      {/* Toolbar - Actualizada sin iconos y con botón de retorno azul/blanco */}
      <div className="w-full max-w-[210mm] mb-6 flex flex-wrap justify-between items-center no-print bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-gray-200/50 gap-4">
        <button 
          onClick={() => navigate('/dashboard')} 
          className="bg-blue-600 text-white font-black px-7 py-2.5 rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-95 text-sm tracking-tight"
        >
          VOLVER AL PANEL
        </button>
        
        <div className="flex gap-2">
          <button 
            onClick={handleDownloadPDF} 
            disabled={isGenerating}
            className={`bg-red-600 text-white px-7 py-2.5 rounded-xl shadow-lg font-black text-sm transition-all active:scale-95 ${isGenerating ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-700'}`}
          >
            {isGenerating ? 'GENERANDO...' : 'DESCARGAR FORMATO PDF'}
          </button>
        </div>
      </div>

      {/* Formato AR-I */}
      <div id="ari-content" className="a4-container">
        {/* ENCABEZADO */}
        <div className="flex justify-between items-start mb-3">
          <div className="w-[45%] text-[8px] leading-tight font-bold">
            <p>REPÚBLICA BOLIVARIANA DE VENEZUELA</p>
            <div className="flex items-center gap-2 my-1">
              <span className="text-3xl font-black italic tracking-tighter text-blue-900">SENIAT</span>
            </div>
            <p className="text-[7px]">SERVICIO NACIONAL INTEGRADO DE ADMINISTRACIÓN ADUANERA Y TRIBUTARIA</p>
          </div>
          
          <div className="flex flex-col items-center">
            <div className="border-[2.5px] border-black px-6 py-1 mb-1">
              <h1 className="text-2xl font-black">AR-I</h1>
            </div>
            <h2 className="text-[10px] font-black underline italic uppercase">Impuesto sobre la Renta</h2>
          </div>

          <div className="w-[30%] text-right">
            <p className="font-black text-[8px] uppercase">Tipo de Personal</p>
            <div className="flex flex-wrap justify-end gap-1 text-[7px] font-black mt-1">
              {['DOC', 'ADM', 'OBR'].map(t => (
                <div key={t} className="flex items-center gap-1">
                  <span>{t}</span>
                  <div className={`w-3.5 h-3.5 border border-black flex items-center justify-center ${formData.personalType === t ? 'bg-black text-white' : ''}`}>
                    {formData.personalType === t ? 'X' : ''}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center text-[8px] font-black border-y border-black py-1 mb-2">
          SUELDOS Y DEMÁS REMUNERACIONES (EXCEDENTE 1.000 U.T. ANUAL)
        </div>

        {/* DATOS 1-2-3 */}
        <table className="ari-table mb-2">
          <tbody>
            <tr>
              <td colSpan={6} className="w-[60%]">
                <span className="label-bold">1. APELLIDOS Y NOMBRES</span>
                <input className="input-ari uppercase" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </td>
              <td colSpan={2} className="w-[15%]">
                <span className="label-bold">2. C.I.</span>
                <div className="flex gap-1"><span className="font-black text-[9px]">{formData.idType}</span><input className="input-ari" value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} /></div>
              </td>
              <td colSpan={4} className="w-[25%]">
                <span className="label-bold">3. RIF</span>
                <input className="input-ari tracking-widest" value={formData.rif} onChange={e => setFormData({...formData, rif: e.target.value.toUpperCase()})} />
              </td>
            </tr>
            <tr>
              <td colSpan={10} className="align-top">
                <span className="label-bold">4. EMPRESAS</span>
                <div className="grid grid-cols-2 gap-2"><input className="input-ari border-b border-black/10" placeholder="Empresa Principal" /> <input className="input-ari border-b border-black/10" placeholder="Empresa Secundaria" /></div>
              </td>
              <td className="text-center bg-gray-seniat">
                <span className="label-bold">6. AÑO</span>
                <input className="text-center font-black text-xs w-full" value={formData.year} onChange={e => setFormData({...formData, year: e.target.value})} />
              </td>
            </tr>
          </tbody>
        </table>

        {/* SECCIÓN A - REMUNERACIONES */}
        <div className="bg-black text-white p-0.5 text-[7px] font-black uppercase px-2">A. Estimación de Remuneraciones (Bs.)</div>
        <table className="ari-table mb-2">
          <tbody>
            <tr>
              <td>EMPRESA A: Bs. <input type="number" className="input-ari w-32" value={formData.remunA || ''} onChange={e => handleNumericInput('remunA', e.target.value)} /></td>
              <td>EMPRESA C: Bs. <input type="number" className="input-ari w-32" value={formData.remunC || ''} onChange={e => handleNumericInput('remunC', e.target.value)} /></td>
            </tr>
            <tr className="bg-gray-seniat/50 h-8">
              <td className="text-right font-black text-[9px] italic pr-4">Total Percibir (A)</td>
              <td className="flex justify-between items-center px-4 font-black">
                <span className="box-title">A</span> <span className="text-xs">Bs. {formatNum(totalRemunBs)}</span>
              </td>
            </tr>
          </tbody>
        </table>

        {/* SECCIÓN B - UNIDADES TRIBUTARIAS */}
        <div className="bg-black text-white p-0.5 text-[7px] font-black uppercase px-2">B. Conversión a U.T.</div>
        <table className="ari-table mb-2">
          <tbody>
            <tr className="h-10 text-center font-black">
              <td>Total Bs. {formatNum(totalRemunBs)}</td>
              <td className="border-x-2 border-black">Valor U.T. <input className="w-12 text-center border-b border-black" value={formData.utValue} onChange={e => handleNumericInput('utValue', e.target.value)} /></td>
              <td className="bg-blue-50">
                <div className="flex items-center justify-center gap-4 text-sm"><span>{formatNum(casillaBUT)}</span> <span className="box-title">B</span></div>
              </td>
            </tr>
          </tbody>
        </table>

        {/* SECCIÓN C, D, E - DESGRAVAMEN */}
        <div className="bg-black text-white p-0.5 text-[7px] font-black uppercase px-2">C/D/E. Desgravámenes</div>
        <div className="flex border-x-2 border-b-2 border-black bg-white mb-2 h-20">
          <div className="w-[60%] border-r border-black p-2 text-[7px] font-bold">
            <div className="flex justify-between"><span>INSTITUTOS DOCENTES</span> <span>{formatNum(formData.desgrav1)}</span></div>
            <div className="flex justify-between"><span>SERVICIOS MÉDICOS</span> <span>{formatNum(formData.desgrav2)}</span></div>
            <div className="flex justify-between font-black border-t border-black mt-2"><span>TOTAL Bs.</span> <span>{formatNum(totalDesgravBs)}</span></div>
          </div>
          <div className="w-[40%] flex flex-col font-black">
            <div className="flex-1 border-b border-black flex items-center justify-between px-2"><span>EN U.T.</span> <span>{formatNum(casillaDUT)}</span> <span className="box-title">D</span></div>
            <div className="flex-1 flex items-center justify-between px-2 bg-yellow-50/30">
              <div className="flex gap-1 items-center"><input type="checkbox" checked={formData.useDesgravamenUnico} onChange={() => setFormData({...formData, useDesgravamenUnico: !formData.useDesgravamenUnico})} /> <span className="text-[6px]">ÚNICO (774)</span></div>
              <span>774,00</span> <span className="box-title">E</span>
            </div>
          </div>
        </div>

        {/* RESULTADO F */}
        <div className="border-2 border-black p-2 flex justify-between items-center mb-2 bg-gray-50">
           <span className="font-black text-[9px]">ENRIQUECIMIENTO NETO (F) = B - (D o E)</span>
           <div className="flex items-center gap-4 font-black">
              <span className="text-xl text-blue-900 underline">{formatNum(casillaFUT)}</span>
              <span className="box-title !text-base px-4">F</span>
              <span className="text-[8px]">U.T.</span>
           </div>
        </div>

        {/* G & H */}
        <div className="grid grid-cols-2 gap-2 mb-2">
          <div className="border border-black p-2 bg-white flex flex-col justify-between">
             <span className="font-black text-[8px] uppercase border-b border-black mb-1">G. Impuesto Determinado</span>
             <div className="flex justify-between items-center font-black">
               <span className="text-xl text-blue-900">{formatNum(casillaGUT)}</span>
               <span className="box-title text-sm">G</span>
             </div>
          </div>
          <div className="border border-black p-2 bg-white">
             <span className="font-black text-[8px] uppercase border-b border-black mb-1">H. Rebajas al Impuesto</span>
             <div className="text-[8px] font-bold">
               <div className="flex justify-between"><span>PERSONAL</span><span>10,00</span></div>
               <div className="flex justify-between items-center">
                 <span>CARGAS ({formData.cargaFamiliarCount}x10)</span>
                 <input type="number" className="w-8 border border-black text-center" value={formData.cargaFamiliarCount} onChange={e => handleNumericInput('cargaFamiliarCount', e.target.value)} />
               </div>
               <div className="flex justify-between border-t border-black mt-1 font-black pt-1"><span>TOTAL (H)</span> <span>{formatNum(totalRebajasUT)}</span> <span className="box-title">H</span></div>
             </div>
          </div>
        </div>

        {/* RESULTADO FINAL I & J */}
        <div className="grid grid-cols-2 gap-2 mb-4">
           <div className="border-2 border-black p-2 bg-gray-100 flex justify-between items-center">
              <span className="text-[9px] font-black uppercase">TOTAL A RETENER (I)</span>
              <div className="flex items-center gap-2 font-black text-xl text-blue-900">
                <span>{formatNum(casillaIUT)}</span><span className="box-title">I</span>
              </div>
           </div>
           <div className="border-2 border-black p-2 bg-yellow-50 flex justify-between items-center">
              <span className="text-[9px] font-black uppercase">% RETENCIÓN (J)</span>
              <div className="flex items-center gap-2 font-black text-3xl text-blue-900">
                 <span>{formatNum(porcentajeJ).replace('.', ',')}</span><span className="text-xl">%</span><span className="box-title !bg-red-700">J</span>
              </div>
           </div>
        </div>

        {/* TARIFA */}
        <table className="ari-table text-center font-bold !text-[6px] mb-4">
          <thead className="bg-gray-100">
            <tr><th>HASTA (U.T.)</th><th>TASA %</th><th>SUSTRAENDO (U.T.)</th></tr>
          </thead>
          <tbody>
            {[ [1000, '6%', 0], [1500, '9%', 30], [2000, '12%', 75], [2500, '16%', 155], [3000, '20%', 255], [6000, '29%', 575] ].map((r, i) => (
              <tr key={i}><td>{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td></tr>
            ))}
          </tbody>
        </table>

        {/* FIRMAS */}
        <div className="grid grid-cols-2 mt-auto border-t border-black pt-8 pb-4">
          <div className="text-center">
            <div className="w-[70%] border-t border-black mx-auto pt-1 font-black text-[9px]">Firma Contribuyente</div>
          </div>
          <div className="text-center flex flex-col items-center">
             <div className="w-24 h-16 border border-dashed border-gray-400 flex items-center justify-center text-[7px] font-black text-gray-300">SELLO RECEPCIÓN</div>
          </div>
        </div>

        <div className="text-center text-[7px] text-gray-400 font-black mt-2">SAC AR-CV VEN | VENEZUELA 2026</div>
      </div>
    </div>
  );
};

export default ARIFormPage;
