from typing import Dict
from app.utils.fno_stocks import get_lot_size

# SPAN margin percentages by sector
FUTURES_MARGIN_PCT = {
    "Banking": 0.15,
    "IT": 0.17,
    "Pharma": 0.20,
    "Auto": 0.18,
    "Metals": 0.22,
    "Energy": 0.16,
    "Power": 0.20,
    "NBFC": 0.18,
    "Telecom": 0.16,
    "Infrastructure": 0.18,
    "Conglomerate": 0.20,
    "default": 0.20,
}

EXPOSURE_MARGIN_PCT = 0.035


class MarginCalculator:
    """Calculate SPAN + exposure margin for F&O trades."""

    async def calculate_futures(
        self, symbol: str, ltp: float, action: str, sector: str = "default"
    ) -> Dict:
        lot = get_lot_size(symbol)
        contract = ltp * lot
        span_pct = FUTURES_MARGIN_PCT.get(sector, FUTURES_MARGIN_PCT["default"])
        span = contract * span_pct
        exposure = contract * EXPOSURE_MARGIN_PCT
        total = span + exposure
        return {
            "symbol": symbol,
            "action": action,
            "lot_size": lot,
            "ltp": ltp,
            "contract_value": round(contract, 2),
            "span_margin": round(span, 2),
            "exposure_margin": round(exposure, 2),
            "total_margin": round(total, 2),
        }

    async def calculate_options(
        self,
        symbol: str,
        ltp: float,
        strike: float,
        option_type: str,
        action: str,
        premium: float,
        sector: str = "default",
    ) -> Dict:
        lot = get_lot_size(symbol)
        prem_value = premium * lot

        if action == "BUY":
            return {
                "symbol": symbol,
                "action": "BUY",
                "option_type": option_type,
                "strike": strike,
                "lot_size": lot,
                "premium": premium,
                "total_margin": round(prem_value, 2),
                "max_loss": round(prem_value, 2),
                "breakeven": round(
                    strike + premium if option_type == "CE" else strike - premium, 2
                ),
            }
        else:
            contract = ltp * lot
            span_pct = FUTURES_MARGIN_PCT.get(sector, FUTURES_MARGIN_PCT["default"])
            span = contract * span_pct
            exposure = contract * EXPOSURE_MARGIN_PCT
            total = span + exposure - prem_value
            return {
                "symbol": symbol,
                "action": "SELL",
                "option_type": option_type,
                "strike": strike,
                "lot_size": lot,
                "premium": premium,
                "premium_received": round(prem_value, 2),
                "span_margin": round(span, 2),
                "exposure_margin": round(exposure, 2),
                "total_margin": round(max(total, 0), 2),
                "max_profit": round(prem_value, 2),
                "breakeven": round(
                    strike + premium if option_type == "CE" else strike - premium, 2
                ),
            }
