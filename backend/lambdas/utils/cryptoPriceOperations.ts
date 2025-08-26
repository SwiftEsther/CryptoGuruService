import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { BTCPrice, BTC_PRICE_TABLE } from "./contants";
import { buildResponse } from "./responses";
import { v4 as uuid4 } from 'uuid';
import { coinGeckoClient } from "../clients/CoinGeckoClient";

async function storePrice(priceRecord: BTCPrice, docClient: DynamoDBDocumentClient): Promise<void> {
  const ttl = Math.floor(Date.now() / 1000) + (1 * 24 * 60 * 60); 
  
  await docClient.send(new PutCommand({
    TableName: BTC_PRICE_TABLE!,
    Item: {
      ...priceRecord,
      ttl
    }
  }));
  
  console.log(`Price stored: $${priceRecord.price} at ${priceRecord.timestamp}`);
}

export async function getBTCPrice(docClient: DynamoDBDocumentClient): Promise<BTCPrice|any> {
    try {
        const { price, timestamp } = await coinGeckoClient.getBTCPrice();
        const priceRecord: BTCPrice = {
            id: uuid4(),
            timestamp: new Date(timestamp).toISOString(),
            price: price,
        };
        await storePrice(priceRecord, docClient);
        return priceRecord;
    } catch (error) {
        console.error("Error in cryptoPrice handler:", error);
        return buildResponse(500, { error });
    }
}