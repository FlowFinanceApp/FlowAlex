import { useEffect, useState } from 'react';

function App() {
  const [total, setTotal] = useState(0);
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');

  // 1. Definimos a função de busca fora do useEffect.
  // Isso permite que ela seja chamada a qualquer momento (ao carregar ou após salvar).
  const carregarDados = () => {
    fetch('http://127.0.0.1:5000/api/dashboard')
      .then(res => res.json())
      .then(data => setTotal(data.total))
      .catch(err => console.error("O python está desligado!", err));
  };

  // 2. Este useEffect roda apenas UMA vez, quando o site abre.
  useEffect(() => {
    carregarDados();
  }, []);

  // 3. Função para enviar dados ao Python
  const salvarNoPython = () => {
    if (!nome || !valor) {
      alert("Ei! Preencha o nome e o valor antes de salvar.");
      return;
    }

    const novaDespesa = {
      item: nome,
      valor: parseFloat(valor.replace(',', '.')),
      categoria: "Outros"
    };

    fetch('http://127.0.0.1:5000/api/transacao', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(novaDespesa)
    })
    .then(res => res.json())
    .then(data => {
      // Quando o Python confirma o salvamento:
      setNome(''); 
      setValor('');
      carregarDados(); // <--- MÁGICA: Atualiza o saldo na tela sem F5
      alert("Sucesso: " + data.mensagem);
    })
    .catch(err => console.error("Erro ao salvar:", err));
  };

  return (
    <div className='flex items-center justify-center min-h-screen bg-dark-bg p-4'>
      <div className='bg-dark-card p-10 rounded-4xl border border-neon-blue/20 shadow-3xl flex flex-col items-center w-full max-w-sm gap-4'>
        
        <div className="text-center">
          <h1 className='text-gray-400 text-sm uppercase tracking-widest font-medium'>Saldo Atual</h1>
          {/* Formatação para Moeda Brasileira */}
          <p className='text-5xl font-bold text-neon-blue mt-1'>
            R$ {total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>

        <div className='w-full flex flex-col gap-2'>
          <input
            type='text'
            placeholder='Nome do item'
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className='bg-dark-bg p-4 rounded-xl border border-white/5 outline-none focus:border-neon-blue w-full text-white'
          />

          <input 
            type='text'
            inputMode='decimal' 
            placeholder='Valor (R$)' 
            value={valor} 
            onChange={(e) => setValor(e.target.value)} 
            className='bg-dark-bg p-4 rounded-xl border border-white/5 outline-none focus:border-neon-blue w-full appearance-none text-white'
          />
        </div>

        <hr className='border-white/5 w-full my-2' />

        <button 
          onClick={salvarNoPython}
          className='bg-neon-blue text-dark-bg font-bold py-3 px-10 rounded-xl hover:opacity-90 active:scale-95 transition-all w-fit shadow-lg shadow-neon-blue/10'
        > 
          Salvar
        </button>
      </div>
    </div>
  );
}

export default App;