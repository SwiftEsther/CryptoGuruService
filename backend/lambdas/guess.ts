import { APIGatewayProxyEvent } from "aws-lambda";
import { buildResponse } from "./utils/responses";
import { Guess, GUESSES_TABLE, PLAYERS_TABLE, SubmitGuessRequest, validGuesses } from "./utils/contants";
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export async function submitGuessHandler(event: APIGatewayProxyEvent): Promise<any> {
    const playerId = event.pathParameters?.playerId;
  
  console.log(`Submitting guess for player: ${playerId}`);
  
  if (!playerId) {
    return buildResponse(400, { error: 'Player ID is required' });
  }

  let body: SubmitGuessRequest;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (error) {
    return buildResponse(400, { error: 'Invalid JSON in request body' });
  }

  const {direction, currentPrice} = body;
  if (!direction || !currentPrice) { // WHtat if currentPrice is 0?
    return buildResponse(400, { error: 'Missing required fields' });
  }

  if (!validGuesses.includes(direction)) {
    return buildResponse(400, { error: 'Direction must be "UP" or "DOWN"' });
  }

  if (typeof currentPrice !== 'number' || currentPrice <= 0) { // Will BTC price alwayse be positive?
    return buildResponse(400, { error: 'Current price must be a positive number' });
  }

  try {
    // Check if player exists
    const playerResult = await docClient.send(new GetCommand({
      TableName: PLAYERS_TABLE!,
      Key: { playerId }
    }));

    if (!playerResult.Item) {
      return buildResponse(404, { error: 'Player not found' });
    }

    // Check for existing pending guess
    const existingGuessResult = await docClient.send(new QueryCommand({
      TableName: GUESSES_TABLE!,
      IndexName: 'player-index',
      KeyConditionExpression: 'playerId = :playerId AND #status = :status',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: {
        ':playerId': playerId,
        ':status': 'pending'
      },
      Limit: 1 // Ideally there should be at most one pending guess but this wont hurt
    }));

    if (existingGuessResult.Items && existingGuessResult.Items.length > 0) {
      const existingGuess = existingGuessResult.Items[0] as Guess;
      return buildResponse(409, {
        error: 'Player already has a pending guess',
        existingGuess
      });
    }

    // Create new guess
    const guessId = uuidv4();
    const now = new Date().toISOString();
    
    const guess: Guess = {
      guessId,
      playerId,
      direction,
      priceAtGuess: currentPrice,
      guessTimestamp: now,
      status: 'pending'
    };

    await docClient.send(new PutCommand({
      TableName: GUESSES_TABLE!,
      Item: guess
    }));

    console.log(`Guess created successfully: ${guessId} (${direction} from ${currentPrice})`);
    return buildResponse(201, {
      ...guess,
      message: 'Guess submitted! It will be automatically resolved after 60 seconds.'
    });

  } catch (error) {
    console.error('Error submitting guess:', error);
    return buildResponse(500, { error });
  }
}
