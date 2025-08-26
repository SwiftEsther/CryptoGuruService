import { DynamoDBDocumentClient, ScanCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { BTCPrice, Guess, GUESSES_TABLE, PLAYERS_TABLE } from "./contants";

export async function resolveGuess(guess: Guess, currentPrice: BTCPrice, docClient: DynamoDBDocumentClient): Promise<void> {
  try {
    const { guessId, playerId, direction, priceAtGuess, guessTimestamp } = guess;
    
    // Determine correctness of the guess
    let isCorrect: boolean;
    if (direction === 'UP') {
      isCorrect = currentPrice.price > priceAtGuess;
    } else {
      isCorrect = currentPrice.price < priceAtGuess;
    }
    
    const pointsAwarded = isCorrect ? 1 : -1;
    const resolvedAt = new Date().toISOString();
    
    console.log(`Resolving guess ${guessId}: ${direction} from $${priceAtGuess} to $${currentPrice.price}`);
    
    const updateParams = {
      TableName: GUESSES_TABLE!,
      Key: { guessId },
      UpdateExpression: 'SET #status = :status, resolvedAt = :resolvedAt, resolvedPrice = :resolvedPrice, isCorrect = :isCorrect, pointsAwarded = :points',
      ConditionExpression: '#status = :pendingStatus',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: {
        ':status': 'resolved',
        ':resolvedAt': resolvedAt,
        ':resolvedPrice': currentPrice.price,
        ':isCorrect': isCorrect,
        ':points': pointsAwarded,
        ':pendingStatus': 'pending'
      }
    };

    await docClient.send(new UpdateCommand(updateParams));

    const playerUpdateParams: any = {
      TableName: PLAYERS_TABLE!,
      Key: { playerId },
      UpdateExpression: 'SET lastActive = :now',
      ExpressionAttributeValues: {
        ':now': resolvedAt
      }
    };

    // Only increment score if correct
    if (pointsAwarded > 0) {
      playerUpdateParams.UpdateExpression += ', score = score + :points';
      playerUpdateParams.ExpressionAttributeValues[':points'] = pointsAwarded;
    }
    // Only decrement if current score is > 0
    else if (pointsAwarded < 0) {
      playerUpdateParams.UpdateExpression += ', score = score + :points';
      playerUpdateParams.ExpressionAttributeValues[':points'] = pointsAwarded;
      playerUpdateParams.ConditionExpression = 'score > :zero';
      playerUpdateParams.ExpressionAttributeValues[':zero'] = 0;
    }

    await docClient.send(new UpdateCommand(playerUpdateParams));
    
    console.log(`Updated player ${playerId} score by ${pointsAwarded} points`);
    
  } catch (error: any) {
    if (error.name === 'ConditionalCheckFailedException') {
      console.log(`Guess ${guess.guessId} is resolved.`);
    } else {
      console.error(`Failed to resolve guess ${guess.guessId}:`, error);
      throw error;
    }
  }
}

export async function resolveEligiblePendingGuesses(currentPrice: BTCPrice, docClient: DynamoDBDocumentClient): Promise<void> {
  try {
    console.log('Finding pending guesses');
    
    // Find all pending guesses older than 60 seconds
    const now = new Date();
    const cutoffTime = new Date(now.getTime() - 60000).toISOString();
    
    const pendingGuesses = await docClient.send(new ScanCommand({
      TableName: GUESSES_TABLE!,
      FilterExpression: '#status = :status AND guessTimestamp <= :cutoff',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: {
        ':status': 'pending',
        ':cutoff': cutoffTime
      }
    }));

    if (!pendingGuesses.Items || pendingGuesses.Items.length === 0) {
      console.log('No pending guesses to resolve');
      return;
    }

    console.log(`Found ${pendingGuesses.Items.length} guesses to resolve`);

    const resolvePromises = pendingGuesses.Items.map(guess => 
      resolveGuess(guess as Guess, currentPrice, docClient)
    );
    
    const results = await Promise.allSettled(resolvePromises);

    const successfullResolutions = results.filter(r => r.status === 'fulfilled').length;
    const failedResolutions = results.filter(r => r.status === 'rejected').length;
    
    console.log(`Resolved ${successfullResolutions} guesses successfully, ${failedResolutions} failed`);
    
    if (failedResolutions > 0) {
      console.error('Failed guess resolutions:', 
        results
          .filter(r => r.status === 'rejected')
          .map(r => (r as PromiseRejectedResult).reason)
      );
    }
    
  } catch (error) {
    console.error('Error resolving guesses:', error);
    throw error;
  }
}