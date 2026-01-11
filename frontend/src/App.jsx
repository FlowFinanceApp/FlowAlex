import { useEffect, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

// Registro dos componentes necessários do Chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  const [total, setTotal] = useState(0);
  const [dadosGrafico, setDadosGrafico] = useState({
    labels: [],
    datasets: [{ data: [], backgroundColor: [] }]
  });

  // Busca os dados do seu backend Python
  const carregarDados = () => {
    fetch('http://127.0.0.1:5000/api/dashboard')
      .then(res => res.json())
      .then(data => {
        setTotal(data.total || 0);
        
        if (data.grafico && data.grafico.length > 0) {
          setDadosGrafico({
            labels: data.grafico.map(g => g.categoria),
            datasets: [{
              data: data.grafico.map(g => g.valor),
              backgroundColor: ['#00a3ff', '#00ff85', '#ffbb28', '#ff8042', '#8884d8'],
              borderWidth: 0,
              hoverOffset: 15
            }]
          });
        }
      })
      .catch(err => console.error("Erro ao conectar com Python:", err));
  };

  useEffect(() => {
    carregarDados();
  }, []);

  return (
    <div className='flex min-h-screen bg-[#0b0e14] text-white font-sans'>
      
      {/* SIDEBAR */}
      <aside className='w-64 bg-[#14171f] border-r border-white/5 p-8 flex flex-col gap-10'>
        <div className='flex items-center gap-3 font-bold text-xl'>
          <div className='w-3 h-3 bg-[#00a3ff] rounded-full shadow-[0_0_12px_#00a3ff]'></div>
          <span>Flow Finance</span>
        </div>
        <nav className='flex flex-col gap-4'>
          <button className='text-blue-400 bg-blue-500/10 p-3 rounded-xl text-left font-bold'>🏠 Dashboard</button>
        </nav>
      </aside>

      {/* ÁREA CENTRAL */}
      <main className='flex-1 flex flex-col items-center py-10 gap-8 overflow-y-auto'>
        
        {/* 1. CARD DE SALDO */}
        <div className='w-full max-w-2xl bg-white p-12 rounded-[40px] shadow-xl text-center'>
          <h1 className='text-gray-400 text-xs uppercase font-bold tracking-widest'>Saldo Atual</h1>
          <p className='text-7xl font-bold text-[#00a3ff] mt-2'>
            R$ {Number(total || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>

        {/* 2. CARD DO GRÁFICO COM PORCENTAGEM */}
        <div className='w-full max-w-2xl bg-white p-10 rounded-[40px] shadow-xl'>
          <h2 className='text-gray-800 text-xl font-bold mb-8'>Onde seu dinheiro foi</h2>
          <div className='h-72 w-full flex justify-center items-center'>
            {dadosGrafico.datasets[0].data.length > 0 ? (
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
                        padding: 25,
                        font: { size: 14, weight: '500' },
                        color: '#64748b'
                      }
                    },
                    // LÓGICA DE PORCENTAGEM NO TOOLTIP
                    tooltip: {
                      callbacks: {
                        label: function(context) {
                          const dataset = context.dataset.data;
                          const valorTotal = dataset.reduce((acc, curr) => acc + curr, 0);
                          const valorAtual = context.raw;
                          const porcentagem = ((valorAtual / valorTotal) * 100).toFixed(1);
                          return ` ${context.label}: R$ ${valorAtual} (${porcentagem}%)`;
                        }
                      }
                    }
                  },
                  maintainAspectRatio: false
                }} 
              />
            ) : (
              <p className='text-gray-400 italic'>Carregando dados das transações...</p>
            )}
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;