import axios, { AxiosInstance } from 'axios';
import { CoinGeckoBaseUrl } from '../utils/contants';

class CoinGeckoClient {
    public static readonly NON_RETRYABLE_STATUS_CODES = new Set([400, 403]);
    readonly timeout: number = 5000;
    readonly retries: number = 3;

    readonly _client: AxiosInstance;

    constructor() {
        this._client = axios.create({
            baseURL: CoinGeckoBaseUrl,
            timeout: this.timeout,
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'CryptoGuruApp/1.0'
            }
        });
    }

    async getBTCPrice(): Promise<{ price: number; timestamp: number }> {
        // simple/price?ids=bitcoin&vs_currencies=usd
        return this._client.get('/simple/price', {
                params: {
                    ids: 'bitcoin',
                    vs_currencies: 'usd'
                }
            }
        ).then(response => {
            if (response.status === 200 && response.data && response.data.bitcoin && response.data.bitcoin.usd) {
                const price = response.data.bitcoin.usd;
                console.log(`Fetched BTC price: $${price}`, {type: typeof price, raw: response.data});
                if (typeof price === 'number' && price > 0) {
                    return { price, timestamp: Date.now() };
                } else {
                    throw new Error('Invalid price data from CoinGecko');
                }
            }
            throw new Error(`Failed to fetch BTC price, status code: ${response.status}`);
        }).catch(error => {
            console.error('Error fetching BTC price from CoinGecko:', error);
            throw error;
        });
    }
}

export const coinGeckoClient = new CoinGeckoClient();