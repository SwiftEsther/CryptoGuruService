import { Stack, StackProps } from "aws-cdk-lib";
import { AttributeType, BillingMode, Table } from "aws-cdk-lib/aws-dynamodb";
import { Construct } from "constructs";

export class PersistenceStack extends Stack {
    private props?: StackProps;
    public readonly playersTable: Table;
    public readonly guessesTable: Table;
    public readonly btcPricesTable: Table;

    constructor(scope: Construct, props?: StackProps) {
        super(scope, `CryptoGuruPersistence`, {
            env: props?.env,
        });

        this.props = props;

        // DynamoDB Tables
        this.playersTable = new Table(this, 'PlayersTable', {
            tableName: 'players',
            partitionKey: { name: 'playerId', type: AttributeType.STRING },
            billingMode: BillingMode.PAY_PER_REQUEST
        });

        this.guessesTable = new Table(this, 'GuessesTable', {
            tableName: 'guesses',
            partitionKey: { name: 'guessId', type: AttributeType.STRING },
            billingMode: BillingMode.PAY_PER_REQUEST
        });

        this.guessesTable.addGlobalSecondaryIndex({
            indexName: 'player-index',
            partitionKey: { name: 'playerId', type: AttributeType.STRING },
            sortKey: { name: 'status', type: AttributeType.STRING }
        });

        this.btcPricesTable = new Table(this, 'BTCPricesTable', {
            tableName: 'prices',
            partitionKey: { name: 'id', type: AttributeType.STRING },
            billingMode: BillingMode.PAY_PER_REQUEST
        });
    }
}
