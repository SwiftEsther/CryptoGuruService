## Overview
Crypto Guru application is available on web platform. A player places their guess by entering "UP" or "DOWN" by interracting with the corresponding affordances.

### Solution
Application retrieves and updates it's data(scores, BTC prices) through CryptoGuru Service that lives behind API Gateway. Player data is stored in the DynamoDB and served through Lambda Service Layer.

### Fast follows (in no particular order since this is more of a thought dumping ground for now)
1. Add fallback api calls to other services so CoinGecko isn't the single point of failure for getting BTC prices
1. Test! Unit tests fr starters
1. User Experience needs to be improved. A countdown experience can replace the buttons
1. Add validation schema. Say Joi
1. Terms and conditions, privacy policy for sign-up. Data Protection and all.
1. Add challenges for competition.
1. Tracking streaks is sometimes fun for players. Track play streaks(login), winnig streaks(wins)
1. Add ability for players to invite other players(2 player game as at first) to play with.
1. ~~Cache GET requests. Make 1 request/min since players only have access to a guess per min.~~. Based on wrong assumptions. Requirements states that player shou;d be able to see the latest BTC price at all times. We still want to cache here but not 1min. Say 30secs
1. A proper Auth flow
1. Extend it beyond BTC

#### Operational activities and process suggestions
1. P0: code is all over the place. Clean up code such that it's easy to onboard another Engineer
1. Add stage to StageProps? That way, we can test some things in non-prod environments, without deploying to prod
1. Telemetry: emit events to capture all necessary metrics needed for product direction.
1. Monitoring: add logging and alarms. Helpful cases for alarm would be BTC API being down such that we are displaying stale data to users. What could the impact of this be? Possibly display a banner or disable voting buttons completely.
1. Add feature gating so that we can disable features, rather than showing service down page
1. The AWS user has admin access. Restrict access to just enough to perform required actions

### Project set up
1. Clone repo to ensure you have all 3 folders: frontend, backend, and cdk
```shell
git clone
```
The Important stuff ends here
---------------------------------------------------------------------------

### Thought Dump / Hot Discussion Topics
1. Should players be able to see points of other players? Say a leaderboard of some sort.
1. Store and replicate price movement to MCP(?) to provide personalised experience.
1. Will GraphQL be a more efficient approach here? An overkill? Main concern that this might address is underfetching/overfetching. However, reducing BTC price GET requests to 1-2 per min addresses this.
1. Will it be useful to add a fallback price? That's misleading and I don't recomment but what am I missing? Let's fallback to the last price we got with a warning pill marking informing players that it's stale data
1. Rather than creating a player db, a user db will be a better approach since we might have different user types. Moderator maybe?
1. Leaderbaord. Let's get the people a hall of fame
1. Depending on products needs and user dempgraphics. Localization might be something to consider.
