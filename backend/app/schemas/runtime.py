from typing import Optional
from pydantic import BaseModel, Field, ConfigDict

class RuntimeLogOut(BaseModel):
    id: str
    incident_id: str
    selected_model: str = Field(..., description="The AI Model chosen by cascadeflow router")
    routing_reason: str = Field(..., description="Decision summary explaining model selection")
    latency: str = Field(..., description="Inference delay timing (e.g. 820ms)")
    estimated_cost: str = Field(..., description="Inference cost calculated in USD")
    tokens: str = Field(..., description="Number of tokens processed")
    execution_time: str = Field(..., description="Total processing time in seconds")
    budget_status: Optional[str] = Field(None, description="Current budget utilization statement")

    model_config = ConfigDict(from_attributes=True)

class ModelUsageDataOut(BaseModel):
    modelName: str
    requests: int
    percentage: int
    cost: float

class RuntimeOverviewMetrics(BaseModel):
    averageLatency: float
    estimatedCost: float
    requestsProcessed: int
    modelUsage: list[ModelUsageDataOut]

class RuntimeMetricsOut(BaseModel):
    selectedModel: str
    routingReason: str
    latency: str
    estimatedCost: str
    tokensUsed: str
    executionTime: str
    budgetStatus: str

