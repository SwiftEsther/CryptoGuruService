import { APIGatewayProxyEvent, APIGatewayProxyResult, EventBridgeEvent } from "aws-lambda";
import { getBTCPrice } from "./utils/cryptoPriceOperations";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { resolveEligiblePendingGuesses } from "./utils/guessOperations";
import { buildResponse } from "./utils/responses";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export async function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
  console.log('Received event:', event);
  try {
    const currentPrice = await getBTCPrice(docClient);
    return buildResponse(200, currentPrice);
  } catch (error) {
    return buildResponse(500, { error });
  }
}

export async function fetchLatestBtcAndResolve(event: EventBridgeEvent<string, any>) {
  console.log('Starting scheduled price fetch and guess resolution...', event);
  
  try {
    const currentPrice = await getBTCPrice(docClient);
    console.log(`Current BTC price: $${currentPrice.price}`);
    
    await resolveEligiblePendingGuesses(currentPrice, docClient);

    console.log('Scheduled task completed successfully');
    
  } catch (error) {
    console.error('Error in scheduled task:', error);
  }
};
