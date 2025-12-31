
import React from 'react';
import { Link } from 'react-router-dom';

const IdentityPage: React.FC = () => {
  const highlightChat = () => {
    const chatBtn = document.querySelector('[title="Abrir Asistente AI"]');
    if (chatBtn) {
      chatBtn.classList.add('ring-4', 'ring-accent', 'scale-125');
      setTimeout(() => {
        chatBtn.classList.remove('ring-4', 'ring-accent', 'scale-125');
      }, 2000);
    }
  };

  return (
    <div className="font-body">
      <div className="border-b border-gray-200 dark:border-gray-800 bg-surface-light dark:bg-surface-dark sticky top-0 z-50">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <header className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="h-8 px-2 rounded bg-primary text-white flex items-center justify-center relative overflow-hidden group">
                <span className="font-display font-black text-sm tracking-wide mr-1">SAC</span>
                <div className="h-3 w-3 bg-accent rounded-sm transform rotate-45"></div>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-primary dark:text-white font-display uppercase">SAC AR-CV VEN</h1>
            </Link>
            <nav className="hidden md:flex items-center gap-8">
              <Link className="text-sm font-medium text-text-main hover:text-primary-light dark:text-gray-300 dark:hover:text-white transition-colors" to="/dashboard">Panel</Link>
              <Link className="text-sm font-medium text-text-main hover:text-primary-light dark:text-gray-300 dark:hover:text-white transition-colors" to="/arcv">Comprobantes</Link>
              <Link className="text-sm font-medium text-text-main hover:text-primary-light dark:text-gray-300 dark:hover:text-white transition-colors" to="/ari">Formularios AR-I</Link>
              <div className="relative group">
                <button 
                  onClick={highlightChat}
                  className="flex items-center gap-1 text-sm font-bold text-primary-light dark:text-accent bg-primary-light/10 px-3 py-1 rounded-full animate-pulse"
                >
                  <span className="material-symbols-outlined text-sm">smart_toy</span>
                  Chat AI
                </button>
              </div>
            </nav>
            <div className="flex items-center gap-4">
              <div 
                className="size-9 rounded-full bg-gray-200 dark:bg-gray-700 bg-cover bg-center border-2 border-white dark:border-gray-600 shadow-sm"
                style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuDYDHd7r_4RQN54DWXqiGGm2t0OW28Wj9ZF0q53eOQu9tPP-DMR3gNX_Y3qzBuANrtEr5xq40JNCcP-8GYN3tqOByrWvfK-iWKx2dvd-x6eXmMwN_MFKf4CsIONZ7UsB7CXi8_J4ThbNV3FQkraTAEb7k7oMvLiZ1K3-17iyHgntWpgWrIt--x_IQdANoH8YfuYIQBN7qjpi6tKp46VCqEqAuoYR04zyz0zjlBNryjrBB2O9EhC7dKtHzwDsWrt3-CXwHQURFTIgE0")'}}
              ></div>
            </div>
          </header>
        </div>
      </div>
      <main className="w-full min-h-screen py-10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12">
          <div className="flex flex-col gap-4 border-b border-gray-200 dark:border-gray-700 pb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-gray-100 dark:bg-gray-800 w-fit border border-gray-200 dark:border-gray-700">
              <span className="size-2 rounded-full bg-accent"></span>
              <span className="text-xs font-bold text-primary dark:text-gray-200 uppercase tracking-wider">Sistema v2.5 - Estable</span>
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-primary dark:text-white tracking-tight mb-3 font-display">Gestión Fiscal Inteligente</h1>
              <p className="text-lg text-text-muted dark:text-gray-400 max-w-3xl font-body">
                Plataforma especializada en la gestión de retenciones ISLR para el mercado venezolano. Cumplimiento legal automatizado con soporte de inteligencia artificial.
              </p>
              <div className="mt-6 flex gap-4">
                <Link to="/dashboard" className="bg-dash-primary text-white px-6 py-3 rounded-lg font-bold shadow-lg hover:bg-dash-primary-dark transition-all">Acceder al Panel</Link>
                <Link to="/arcv" className="bg-white dark:bg-surface-dark text-primary dark:text-white border border-gray-200 dark:border-gray-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-50 transition-all">Ver Comprobantes</Link>
              </div>
            </div>
          </div>
          
          <section className="flex flex-col gap-6">
            <div className="flex items-center gap-2 text-primary dark:text-accent mb-2 border-l-4 border-accent pl-3">
              <h2 className="text-xl font-bold uppercase tracking-wide font-display">Módulos Disponibles</h2>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Link to="/ari" className="group bg-surface-light dark:bg-surface-dark rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700 hover:border-dash-primary transition-all">
                <div className="size-12 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined">description</span>
                </div>
                <h3 className="text-xl font-bold text-primary dark:text-white font-display mb-2">Formulario AR-I</h3>
                <p className="text-sm text-text-muted dark:text-gray-400">Estimación de rentas y porcentaje de retención para empleados. Año fiscal 2026 actualizado.</p>
              </Link>
              <Link to="/arcv" className="group bg-surface-light dark:bg-surface-dark rounded-xl p-8 shadow-sm border border-gray-200 dark:border-gray-700 hover:border-dash-primary transition-all">
                <div className="size-12 rounded-lg bg-orange-50 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined">fact_check</span>
                </div>
                <h3 className="text-xl font-bold text-primary dark:text-white font-display mb-2">Comprobante AR-CV</h3>
                <p className="text-sm text-text-muted dark:text-gray-400">Generación de comprobantes de retención acumulada para el personal con formato SENIAT.</p>
              </Link>
              <button 
                onClick={highlightChat}
                className="group bg-primary rounded-xl p-8 shadow-lg text-white flex flex-col justify-center items-center gap-4 text-center hover:scale-105 transition-all"
              >
                <span className="material-symbols-outlined text-4xl text-accent animate-bounce">smart_toy</span>
                <h3 className="text-lg font-bold font-display uppercase tracking-widest">Asistente AI</h3>
                <p className="text-xs text-white/70">Haz clic aquí para activar el chat de soporte tributario abajo a la derecha.</p>
              </button>
            </div>
          </section>
        </div>
      </main>
      <footer className="bg-primary dark:bg-surface-dark border-t border-gray-800 dark:border-gray-800 py-12 mt-12 text-gray-300">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="font-display font-bold text-white tracking-wide">SAC AR-CV VEN © 2026 | Sistema de Gestión Fiscal</p>
          <div className="flex gap-6 text-sm">
            <Link to="/dashboard" className="hover:text-white transition-colors">Panel</Link>
            <Link to="/arcv" className="hover:text-white transition-colors">Comprobantes</Link>
            <Link to="/ari" className="hover:text-white transition-colors">AR-I</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default IdentityPage;
