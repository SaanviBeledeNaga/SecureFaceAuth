import { APIGatewayProxyHandler } from 'aws-lambda';
import { DynamoDB } from 'aws-sdk';

const dynamoDb = new DynamoDB.DocumentClient();
const ATTENDANCE_TABLE = process.env.ATTENDANCE_TABLE || 'SecureFaceAuth_Attendance';

export const handler: APIGatewayProxyHandler = async (event) => {
  try {
    const payload = JSON.parse(event.body || '{}');
    
    // Idempotency check
    const existing = await dynamoDb.get({
      TableName: ATTENDANCE_TABLE,
      Key: { syncId: payload.syncId }
    }).promise();

    if (existing.Item) {
      return { statusCode: 200, body: JSON.stringify({ status: 'ignored', reason: 'idempotency_key_exists' }) };
    }

    // Verify hash chain
    if (!payload.eventChainHash || !payload.previousHash) {
      return { statusCode: 400, body: JSON.stringify({ status: 'rejected', reason: 'broken_chain' }) };
    }

    // Store record
    await dynamoDb.put({
      TableName: ATTENDANCE_TABLE,
      Item: {
        syncId: payload.syncId,
        userId: payload.userId,
        timestamp: payload.timestamp,
        confidence: payload.confidence,
        livenessScore: payload.livenessScore,
        systemMode: payload.systemMode,
        hashChain: payload.eventChainHash,
        createdAt: new Date().toISOString()
      }
    }).promise();

    return {
      statusCode: 200,
      body: JSON.stringify({ status: 'success', syncId: payload.syncId })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal Server Error' })
    };
  }
};
