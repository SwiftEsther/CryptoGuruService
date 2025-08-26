export const CoinGeckoBaseUrl = 'https://api.coingecko.com/api/v3';

export const PLAYERS_TABLE = 'players';
export const GUESSES_TABLE = 'guesses';
export const BTC_PRICE_TABLE = 'prices';

export type GuessType = 'UP' | 'DOWN';
export const validGuesses: GuessType[] = ['UP', 'DOWN'];

export interface Player {
  playerId: string;
  score: number;
  createdAt: string;
  lastActive: string;
}

export interface Guess {
  guessId: string;
  playerId: string;
  direction: GuessType;
  priceAtGuess: number;
  guessTimestamp: string;
  status: 'pending' | 'resolved';
  resolvedAt?: string;
  resolvedPrice?: number;
  correct?: boolean;
  pointsAwarded?: number;
}

export interface BTCPrice {
  id: string;
  timestamp: string;
  price: number;
}

export interface APIResponse<T = any> {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export interface SubmitGuessRequest {
  direction: GuessType;
  currentPrice: number;
}