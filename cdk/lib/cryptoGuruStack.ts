import { StackProps, App } from 'aws-cdk-lib';
import { ApiLambdaStack } from './apiLambdaStack';
import { PersistenceStack } from './persistenceStack';

export class CryptoGuruStack {
  private readonly persistenceStack: PersistenceStack;

  constructor(app: App, id: string, props?: StackProps) {
    this.persistenceStack = new PersistenceStack(app, {
        env: props?.env,
    });
    new ApiLambdaStack(app, {
        persistenceStack: this.persistenceStack,
        env: props?.env,
    });
  }
}
