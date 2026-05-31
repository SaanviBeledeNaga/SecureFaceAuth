import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';

export class SecureFaceAuthStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const attendanceTable = new dynamodb.Table(this, 'AttendanceTable', {
      partitionKey: { name: 'syncId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
    });

    const syncAttendanceLambda = new lambda.Function(this, 'SyncAttendanceHandler', {
      runtime: lambda.Runtime.NODEJS_18_X,
      code: lambda.Code.fromAsset('src/lambdas'),
      handler: 'syncAttendance.handler',
      environment: {
        ATTENDANCE_TABLE: attendanceTable.tableName
      }
    });

    attendanceTable.grantReadWriteData(syncAttendanceLambda);

    const api = new apigateway.RestApi(this, 'SecureFaceAuthApi', {
      restApiName: 'SecureFaceAuth Service'
    });

    const syncResource = api.root.addResource('sync');
    syncResource.addMethod('POST', new apigateway.LambdaIntegration(syncAttendanceLambda));
  }
}
