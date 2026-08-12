# Factor Portfolio Optimization & Systematic Risk Decomposition

Mean-variance and risk-parity portfolio construction across the Fama-French five-factor set, with CAPM decomposition of factor returns into systematic and idiosyncratic components.

## Data

Ken French's monthly five-factor research data (`F-F_Research_Data_5_Factors_2x3`), pulled via `pandas-datareader`: **735 monthly observations, July 1963 through September 2024**. Factors are `Mkt-RF`, `SMB`, `HML`, `RMW`, `CMA`, plus the risk-free rate `RF`.

## What it does

**Portfolio construction.** Solves for mean-variance efficient weights over the five factors, applying Tikhonov (ridge) regularization to the covariance matrix before inversion, then leverage-scaling the result to match the market's realized 15% volatility so the comparison against the benchmark is like-for-like.

**Benchmarking.** Compares MVE against four alternatives on annualized Sharpe ratio: the market portfolio, equal weight (1/N), risk parity using the full covariance matrix, and risk parity using only the diagonal.

**Walk-forward validation.** The full-sample optimizer is subject to look-ahead bias — a trader in 2010 cannot know 2024's means and covariances. The notebook rebuilds the optimizer as an expanding window, re-estimating expected returns and covariance each month from data strictly prior to the trade date, targeting 12% annualized volatility.

**Risk decomposition.** Estimates CAPM betas for each factor by OLS against the market excess return, constructs market-neutral series as `R_factor − β × R_mkt`, and compares the correlation matrix of the hedged residuals against the raw factors.

## Results

Annualized Sharpe ratios, full sample:

| Strategy | Sharpe |
|---|---|
| Market portfolio | 0.455 |
| Equal weight (1/N) | 0.838 |
| Risk parity (full covariance) | 0.977 |
| Risk parity (diagonal) | 0.846 |
| **Mean-variance efficient** | **1.029** |

Leverage-adjusted MVE weights: `Mkt-RF` +0.717, `SMB` +0.463, `HML` −0.183, `RMW` +1.357, `CMA` +1.669.

**Walk-forward MVE** (expanding window, no look-ahead): 10.9% annualized return, 15.0% realized volatility, **Sharpe 0.724**.

The gap between the full-sample MVE Sharpe of 1.029 and the walk-forward 0.724 is the cost of the look-ahead bias — roughly 30% of the apparent risk-adjusted performance does not survive being restricted to information available at trade time. Realized volatility also overshoots the 12% target, since weights set on trailing estimates drift as the covariance structure moves.

For reference, $100 invested in the market portfolio in July 1963 compounds to **$41,330** by the end of 2023.

## Notes on conventions

- Ken French reports returns in **percent**. All return columns are converted to decimal before any covariance or optimization step; scaling only some of them silently corrupts the covariance matrix.
- Means and covariances inside the walk-forward loop are **monthly**. The annualized volatility target is converted to monthly before scaling weights.
- The optimizer runs over the five factors only. Including `RF` (near-zero variance) or `Mkt` (identically `Mkt-RF + RF`) makes the covariance matrix numerically singular — condition number ~2e16 versus ~15 for the factor-only set.

## Limitations

- Results are gross of transaction costs, rebalancing, and market impact. The MVE and risk-parity weights imply meaningful leverage and turnover that would erode realized returns.
- Sharpe ratios are backward-looking and say nothing about regime shifts or future volatility.
- Factor premia are estimated over a 60-year sample; several of these factors have well-documented post-publication decay not modeled here.

## Setup

```bash
pip install pandas pandas-datareader numpy statsmodels jupyter
jupyter notebook "Factor-Based Portfolio Optimization Project.ipynb"
```

The notebook downloads its data at runtime from the Ken French Data Library — no API key required, but it needs network access.
