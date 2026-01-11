# 1 Imports
import os
import pandas as pd

from flask import jsonify, request
from flask import Flask
from flask_cors import CORS

# 2 Configurações do Flask
app = Flask(__name__)
CORS(app)

#3 Dados de exemplo
dados = [
    {"categoria": "Alimentação", "valor": 15.00, "item": "Café"},
    {"categoria": "Moradia", "valor":500.00, "item": "Aluguel" },
    {"categoria": "Transporte", "valor": 7.50, "item": "Ônibus"},
    {"categoria": "Lazer", "valor": 20.00, "item": "Cinema"},
    {"categoria": "Alimentação", "valor": 45.00, "item": "Almoço"}
]

#4 Rota da API
@app.route('/api/dashboard')
def dashboard():
    #Transfoma em data Frame
    df = pd.DataFrame(dados)
    
    #Lógica do Pandas para gráfico
    total_geral = df['valor'].sum()
    resumo_df = df.groupby('categoria')['valor'].sum().reset_index()
    
    #Adiciona a porcentagem
    resumo_df['porcentagem'] = (resumo_df['valor']/total_geral) * 100
    
    #Prepara o dicionário para o JSON
    grafico_dados = resumo_df.to_dict(orient='records')
    
    return jsonify({
        'total': float(total_geral),
        'grafico': grafico_dados,
        'transacoes': dados
    })

#4.1 NOVA ROTA: Recebe dados do React
@app.route('/api/transacao', methods=['POST'])
def nova_transacao():
    #Pega o pacote enviado pelo React
    nova_despesa = request.get_json()
    
    # Isso vai te mostrar no terminal o caminho completo da pasta atual
    print(f"O Python está salvando nesta pasta: {os.getcwd()}")
    
    nome_arquivo = 'minhas_despesas.csv'
    
    # Adiciona a categoria padrão se não vier do React
    if 'categoria' not in nova_despesa:
        nova_despesa['categoria'] = 'Outros'
    
    #1. Salva na lista da memória (para atualizar o dashboard agora)
    dados.append(nova_despesa)
    
    # 2. Salva no arquivo CSV (para não perder quando desligar)
    df_novo = pd.DataFrame([nova_despesa])
    
    # Verifica se o arquivo já existe para não repetir o cabeçalho
    nome_arquivo = 'minhas_despesas.csv'
    existe = os.path.exists(nome_arquivo)
    
    # Salva (mode='a' adiciona ao final do arquivo)
    df_novo.to_csv(nome_arquivo, mode='a', index=False, header=not existe)
    
    print(f'✅ Salvo com sucesso no arquivo: {nova_despesa}')
    return jsonify({'status': 'sucesso', 'mensagem': 'Item adicionado!'}), 201


# 5 Iniciar o servidor
if __name__ == '__main__':
    app.run(debug=True)