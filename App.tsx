
import React, { useState, useEffect } from 'react';
import { View, Transaction, FlooringSample } from './types';
import Scanner from './components/Scanner';
import TransactionModal from './components/TransactionModal';

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.DASHBOARD);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [scannedSample, setScannedSample] = useState<FlooringSample | null>(null);

  // Persistence
  useEffect(() => {
    const saved = localStorage.getItem('floorsync_data');
    if (saved) {
      setTransactions(JSON.parse(saved));
    }
  }, []);

  const saveTransactions = (newTransactions: Transaction[]) => {
    setTransactions(newTransactions);
    localStorage.setItem('floorsync_data', JSON.stringify(newTransactions));
  };

  const handleScanComplete = (sample: FlooringSample) => {
    setScannedSample(sample);
  };

  const handleConfirmCheckout = (customerData: { name: string, phone: string }) => {
    if (!scannedSample) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      sample: scannedSample,
      customerName: customerData.name,
      customerPhone: customerData.phone,
      checkoutDate: new Date().toISOString(),
      status: 'checked-out'
    };

    saveTransactions([newTransaction, ...transactions]);
    setScannedSample(null);
    setView(View.DASHBOARD);
  };

  const handleReturn = (id: string) => {
    const updated = transactions.map(t => 
      t.id === id ? { ...t, status: 'returned' as const, checkinDate: new Date().toISOString() } : t
    );
    saveTransactions(updated);
  };

  const activeCheckouts = transactions.filter(t => t.status === 'checked-out');
  const history = transactions.filter(t => t.status === 'returned');

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-24">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between max-w-5xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">FloorSync</h1>
          </div>
          <div className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            Staff Portal
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full p-6">
        {view === View.DASHBOARD && (
          <div className="space-y-8">
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  Active Check-Outs
                  <span className="bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded text-xs font-bold">
                    {activeCheckouts.length}
                  </span>
                </h2>
              </div>
              
              {activeCheckouts.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300">
                  <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-slate-700 font-semibold">No active samples out</h3>
                  <p className="text-slate-500 text-sm max-w-xs mx-auto mt-1">Tap the plus button below to scan a label and check out a sample.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeCheckouts.map(t => (
                    <div key={t.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow group">
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-bold text-slate-800 text-lg leading-tight">{t.sample.styleName}</h3>
                              <p className="text-slate-500 font-medium text-sm mb-3">{t.sample.colorName}</p>
                            </div>
                            <div className="bg-amber-50 text-amber-600 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">
                              Out
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 py-3 border-y border-slate-50 my-2">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                              {t.customerName[0]}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-700">{t.customerName}</p>
                              <p className="text-xs text-slate-500">{t.customerPhone}</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2">
                            <span className="text-xs text-slate-400 font-medium">
                              {new Date(t.checkoutDate).toLocaleDateString()}
                            </span>
                            <button 
                              onClick={() => handleReturn(t.id)}
                              className="text-sm font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-4 py-2 rounded-lg transition-colors"
                            >
                              Mark Returned
                            </button>
                          </div>
                        </div>
                        {t.sample.imageUrl && (
                          <img src={t.sample.imageUrl} className="w-24 h-24 object-cover rounded-xl border border-slate-100 shrink-0" alt="Label" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {view === View.HISTORY && (
          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-800">Return History</h2>
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Sample</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Timeline</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400 italic">No historical data yet</td>
                    </tr>
                  ) : (
                    history.map(t => (
                      <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-800">{t.sample.styleName}</p>
                          <p className="text-sm text-slate-500">{t.sample.colorName}</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-slate-700">{t.customerName}</p>
                          <p className="text-xs text-slate-500">{t.customerPhone}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-xs space-y-0.5">
                            <p className="text-slate-400">Out: {new Date(t.checkoutDate).toLocaleDateString()}</p>
                            <p className="text-slate-600 font-medium">In: {t.checkinDate ? new Date(t.checkinDate).toLocaleDateString() : '-'}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded">
                            Returned
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-3 flex items-center justify-center z-40">
        <div className="max-w-lg w-full flex items-center justify-between">
          <button 
            onClick={() => setView(View.DASHBOARD)}
            className={`flex flex-col items-center gap-1 transition-colors ${view === View.DASHBOARD ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="text-[10px] font-bold">DASHBOARD</span>
          </button>

          <button 
            onClick={() => setView(View.SCANNER)}
            className="bg-indigo-600 text-white w-14 h-14 rounded-full flex items-center justify-center -mt-10 shadow-xl shadow-indigo-200 active:scale-95 transition-transform"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
          </button>

          <button 
            onClick={() => setView(View.HISTORY)}
            className={`flex flex-col items-center gap-1 transition-colors ${view === View.HISTORY ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-[10px] font-bold">HISTORY</span>
          </button>
        </div>
      </nav>

      {/* Overlays */}
      {view === View.SCANNER && !scannedSample && (
        <Scanner 
          onScanComplete={handleScanComplete}
          onCancel={() => setView(View.DASHBOARD)}
        />
      )}

      {scannedSample && (
        <TransactionModal 
          sample={scannedSample}
          onConfirm={handleConfirmCheckout}
          onClose={() => setScannedSample(null)}
        />
      )}
    </div>
  );
};

export default App;
