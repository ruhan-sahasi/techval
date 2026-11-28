"""techval: a valuation engine for US-listed technology companies, built on SEC XBRL.

It parses the 10-K and 10-Q XBRL that EDGAR publishes into normalized trailing
financial statements, and those statements feed four models: a discounted cash
flow, trading comparables, a sum of the parts on reported segments, and a merger
model. Beside them sits a two-tower neural network, written from scratch in
numpy, that learns which companies a filer names as its peers in its own proxy
statements.

Built on filings and market data that cost nothing: SEC EDGAR for fundamentals,
Nasdaq's public quote API for prices, and the US Treasury daily curve for the
risk-free rate. Every figure the engine reports carries provenance back to a
filing, a quote, or a stated assumption. Nothing is interpolated to fill a gap.
"""

from .errors import (
    ConfigError,
    DataSourceError,
    MissingDataError,
    NotMeaningfulError,
    StaleDataError,
    TechvalError,
)

__version__ = "0.1.0"

__all__ = [
    "ConfigError",
    "DataSourceError",
    "MissingDataError",
    "NotMeaningfulError",
    "StaleDataError",
    "TechvalError",
    "__version__",
]
