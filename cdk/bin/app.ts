#!/usr/bin/env node
import { App } from 'aws-cdk-lib';
import { CryptoGuruStack } from '../lib/cryptoGuruStack';

const app = new App();
new CryptoGuruStack(app, 'CryptoGuruStack', {
  /* If you don't specify 'env', this stack will be environment-agnostic.
   * Account/Region-dependent features and context lookups will not work,
   * but a single synthesized template can be deployed anywhere. */

  /* Uncomment the next line to specialize this stack for the AWS Account
   * and Region that are implied by the current CLI configuration. */
  env: { account: process.env.AWS_ACCOUNT_ID, region: process.env.REGION },

  /* Uncomment the next line if you know exactly what Account and Region you
   * want to deploy the stack to. 123456789012 */
  // env: { account: '117116126450', region: 'us-west-2' },

  /* For more information, see https://docs.aws.amazon.com/cdk/latest/guide/environments.html */
});