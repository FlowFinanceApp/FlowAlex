import { useEffect, useState } from 'react';
// Importa componentes do Chart.js para criar o gráfico de Rosca (Doughnut)
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

// Registra os elementos necessários do Chart.js globalmente
ChartJS.register(ArcElement, Tooltip, Legend);

function App() {
  // --- ESTADOS (VARIÁVEIS QUE GUARDAM DADOS NA TELA) ---
  
  // Guarda o valor total do saldo (vem do Python)
  const [total, setTotal] = useState(0);
  
  // Controla qual botão da barra inferior está ativo ('dashboard' ou 'history')
  const [abaAtiva, setAbaAtiva] = useState('dashboard');
  
  // Guarda a configuração e os dados do gráfico
  const [dadosGrafico, setDadosGrafico] = useState({
    labels: [],
    datasets: [{ data: [], backgroundColor: [] }]
  });
  
  // Guarda a lista de transações recentes
  const [transacoes, setTransacoes] = useState([]);

  // --- FUNÇÃO PARA BUSCAR DADOS DO BACKEND ---
  const carregarDados = () => {
    // Faz a requisição para a API Python (Flask)
    fetch('http://127.0.0.1:5000/api/dashboard')
      .then((res) => res.json()) // Converte a resposta para JSON
      .then((data) => {
        // Atualiza os estados com os dados recebidos
        setTotal(data.total || 0);
        setTransacoes(data.transacoes || []);

        // Se houver dados para o gráfico, monta a estrutura exigida pelo Chart.js
        if (data.grafico && data.grafico.length > 0) {
          setDadosGrafico({
            labels: data.grafico.map((g) => g.categoria), // Ex: ["Alimentação", "Lazer"]
            datasets: [
              {
                data: data.grafico.map((g) => g.valor), // Ex: [150.00, 500.00]
                // Cores das fatias
                backgroundColor: ['#00a3ff', '#00ff85', '#ffbb28', '#ff8042', '#8884d8'],
                borderWidth: 0, // Remove as bordas das fatias
                hoverOffset: 15, // Efeito de expansão ao passar o mouse
              },
            ],
          });
        }
      })
      .catch((err) => console.error('Erro ao conectar com Python:', err));
  };

  // --- USE EFFECT ---
  // Executa uma única vez quando a tela carrega para buscar os dados iniciais
  useEffect(() => {
    carregarDados();
  }, []);

  // --- RENDERIZAÇÃO (HTML/JSX) ---
  return (
    <div className="flex min-h-screen bg-[#0b0e14] text-white font-sans">
      
      {/* 1. SIDEBAR (Barra Lateral Esquerda) */}
      <aside className="w-64 bg-[#14171f] border-r border-white/5 p-8 flex flex-col gap-10">
        <div className="flex items-center gap-3 font-bold text-xl">
          <div className="w-3 h-3 bg-neon-blue rounded-full shadow-[0_0_12px_#00a3ff]"></div>
          <span>Flow Finance</span>
        </div>
        
        {/* Menu de Navegação Vertical */}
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

      {/* 2. ÁREA PRINCIPAL (Onde ficam os gráficos e dados) */}
      <main className="flex-1 p-8 bg-[#0b0e14] overflow-y-auto">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          
          {/* COLUNA ESQUERDA (Ocupa 2/3 da largura) */}
          <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Card: Saldo Total */}
            <div className="bg-white p-6 rounded-4xl shadow-sm h-44 flex flex-col justify-between">
              <div>
                <h1 className="text-gray-800 text-lg font-bold">Nova Transação</h1>
                <p className="text-4xl font-bold text-neon-blue mt-2">
                  {/* Formata o número para BRL (R$ 1.000,00) */}
                  R$ {Number(total || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <p className="text-gray-400 text-[10px] font-medium uppercase tracking-wider">Salary Gasto 61%</p>
            </div>

            {/* Card: Principal Insight */}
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

            {/* Card: Gráfico de Rosca */}
            <div className="md:col-span-2 bg-white p-8 rounded-4xl shadow-sm h-auto">
              <h2 className="text-gray-800 text-xl font-bold mb-6">Onde seu dinheiro foi</h2>
              <div className="h-64 w-full flex justify-center items-center">
                
                {/* CONFIGURAÇÃO AVANÇADA DO GRÁFICO */}
                <Doughnut
                  data={dadosGrafico}
                  options={{
                    cutout: '65%', // Define o tamanho do "buraco" da rosca
                    plugins: {
                      legend: {
                        position: 'right', // Legenda à direita
                        labels: {
                          usePointStyle: true, // Usa bolinhas em vez de quadrados
                          pointStyle: 'circle',
                          padding: 20,
                          font: { size: 12 },
                          
                          // FUNÇÃO CUSTOMIZADA DA LEGENDA
                          // Gera o texto com porcentagem e risca o item se estiver oculto
                          generateLabels: (chart) => {
                            const data = chart.data;
                            if (data.labels.length && data.datasets.length) {
                              // Calcula o total para fazer a porcentagem
                              const totalVal = data.datasets[0].data.reduce((a, b) => a + b, 0);
                              
                              return data.labels.map((label, i) => {
                                const value = data.datasets[0].data[i];
                                const percentage = totalVal > 0 ? ((value / totalVal) * 100).toFixed(0) : 0;
                                
                                // Verifica se o usuário clicou para ocultar essa fatia
                                const isHidden = !chart.getDataVisibility(i);

                                return {
                                  text: `${label} (${percentage}%)`, // Texto final (ex: Lazer (10%))
                                  fillStyle: isHidden ? '#cecece' : data.datasets[0].backgroundColor[i], // Cor cinza se oculto
                                  strokeStyle: data.datasets[0].backgroundColor[i],
                                  lineWidth: 0,
                                  hidden: isHidden, // Propriedade interna do Chart.js
                                  textDecoration: isHidden ? 'line-through' : '', // Risca o texto visualmente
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
                          // Tooltip customizado para mostrar valor em R$ e %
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

          {/* COLUNA DIREITA (Ocupa 1/3 da largura) */}
          <div className="bg-white p-8 rounded-4xl shadow-sm h-full">
            <h3 className="text-gray-800 text-xl font-bold mb-8">Transações Recentes</h3>
            <div className="flex flex-col gap-6">
              {/* Loop para listar apenas as 6 primeiras transações */}
              {transacoes.slice(0, 6).map((t, i) => (
                <div key={i} className="flex justify-between items-center pb-4 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-xl">
                      {/* Ícone condicional baseado na categoria */}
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

        {/* 3. BARRA INFERIOR (Dock Style) */}
        {/* Posicionada ao final do fluxo (mt-10) e centralizada (mx-auto) */}
        <div className="bg-white rounded-full h-24 shadow-2xl flex items-center justify-center gap-32 px-12 border border-gray-100 w-fit mx-auto mt-10">
          
          {/* Botão Dashboard */}
          <button 
            onClick={() => setAbaAtiva('dashboard')}
            className={`flex items-center gap-3 px-6 py-3 rounded-full transition-all duration-300 ${
                abaAtiva === 'dashboard' ? 'bg-blue-50 text-[#00a3ff]' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
            }`}
          >
             <span className="text-2xl">🏠</span>
             <span className="font-bold text-sm">Dashboard</span>
          </button>

          {/* Botão Central (+) */}
          <button className="bg-[#00a3ff] text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/40 transition-transform hover:scale-110 active:scale-95 text-3xl font-bold pb-1">
             +
          </button>

          {/* Botão History */}
          <button 
             onClick={() => setAbaAtiva('history')}
             className={`flex items-center gap-3 px-6 py-3 rounded-full transition-all duration-300 ${
                abaAtiva === 'history' ? 'bg-blue-50 text-[#00a3ff]' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
            }`}
          >
             <span className="text-2xl">🕒</span>
             <span className="font-bold text-sm">History</span>
          </button>

        </div>

      </main>
    </div>
  );
}

export default App;