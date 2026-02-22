import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import joblib
import os
from datetime import datetime, timedelta

# Garantir que a pasta models exista
MODELS_DIR = os.path.join(os.path.dirname(__file__), 'models')
os.makedirs(MODELS_DIR, exist_ok=True)


def generate_synthetic_data(num_records=5000):
    """Gera um dataset sintético de agendamentos de barbearia."""
    np.random.seed(42)
    
    # Gerar datas nos últimos 6 meses
    hoje = datetime.now()
    datas = [hoje - timedelta(days=np.random.randint(0, 180)) for _ in range(num_records)]
    
    # Criar DataFrame base
    df = pd.DataFrame({
        'data_hora': datas,
        'cliente_id': np.random.randint(1, 200, num_records), # 200 clientes recorrentes
        'profissional_id': np.random.choice([1, 2, 3, 4], num_records), # 4 barbeiros
        'servico_id': np.random.choice([1, 2, 3, 4, 5], num_records, p=[0.4, 0.3, 0.15, 0.1, 0.05]), # 1 = Corte, 2 = Barba, etc.
        'dia_semana': [d.weekday() for d in datas], # 0 = Seg, 6 = Dom
        'hora_dia': [np.random.randint(9, 20) for _ in range(num_records)], # 9h as 19h
    })
    
    # Engenharia de features: calcular histórico do cliente (num agendamentos anteriores reais num sistema real seria assim)
    df['agendamentos_passados'] = np.random.randint(0, 15, num_records)
    
    # Lógica sintética para No-Show (Cancelamento/Falta)
    # Regras simuladas:
    # - Terça e Quarta têm mais faltas. Sábado tem menos.
    # - Clientes novos (agendamentos_passados < 2) faltam mais.
    # - Faltas concentradas de manhã cedo ou fim do dia.
    
    prob_no_show = np.ones(num_records) * 0.15 # Base 15%
    
    # Aumentar prob para clientes novos
    prob_no_show[df['agendamentos_passados'] < 2] += 0.20
    
    # Diminuir prob para clientes muito fieis
    prob_no_show[df['agendamentos_passados'] > 10] -= 0.10
    
    # Aumentar prob no fim do dia
    prob_no_show[df['hora_dia'] >= 18] += 0.10
    
    # Fim de semana as pessoas faltam menos
    prob_no_show[(df['dia_semana'] == 5) | (df['dia_semana'] == 6)] -= 0.05
    
    # Normalizar entre 0.05 e 0.95
    prob_no_show = np.clip(prob_no_show, 0.05, 0.95)
    
    # Gerar o target (1 = Cancelou/Faltou, 0 = Compareceu)
    df['no_show'] = np.random.binomial(1, prob_no_show)
    
    return df


def train_cancellation_model(df):
    """Treina o modelo de classificação para risco de cancelamento."""
    print("Treinando modelo de Risco de Cancelamento...")
    
    # Features selecionadas
    features = ['profissional_id', 'servico_id', 'dia_semana', 'hora_dia', 'agendamentos_passados']
    X = df[features]
    y = df['no_show']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # RandomForest simples para classificação
    clf = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    clf.fit(X_train, y_train)
    
    score = clf.score(X_test, y_test)
    print(f"Modelo de Cancelamento treinado. Acurácia: {score:.2f}")
    
    # Salvar modelo
    joblib.dump(clf, os.path.join(MODELS_DIR, 'cancellation_model.pkl'))
    print("Modelo 'cancellation_model.pkl' salvo.")


def train_demand_model(df):
    """Treina o modelo de regressão para previsão de demanda (qtd de agendamentos/dia)."""
    print("Treinando modelo de Previsão de Demanda...")
    
    # Preparar dados diários
    # Vamos contar o número de agendamentos (que NÃO foram no_show) por dia
    df_compareceram = df[df['no_show'] == 0].copy()
    df_compareceram['data'] = df_compareceram['data_hora'].dt.date
    
    demanda_diaria = df_compareceram.groupby(['data', 'dia_semana']).size().reset_index(name='qtd_agendamentos')
    
    # Adicionar variável "é fim de semana"
    demanda_diaria['is_weekend'] = demanda_diaria['dia_semana'].apply(lambda x: 1 if x >= 5 else 0)
    
    # Features e Target
    features = ['dia_semana', 'is_weekend']
    X = demanda_diaria[features]
    y = demanda_diaria['qtd_agendamentos']
    
    # RandomForest simples para regressão (prever quantidade)
    reg = RandomForestRegressor(n_estimators=100, max_depth=5, random_state=42)
    reg.fit(X, y)
    
    score = reg.score(X, y)
    print(f"Modelo de Demanda treinado. R²: {score:.2f}")
    
    # Salvar modelo
    joblib.dump(reg, os.path.join(MODELS_DIR, 'demand_model.pkl'))
    print("Modelo 'demand_model.pkl' salvo.")


if __name__ == "__main__":
    print("--- BarberFlow AI: Gerador de Modelos ---")
    df_sintetico = generate_synthetic_data(10000)
    print(f"Gerados {len(df_sintetico)} registros sintéticos.")
    
    train_cancellation_model(df_sintetico)
    train_demand_model(df_sintetico)
    print("--- Treinamento Concluído ---")
