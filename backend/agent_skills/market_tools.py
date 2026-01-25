import yfinance as yf
from pydantic import BaseModel, Field
from typing import Optional

# 1. Define input data format (Schema)
class StockQuerySchema(BaseModel):
    ticker: str = Field(..., description="US stock ticker, e.g., GOOGL or GLD")
    avg_cost: Optional[float] = Field(None, description="User's average holding cost")

# 2. Implement core functionality
def get_stock_performance(ticker: str, avg_cost: float = None):
    """
    Get current price of specified stock; calculate profit/loss if cost is provided.
    """
    try:
        # Use yfinance to fetch real-time data
        stock = yf.Ticker(ticker)
        # Get latest closing price (fetch 1 day of history for quick response)
        history = stock.history(period="1d")
        
        if history.empty:
            return {"error": f"Data not found for ticker {ticker}"}
            
        current_price = float(history['Close'].iloc[-1])
        currency = stock.info.get('currency', 'USD')
        
        result = {
            "ticker": ticker,
            "current_price": round(current_price, 2),
            "currency": currency
        }

        # If cost is provided, calculate profit/loss logic
        if avg_cost:
            profit_loss = float(current_price - avg_cost)
            roi = (profit_loss / avg_cost) * 100
            result.update({
                "cost_basis": avg_cost,
                "profit_loss": round(profit_loss, 2),
                "roi_percent": round(roi, 2),
                "status": "Profit" if profit_loss > 0 else "Loss"
            })
            
        return result

    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    print(get_stock_performance("GLD", avg_cost=364.88))
    print(get_stock_performance("GOOGL", avg_cost=301.42))