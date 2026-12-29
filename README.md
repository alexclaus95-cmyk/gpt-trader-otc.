# GPT Trader OTC — starter MVP

Mobile-first iPhone web dashboard for EUR/USD OTC. Read-only: it does not place trades.

## Data source and important limitation
Pocket Option does not publish an official public developer API. This starter uses OTCFeed as an independent third-party source for Pocket Option OTC market data. Verify its terms, latency, accuracy and availability before relying on it. It is not affiliated with Pocket Option.

## Setup
1. Create your own OTCFeed account/API key at https://otcfeed.com/signup and confirm that the plan supports `/v1/stream`.
2. Deploy this project to a Node.js 20+ host (or run locally).
3. Set the environment variable `OTCFEED_API_KEY` on the server. Never put the key in `public/`, frontend JavaScript, or a URL.
4. Run `npm start`.
5. Open the deployed HTTPS URL in Safari on iPhone.

## What is implemented
- EUR/USD OTC symbol `po.EURUSD_otc`
- M1 and M5 candle history
- Server-side proxy for REST candles and SSE live stream
- RSI(9), MACD(12,26,9), Bollinger basis(20,2)
- Simple transparent BUY/SELL/NO TRADE rule display

## Not yet implemented
- Independent verification against the live Pocket Option screen
- Robust candle-close detection / alert notifications
- Historical backtesting, signal-quality statistics and latency monitoring
- AI explanation layer

The signal rule is a research prototype, not a validated profitable strategy. Do not use it as a basis for live-money trading. No broker login, SSID, cookies, or trade execution are used.
