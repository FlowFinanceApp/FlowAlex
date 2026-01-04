# 1 Imports
import pandas as pd
from flask import jsonify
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
        'gráfico': grafico_dados,
        'transação': dados
    })

# 5 Iniciar o servidor
if __name__ == '__main__':
    app.run(debug=True)