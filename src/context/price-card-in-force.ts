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
  const started = (prices.timeBased?.effectiveRates ?? []).filter((card) => card.effectiveFrom <= now);
  return started.reduce<DatedPriceCard | undefined>(newerOf, undefined) ?? prices;
}

function newerOf(newest: DatedPriceCard | undefined, card: DatedPriceCard): DatedPriceCard {
  return newest === undefined || card.effectiveFrom > newest.effectiveFrom ? card : newest;
}
