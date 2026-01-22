# Market Analysis Skill

## Description

Use this skill when the user asks about real-time stock prices of US stocks or ETFs, or wants to understand the specific profit and loss performance of their investment portfolio.

## Tools

### `get_stock_performance`

- **Purpose**: Query current stock prices and optionally calculate Return on Investment (ROI).
- **Parameters**:
    - `ticker` (str): Stock symbol (e.g., "AAPL", "NVDA", "0050.TW").
    - `avg_cost` (float, optional): The user's average cost price. If the user mentions their purchase price in the conversation, be sure to pass this parameter to provide a deeper analysis.

## Usage Guidelines

1. If the user only asks "How much is Google right now?", only the `ticker` is needed.
2. If the user asks "I bought Google at 140, how much have I made?", be sure to extract `140` as `avg_cost` and pass it in.
3. After returning the results, interpret the data using the tone of a professional investment advisor (e.g., emphasizing the ROI percentage).
