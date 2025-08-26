import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { buildResponse } from './utils/responses';

export function handler(event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> {
    console.log("Received event:", JSON.stringify(event, null, 2));
    return Promise.resolve(buildResponse(200, { ok:true, message: "Default handler response" }));
}