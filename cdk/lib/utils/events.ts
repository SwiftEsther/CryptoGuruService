import { Rule, Schedule } from "aws-cdk-lib/aws-events";
import { addLambdaPermission, LambdaFunction } from "aws-cdk-lib/aws-events-targets";
import { Function } from "aws-cdk-lib/aws-lambda";
import { Construct } from "constructs";

export function createScheduledRule(scope: Construct, handler: Function, ruleName: string, description?: string) {
    const scheduleRule = new Rule(scope, ruleName, {
        schedule: Schedule.cron({
            minute: '*',
            hour: '*',
            day: '*',
            month: '*',
            year: '*'
        }),
        targets: [new LambdaFunction(handler)],
        description: description,
    });
    addLambdaPermission(scheduleRule, handler);
}