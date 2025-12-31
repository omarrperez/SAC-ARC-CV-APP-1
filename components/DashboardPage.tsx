
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface TaxUnitConfig {
  year: string;
  value: number;
}

const DashboardPage: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const navigate = useNavigate();
  const [taxUnit, setTaxUnit] = useState<TaxUnitConfig>({ year: '2025', value: 43.00 });
  
  const [tempYear, setTempYear] = useState('2025');
  const [tempValue, setTempValue] = useState('43.00');

  const handleSaveConfig = () => {
    setTaxUnit({
      year: tempYear,
      value: parseFloat(tempValue) || 0
    });
    setShowConfigModal(false);
  };

  const copyAllProject = () => {
    const code = `SISTEMA SAC AR-CV VEN\n\nEste es un resumen del código fuente del proyecto. \nPara ver los archivos completos, use la pestaña 'CODE' en el panel izquierdo de AI Studio.`;
    navigator.clipboard.writeText(code);
    alert("Instrucción: Para copiar todo el código, debe ir a la pestaña 'CODE' arriba a la izquierda y copiar cada archivo manualmente. Esta ventana es una ayuda visual.");
  };

  return (
    <div className="font-body bg-background-light dark:bg-background-dark text-text-main antialiased min-h-screen flex flex-col overflow-hidden">
      
      {/* Modal de Configuración U.T. */}
      {showConfigModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-surface-dark w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
              <h3 className="text-xl font-bold text-primary dark:text-white font-display">Configurar Unidad Tributaria</h3>
              <button onClick={() => setShowConfigModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Año Fiscal</label>
                <select value={tempYear} onChange={(e) => setTempYear(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-lg dark:text-white">
                  <option value="2024">2024</option>
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Valor U.T. (Bs.)</label>
                <div className="relative">
                  <input type="number" step="0.01" value={tempValue} onChange={(e) => setTempValue(e.target.value)} className="w-full bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-lg pl-4 pr-12 py-2.5 dark:text-white" />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">Bs.</span>
                </div>
              </div>
            </div>
            <div className="p-6 bg-gray-50 dark:bg-gray-800/50 flex gap-3">
              <button onClick={() => setShowConfigModal(false)} className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 text-sm font-bold">Cancelar</button>
              <button onClick={handleSaveConfig} className="flex-1 px-4 py-2.5 rounded-lg bg-dash-primary text-white text-sm font-bold">Guardar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Exportación de Código */}
      {showExportModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-white dark:bg-surface-dark w-full max-w-3xl h-[80vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="p-6 bg-primary text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold font-display">CENTRO DE EXPORTACIÓN DE CÓDIGO</h3>
                <p className="text-xs text-accent font-black uppercase tracking-widest">Para llevar a tu servidor local</p>
              </div>
              <button onClick={() => setShowExportModal(false)} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 p-6 overflow-y-auto bg-gray-100 dark:bg-gray-900">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border-l-4 border-blue-500 mb-6">
                <p className="text-sm text-blue-800 dark:text-blue-300 font-medium">
                  <strong>IMPORTANTE:</strong> Para copiar el código completo, haz clic en la pestaña <strong>"CODE"</strong> que ves en la esquina superior izquierda de tu pantalla. Allí verás la lista de todos los archivos (`App.tsx`, `index.tsx`, etc.). Debes copiar el contenido de cada uno y pegarlo en tu computadora.
                </p>
              </div>
              <div className="space-y-4">
                 <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <h4 className="font-bold text-primary dark:text-white mb-2">Paso 1: Descargar el Proyecto</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Haz clic en el botón <strong>"DOWNLOAD APP"</strong> que ves arriba a la derecha. Esto descargará todos los archivos en un solo paquete .ZIP listo para usar.</p>
                 </div>
                 <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <h4 className="font-bold text-primary dark:text-white mb-2">Paso 2: Copia Manual (Si no puedes descargar)</h4>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Haz clic en <strong>CODE</strong> (arriba a la izquierda), selecciona un archivo de la lista, presiona <strong>Ctrl + A</strong> para seleccionar todo y <strong>Ctrl + C</strong> para copiar.</p>
                 </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 dark:border-gray-800 flex justify-center">
               <button 
                onClick={() => setShowExportModal(false)}
                className="bg-primary text-white px-10 py-3 rounded-2xl font-black shadow-xl hover:scale-105 transition-all"
               >
                 ENTENDIDO, VOLVER AL PANEL
               </button>
            </div>
          </div>
        </div>
      )}

      <header className="flex items-center justify-between border-b border-[#e5e7eb] dark:border-[#3a352f] bg-surface-light dark:bg-surface-dark px-6 py-3 sticky top-0 z-30 shadow-sm h-16">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-9 bg-dash-primary/10 rounded-lg text-dash-primary">
            <span className="material-symbols-outlined text-3xl">description</span>
          </div>
          <h1 className="text-text-main dark:text-white text-xl font-black font-display">
            SAC <span className="text-dash-primary uppercase">AR-CV VEN</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowExportModal(true)}
            className="hidden md:flex items-center gap-2 bg-primary dark:bg-gray-700 text-white px-4 py-2 rounded-xl text-xs font-black shadow-lg hover:bg-black transition-all"
          >
            <span className="material-symbols-outlined text-sm">code</span>
            AYUDA PARA COPIAR
          </button>
          <button className="md:hidden p-2 text-gray-600" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <span className="material-symbols-outlined">menu</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden h-[calc(100vh-64px)] relative">
        <aside className={`${sidebarOpen ? 'flex absolute inset-y-0 left-0 z-40 w-64' : 'hidden md:flex w-64'} flex-col bg-surface-light dark:bg-surface-dark border-r border-[#e5e7eb] dark:border-[#3a352f] overflow-y-auto`}>
          <div className="p-4 flex flex-col h-full justify-between">
            <nav className="space-y-1">
              <Link className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-dash-primary/10 text-dash-primary font-medium" to="/">
                <span className="material-symbols-outlined">dashboard</span>
                <span>Inicio</span>
              </Link>
              <Link className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5" to="/ari">
                <span className="material-symbols-outlined">description</span>
                <span>AR-I (Empleados)</span>
              </Link>
              <Link className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5" to="/arcv">
                <span className="material-symbols-outlined">fact_check</span>
                <span>AR-CV (Empleados)</span>
              </Link>
              <button 
                onClick={() => setShowExportModal(true)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 border border-dashed border-gray-300 mt-4"
              >
                <span className="material-symbols-outlined">terminal</span>
                <span>Obtener Código</span>
              </button>
            </nav>
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-y-auto bg-background-light dark:bg-background-dark p-6 md:p-10 relative">
          <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">
            <div className="bg-green-50 dark:bg-green-900/10 border-l-4 border-green-500 p-4 rounded-r-lg shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-green-500">check_circle</span>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">U.T. Vigente</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Año: {taxUnit.year} | Valor: {taxUnit.value.toLocaleString('es-VE')} Bs.</p>
                </div>
              </div>
              <button onClick={() => setShowConfigModal(true)} className="text-green-600 font-bold text-xs underline">Configurar</button>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-black text-text-main dark:text-white font-display">Panel de Control</h2>
                <p className="text-text-secondary dark:text-gray-400 mt-1">Gestión fiscal para Tech Solutions CA.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-transparent hover:border-dash-primary/20 overflow-hidden transition-all duration-300 group">
                <div className="h-32 bg-primary-light/10 p-6 flex items-end relative overflow-hidden">
                   <span className="material-symbols-outlined absolute -right-4 -top-4 text-primary-light/10 text-8xl transform -rotate-12">description</span>
                   <h3 className="text-2xl font-bold text-primary dark:text-white relative z-10">AR-I (Empleados)</h3>
                </div>
                <div className="p-6">
                   <p className="text-text-secondary dark:text-gray-400 text-sm mb-4">Formulario de determinación de porcentaje de retención.</p>
                   <button onClick={() => navigate('/ari')} className="w-full bg-dash-primary text-white font-bold py-2.5 rounded-lg hover:bg-dash-primary-dark transition-colors">Gestionar AR-I</button>
                </div>
              </div>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-transparent hover:border-dash-primary/20 overflow-hidden transition-all duration-300 group">
                <div className="h-32 bg-accent/10 p-6 flex items-end relative overflow-hidden">
                   <span className="material-symbols-outlined absolute -right-4 -top-4 text-accent/10 text-8xl transform rotate-12">fact_check</span>
                   <h3 className="text-2xl font-bold text-primary dark:text-white relative z-10">AR-CV (Empleados)</h3>
                </div>
                <div className="p-6">
                   <p className="text-text-secondary dark:text-gray-400 text-sm mb-4">Comprobantes de retenciones acumuladas del ejercicio.</p>
                   <button onClick={() => navigate('/arcv')} className="w-full border-2 border-dash-primary text-dash-primary font-bold py-2 rounded-lg hover:bg-dash-primary hover:text-white transition-all">Gestionar AR-CV</button>
                </div>
              </div>
            </div>

            {/* Nueva sección de utilidades */}
            <div className="bg-white dark:bg-surface-dark p-8 rounded-3xl border border-gray-200 dark:border-gray-700 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <div className="size-16 rounded-2xl bg-primary flex items-center justify-center text-white shadow-lg">
                  <span className="material-symbols-outlined text-4xl">cloud_download</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold dark:text-white">¿Deseas descargar el proyecto completo?</h3>
                  <p className="text-sm text-gray-500">Usa el botón "DOWNLOAD APP" arriba a la derecha para obtener todos los archivos.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowExportModal(true)}
                className="bg-accent text-primary px-8 py-3 rounded-2xl font-black shadow-lg hover:scale-105 transition-all"
              >
                VER AYUDA DE COPIA
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
