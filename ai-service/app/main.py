from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import os
import numpy as np

app = FastAPI(
    title="BarberFlow AI - Serviço de IA",
    description="Microsserviço de inteligência artificial para previsão de demanda e análise de churn.",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000", "http://localhost:5050", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Caminho dos modelos
MODELS_DIR = os.path.join(os.path.dirname(__file__), 'models')
CANCELLATION_MODEL_PATH = os.path.join(MODELS_DIR, 'cancellation_model.pkl')
DEMAND_MODEL_PATH = os.path.join(MODELS_DIR, 'demand_model.pkl')

# Variáveis globais para os modelos
cancellation_model = None
demand_model = None

@app.on_event("startup")
def load_models():
    global cancellation_model, demand_model
    try:
        if os.path.exists(CANCELLATION_MODEL_PATH):
            cancellation_model = joblib.load(CANCELLATION_MODEL_PATH)
            print(f"Modelo de cancelamento carregado com sucesso de {CANCELLATION_MODEL_PATH}")
        else:
            print("AVISO: Modelo de cancelamento não encontrado. Rode train_models.py primeiro.")
            
        if os.path.exists(DEMAND_MODEL_PATH):
            demand_model = joblib.load(DEMAND_MODEL_PATH)
            print(f"Modelo de demanda carregado com sucesso de {DEMAND_MODEL_PATH}")
        else:
            print("AVISO: Modelo de demanda não encontrado. Rode train_models.py primeiro.")
    except Exception as e:
        print(f"Erro ao carregar os modelos: {str(e)}")


class AgendamentoRequest(BaseModel):
    profissional_id: int
    servico_id: int
    dia_semana: int # 0=Seg, 6=Dom
    hora_dia: int # 0-23
    agendamentos_passados: int


class DemandaRequest(BaseModel):
    dia_semana: int # 0=Seg, 6=Dom
    is_weekend: int # 1 se fim de semana, 0 caso contrario


@app.get("/saude")
async def verificar_saude():
    return {
        "status": "saudavel", 
        "servico": "barberflow-ia",
        "modelos_carregados": {
            "cancellation": cancellation_model is not None,
            "demand": demand_model is not None
        }
    }


@app.post("/api/ia/previsao-demanda")
async def previsao_demanda(req: DemandaRequest):
    """Prevê a quantidade de agendamentos para um determinado dia da semana."""
    if demand_model is None:
        raise HTTPException(status_code=503, detail="Modelo de previsão de demanda não está carregado.")
    
    try:
        # Features: ['dia_semana', 'is_weekend']
        features = np.array([[req.dia_semana, req.is_weekend]])
        previsao = demand_model.predict(features)[0]
        
        return {
            "dia_semana": req.dia_semana,
            "is_weekend": bool(req.is_weekend),
            "previsao_agendamentos": round(float(previsao)),
            "modelo": "RandomForestRegressor"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/ia/risco-cancelamento")
async def risco_cancelamento(req: AgendamentoRequest):
    """Calcula a probabilidade (0-1) de um cliente faltar/cancelar um agendamento."""
    if cancellation_model is None:
        raise HTTPException(status_code=503, detail="Modelo de cancelamento não está carregado.")
        
    try:
        # Features: ['profissional_id', 'servico_id', 'dia_semana', 'hora_dia', 'agendamentos_passados']
        features = np.array([[
            req.profissional_id, 
            req.servico_id, 
            req.dia_semana, 
            req.hora_dia, 
            req.agendamentos_passados
        ]])
        
        # predict_proba retorna [prob_0, prob_1] -> Pegamos prob_1 (probabilidade de no-show)
        prob_no_show = cancellation_model.predict_proba(features)[0][1]
        
        # Classificação baseada no limiar de 50%
        risco_classificacao = "Baixo"
        if prob_no_show > 0.4:
            risco_classificacao = "Médio"
        if prob_no_show > 0.7:
            risco_classificacao = "Alto"
            
        return {
            "risco_cancelamento_percentual": round(float(prob_no_show) * 100, 2),
            "risco_probabilidade": float(prob_no_show),
            "classificacao": risco_classificacao,
            "modelo": "RandomForestClassifier"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
