# Welcome to your CDK TypeScript project

## Deployment
### Prerequisites
1. Export your AWS account id.
```shell
export AWS_ACCOUNT_ID=<your_aws_account>
```

2. Make sure you have aws credentials set for the aws account you're targetting.
```shell
aws configure
```
A couple of things to note here:
- you neew to have awscli installed
- Have a user created with the access key and secret key pair ready

3. Set the region to `us-west-2`
```shell
export REGION=us-west-2
```

4. Build the package
```shell
npm run build
```

5. If you are deploying to the `AWS_ACCOUNT_ID` above for the first time, you'll need to bootsrrap the account
```shell
npx cdk bootstrap aws://<your_aws_account>/<region_set_in_step_3_above>
```

#### Deploying
- Just run `cdk deploy` or `npx cdk deploy` as stated below

This is a blank project for CDK development with TypeScript.

The `cdk.json` file tell s the CDK Toolkit how to execute your app.

## Useful commands

* `npm run build`   compile typescript to js
* `npm run watch`   watch for changes and compile
* `npm run test`    perform the jest unit tests
* `npx cdk deploy`  deploy this stack to your default AWS account/region
* `npx cdk diff`    compare deployed stack with current state
* `npx cdk synth`   emits the synthesized CloudFormation template
