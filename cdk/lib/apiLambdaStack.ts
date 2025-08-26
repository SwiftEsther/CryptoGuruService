import { Stack, StackProps, CfnOutput } from 'aws-cdk-lib';
import { Runtime, Function, Code } from 'aws-cdk-lib/aws-lambda';
import { RestApi, Cors, LambdaIntegration } from 'aws-cdk-lib/aws-apigateway';
import { Construct } from 'constructs';
import { join } from 'path';
import { PersistenceStack } from './persistenceStack';
import { createScheduledRule } from './utils/events';

export interface ApiLambdaStackProps extends StackProps {
    persistenceStack: PersistenceStack;
}

export class ApiLambdaStack extends Stack {
    private readonly props: ApiLambdaStackProps;
    constructor(scope: Construct, props: ApiLambdaStackProps) {
        super(scope, `CryptoGuruApi`, {
            env: props.env,
        });

        this.props = props;

        // Lambda Functions
        const createPlayerFunction = this.createFunction('CreatePlayerFunction', 'lambdas/player.createPlayerHandler', {
            PLAYERS_TABLE: this.props.persistenceStack.playersTable.tableName
        });

        const getPlayerFunction = this.createFunction('GetPlayerFunction', 'lambdas/player.getPlayerHandler', {
            PLAYERS_TABLE: this.props.persistenceStack.playersTable.tableName,
            GUESSES_TABLE: this.props.persistenceStack.guessesTable.tableName
        });

        const submitGuessFunction = this.createFunction('SubmitGuessFunction', 'lambdas/guess.submitGuessHandler', {
            PLAYERS_TABLE: this.props.persistenceStack.playersTable.tableName,
            GUESSES_TABLE: this.props.persistenceStack.guessesTable.tableName
        });

        const getCurrentBTCPriceFunction =  this.createFunction('CryptoPriceFunction', 'lambdas/cryptoPrice.handler', {
            PLAYERS_TABLE: this.props.persistenceStack.playersTable.tableName,
            GUESSES_TABLE: this.props.persistenceStack.guessesTable.tableName,
            BTC_PRICES_TABLE: this.props.persistenceStack.btcPricesTable.tableName
        });

        const fetchBTCPriceAndResolveFunction = this.createScheduledFunction('FetchBTCPriceAndResolveGuessFunction', 'lambdas/cryptoPrice.fetchLatestBtcAndResolve', {
            PLAYERS_TABLE: this.props.persistenceStack.playersTable.tableName,
            GUESSES_TABLE: this.props.persistenceStack.guessesTable.tableName,
            BTC_PRICES_TABLE: this.props.persistenceStack.btcPricesTable.tableName
        });

        // Set up DynamoDB table access permissions
        this.props.persistenceStack.playersTable.grantReadWriteData(createPlayerFunction);
        this.props.persistenceStack.playersTable.grantReadWriteData(getPlayerFunction);
        this.props.persistenceStack.playersTable.grantReadWriteData(submitGuessFunction);
        this.props.persistenceStack.playersTable.grantReadWriteData(fetchBTCPriceAndResolveFunction);

        this.props.persistenceStack.guessesTable.grantReadData(getPlayerFunction);
        this.props.persistenceStack.guessesTable.grantReadWriteData(submitGuessFunction);
        this.props.persistenceStack.guessesTable.grantReadWriteData(fetchBTCPriceAndResolveFunction);

        this.props.persistenceStack.btcPricesTable.grantReadWriteData(getCurrentBTCPriceFunction);
        this.props.persistenceStack.btcPricesTable.grantReadData(fetchBTCPriceAndResolveFunction);

        // API Gateway setup
        const api = new RestApi(this, 'CryptoGuruApi', {
            restApiName: 'CryptoGuru Service',
            description: 'API for Bitcoin price guessing game',
            defaultCorsPreflightOptions: {
                allowOrigins: Cors.ALL_ORIGINS,
                allowMethods: Cors.ALL_METHODS,
                allowHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization'],
            }
        });

        // API Routes
        const players = api.root.addResource('players');
        players.addMethod('POST', new LambdaIntegration(createPlayerFunction));
        
        const player = players.addResource('{playerId}');
        player.addMethod('GET', new LambdaIntegration(getPlayerFunction));
        
        const guess = player.addResource('guess');
        guess.addMethod('POST', new LambdaIntegration(submitGuessFunction));

        const guesses = api.root.addResource('guesses');
        const guessById = guesses.addResource('{guessId}');
        const resolve = guessById.addResource('resolve');
        // resolve.addMethod('POST', new LambdaIntegration(resolveGuessFunction));

        const btc = api.root.addResource('btc');
        const price = btc.addResource('price');
        price.addMethod('GET', new LambdaIntegration(getCurrentBTCPriceFunction));

        // Output the API URL
        new CfnOutput(this, 'ApiUrl', {
            value: api.url,
            description: 'BCrypto Guru Service API URL'
        });
    }

    private createFunction(functionName: string, handler: string, env: { [key: string]: string }): Function {
        return new Function(this, functionName, {
            runtime: Runtime.NODEJS_18_X,
            handler: handler,
            code: Code.fromAsset(join(__dirname, '..', '..', 'backend')),
            environment: env
        });
    }

    private createScheduledFunction(functionName: string, handler: string, env: { [key: string]: string }): Function {
        const lambdaFunction = this.createFunction(functionName, handler, env);

        this.props.persistenceStack.btcPricesTable.grantReadWriteData(lambdaFunction);

        createScheduledRule(this, lambdaFunction, `${functionName}ScheduleRule`, 'Triggers the Lambda function to fetchBTCPriceAndResolveGuess every minute');

        return lambdaFunction;
    }
}
