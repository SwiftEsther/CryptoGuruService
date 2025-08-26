import { APIGatewayProxyEvent } from "aws-lambda";
import { buildResponse } from "./utils/responses";
import { v4 as uuidv4 } from 'uuid';
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { GUESSES_TABLE, PLAYERS_TABLE } from "./utils/contants";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export async function createPlayerHandler(event: APIGatewayProxyEvent) {
  try {
    const playerId = uuidv4();
    const now = new Date().toISOString();

    const player = {
      playerId,
      score: 0,
      createdAt: now,
      lastActive: now
    };

    await docClient.send(new PutCommand({
      TableName: PLAYERS_TABLE,
      Item: player,
      ConditionExpression: 'attribute_not_exists(playerId)'
    }));

    return buildResponse(201, { player, message: 'Player created successfully' });
  } catch (error: any) {
    if (error.name === 'ConditionalCheckFailedException') {
      return buildResponse(409, { message: 'Player exists' });
    }
    console.error('Error creating player:', error);
    return buildResponse(500, { error: 'Failed to create player', message: error.message });
  }
}

export async function getPlayerHandler(event: APIGatewayProxyEvent): Promise<any> {
  const playerId = event.pathParameters?.playerId;
  console.log(`Getting player ${playerId}`);

  if (!playerId) {
    return buildResponse(400, { error: 'Player ID is required' });
  }

  try {
    const playerData = await docClient.send(new GetCommand({
      TableName: PLAYERS_TABLE,
      Key: { playerId }
    }));

    if (!playerData.Item) {
      return buildResponse(404, { message: 'Player not found' });
    }

    const player = playerData.Item;

    // Update last active timestamp
    const now = new Date().toISOString();
    await docClient.send(new UpdateCommand({
      TableName: PLAYERS_TABLE,
      Key: { playerId },
      UpdateExpression: 'SET lastActive = :now',
      ExpressionAttributeValues: { ':now': now }
    }));

    // Check for existing pending guess
    const pendingGuessResult = await docClient.send(new QueryCommand({
      TableName: GUESSES_TABLE,
      IndexName: 'player-index',
      KeyConditionExpression: 'playerId = :playerId AND #status = :status',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: {
        ':playerId': playerId,
        ':status': 'pending'
      },
      Limit: 1,
      ScanIndexForward: false
    }));

    const pendingGuess = pendingGuessResult.Items?.[0];

    // Calculate time remaining if there's a pending guess
    let timeRemainingSeconds: number | undefined;
    if (pendingGuess) {
      const guessTime = new Date(pendingGuess.guessTimestamp);
      const nowDate = new Date();
      const elapsed = nowDate.getTime() - guessTime.getTime();
      const remaining = Math.max(0, 60000 - elapsed);
      timeRemainingSeconds = Math.ceil(remaining / 1000);
    }

    const response = {
      player: {
        ...player,
        lastActive: now
      },
      pendingGuess,
      timeRemainingSeconds,
      canResolve: pendingGuess && (timeRemainingSeconds === 0),
    };

    console.log(`Player status retrieved for ${playerId}: score=${player.score}, pendingGuess=${!!pendingGuess}`);
    return buildResponse(200, response);

  } catch (error: any) {
    console.error('Error getting player status:', error);
    return buildResponse(500, { error });
  }
}