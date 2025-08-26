import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

const config = {
    region: process.env.REGION || 'us-west-2',
};

const dynamoDbClient = new DynamoDBClient(config);

export default dynamoDbClient;