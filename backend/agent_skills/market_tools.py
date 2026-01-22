import yfinance as yf
from pydantic import BaseModel, Field
from typing import Optional

# 1. 定義輸入資料的格式 (Schema)
class StockQuerySchema(BaseModel):
    ticker: str = Field(..., description="美股代號，例如 GOOGL 或 GLD")
    avg_cost: Optional[float] = Field(None, description="使用者的平均持有成本")

# 2. 實作核心功能
def get_stock_performance(ticker: str, avg_cost: float = None):
    """
    獲取指定股票的當前價格，如果有提供成本，則計算損益。
    """
    try:
        # 使用 yfinance 抓取即時資料
        stock = yf.Ticker(ticker)
        # 取得最新收盤價 (為了快速回應，我們抓最近一天的歷史資料)
        history = stock.history(period="1d")
        
        if history.empty:
            return {"error": f"找不到代號 {ticker} 的資料"}
            
        current_price = float(history['Close'].iloc[-1])
        currency = stock.info.get('currency', 'USD')
        
        result = {
            "ticker": ticker,
            "current_price": round(current_price, 2),
            "currency": currency
        }

        # 如果有提供成本，計算損益邏輯
        if avg_cost:
            profit_loss = float(current_price - avg_cost)
            roi = (profit_loss / avg_cost) * 100
            result.update({
                "cost_basis": avg_cost,
                "profit_loss": round(profit_loss, 2),
                "roi_percent": round(roi, 2),
                "status": "獲利" if profit_loss > 0 else "虧損"
            })
            
        return result

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    print(get_stock_performance("GLD", avg_cost=364.88))
    print(get_stock_performance("GOOGL", avg_cost=301.42))