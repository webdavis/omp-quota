export interface LongContextPrice {
  inputThreshold?: number;
  inputThresholdInclusive?: boolean;
}

export interface PriceCard {
  longContext?: LongContextPrice;
}

export interface DatedPriceCard extends PriceCard {
  effectiveFrom: number;
}

export interface ModelPrices extends PriceCard {
  timeBased?: { effectiveRates?: readonly DatedPriceCard[] };
}

export function priceCardInForce(prices: ModelPrices, now: number): PriceCard {
  return prices.timeBased?.effectiveRates?.find((card) => card.effectiveFrom <= now) ?? prices;
}
