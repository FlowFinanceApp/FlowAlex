import {useEffect, useState} from 'react'; 

// Componente principal da aplicação
function App () {
  const [total, setTotal] = useState(0);
  const [nome, setNome] = useState('');
  const [valor, setValor] = useState('');
  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/dashboard')
    .then(res => res.json())
    .then(data => setTotal(data.total))
    .catch(err => console.error("O python está desligado!", err))
  }, [])
  useEffect(() => {
    // seu fetch atual do dashboard aqui
  }, []);

  // ADICIONE ESTA FUNÇÃO AQUI:
  const salvarNoPython = () => {
    if (!nome || !valor) {
      alert("Ei! Preencha o nome e o valor antes de salvar.");
      return;
    }
    
    // Por enquanto, vamos apenas mostrar um alerta com os dados
    alert(`Salvando: ${nome} no valor de R$ ${valor}`);
    
    // Limpa os campos depois de "salvar"
    setNome('');
    setValor('');
  };

  return (
    <div className='flex items-center justify-center min-h-screen'>
      <div className='bg-dark-card p-10 rounded-3xl border border-neon-blue/20 shadow-3xl'>
        <h1 className='text-gray-400 text-sm uppercase tracking-widest'>Saldo Atual</h1>
        <p className='text-5xl font-bold text-neon-blue'>R$ {total}</p>

        {/* Campo de nome */}
  <input
  type='text'
  placeholder='Nome do item'
  value={nome}
  onChange={(e) => setNome(e.target.value)}
  className='bg-dark-bg p-4 rounded-xl border border-white/5 focus:border-neon-blue mt-4'
  />

  <hr className='border-white/5 my-2' />

  {/* Campo do valor */}
  <input 
  type='number' 
  placeholder='Valor (R$)' 
  value={valor} 
  onChange={(e) => setValor(e.target.value)} 
  className='bg-dark-bg p-4 rounded-xl border border-white/5 outline-none focus:border-neon-blue w-full appearance-none'/>

  <button onClick={salvarNoPython}className='bg-neon-blue text-dark-bg font-bold p-4 rounded-xl hover:opacity-90 active:scale-95 transition-all'> Salvar Transação</button>
  
    </div>
      
    </div>
  )
}

export default App
