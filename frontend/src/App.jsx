import { useEffect, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [total, setTotal] = useState(0);
  const [dadosGrafico, setDadosGrafico] = useState({
    labels: [],
    datasets: [{ data: [], backgroundColor: [] }]
  });
  const [transacoes, setTransacoes] = useState([]);

  const carregarDados = () => {
    fetch('http://127.0.0.1:5000/api/dashboard')
      .then((res) => res.json())
      .then((data) => {
        setTotal(data.total || 0);
        setTransacoes(data.transacoes || []);

        if (data.grafico && data.grafico.length > 0) {
          setDadosGrafico({
            labels: data.grafico.map((g) => g.categoria),
            datasets: [
              {
                data: data.grafico.map((g) => g.valor),
                backgroundColor: ['#00a3ff', '#00ff85', '#ffbb28', '#ff8042', '#8884d8'],
                borderWidth: 0,
                hoverOffset: 15,
              },
            ],
          });
        }
      })
      .catch((err) => console.error('Erro ao conectar com Python:', err));
  };

  useEffect(() => {
    carregarDados();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#0b0e14] text-white font-sans">
      <aside className="w-64 bg-[#14171f] border-r border-white/5 p-8 flex flex-col gap-10">
        <div className="flex items-center gap-3 font-bold text-xl">
          <div className="w-3 h-3 bg-neon-blue rounded-full shadow-[0_0_12px_#00a3ff]"></div>
          <span>Flow Finance</span>
        </div>
        <nav className="flex flex-col gap-4">
          <button className="text-slate-400 group flex items-center gap-3 w-full p-1.5 rounded-full transition-all duration-300 hover:shadow-[0_0_25px_rgba(0,163,255,0.6)] hover:text-neon-blue font-bold">
            <span role="img" aria-label="dashboard">🏠</span> Dashboard
          </button>
          <button className="text-slate-400 group flex items-center gap-3 w-full p-1.5 rounded-full transition-all duration-300 hover:shadow-[0_0_25px_rgba(0,163,255,0.6)] hover:text-neon-blue font-bold">
            <span role="img" aria-label="add">➕</span> Add Transaction
          </button>
          <button className="text-slate-400 group flex items-center gap-3 w-full p-1.5 rounded-full transition-all duration-300 hover:shadow-[0_0_25px_rgba(0,163,255,0.6)] hover:text-neon-blue font-bold">
            <span role="img" aria-label="history">🕒</span> History & Reports
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-8 bg-[#0b0e14] overflow-y-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-4xl shadow-sm h-44 flex flex-col justify-between">
              <div>
                <h1 className="text-gray-800 text-lg font-bold">Nova Transação</h1>
                <p className="text-4xl font-bold text-neon-blue mt-2">
                  R$ {Number(total || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <p className="text-gray-400 text-[10px] font-medium uppercase tracking-wider">Salary Gasto 61%</p>
            </div>

            <div className="bg-white p-6 rounded-4xl shadow-sm h-44 flex items-start gap-4">
              <div className="bg-[#eef8ff] p-3 rounded-2xl flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00a3ff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
                </svg>
              </div>
              <div>
                <h3 className="text-gray-800 font-bold text-lg leading-tight">Principal Insight</h3>
                <p className="text-gray-400 text-sm mt-1">Reduza Lazer em R$ 150 este mês</p>
              </div>
            </div>

            <div className="md:col-span-2 bg-white p-8 rounded-4xl shadow-sm h-auto">
              <h2 className="text-gray-800 text-xl font-bold mb-6">Onde seu dinheiro foi</h2>
              <div className="h-64 w-full flex justify-center items-center">
                <Doughnut
                  data={dadosGrafico}
                  options={{
                    cutout: '65%',
                    plugins: {
                      legend: {
                        position: 'right',
                        labels: {
                          usePointStyle: true,
                          pointStyle: 'circle',
                          padding: 20,
                          font: { size: 12 },
                          generateLabels: (chart) => {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                              const totalVal = data.datasets[0].data.reduce((a, b) => a + b, 0);
                              return data.labels.map((label, i) => {
                                const value = data.datasets[0].data[i];
                                const percentage = totalVal > 0 ? ((value / totalVal) * 100).toFixed(0) : 0;
                                return {
                                  text: `${label} (${percentage}%)`,
                                  fillStyle: data.datasets[0].backgroundColor[i],
                                  strokeStyle: data.datasets[0].backgroundColor[i],
                                  lineWidth: 0,
                                  index: i
                                };
                              });
                            }
                            return [];
                          }
                        }
                      },
                      tooltip: {
                        callbacks: {
                          label: (context) => {
                            const totalVal = context.dataset.data.reduce((a, b) => a + b, 0);
                            const value = context.raw;
                            const percentage = ((value / totalVal) * 100).toFixed(1);
                            return ` R$ ${value.toLocaleString('pt-BR')} (${percentage}%)`;
                          }
                        }
                      }
                    },
                    maintainAspectRatio: false
                  }}
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-4xl shadow-sm h-full">
            <h3 className="text-gray-800 text-xl font-bold mb-8">Transações Recentes</h3>
            <div className="flex flex-col gap-6">
              {transacoes.slice(0, 6).map((t, i) => (
                <div key={i} className="flex justify-between items-center pb-4 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-xl">
                      {t.categoria === 'Alimentação' ? '🍔' : '📦'}
                    </div>
                    <div>
                      <p className="text-gray-800 font-bold text-sm">{t.item}</p>
                      <p className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">{t.categoria}</p>
                    </div>
                  </div>
                  <span className="text-red-500 font-bold text-sm">- R$ {t.valor}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;