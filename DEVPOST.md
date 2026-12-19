# Who Counts?

Three draws give the same answer. Only one gives everyone equal odds.

- **Live web demo:** https://bote8122-spec.github.io/who-counts/
- **Public repository:** https://github.com/bote8122-spec/who-counts
- **Demo video (90 s, narrated):** https://youtu.be/6YlrShdtB84

## Why I chose this problem

I worked on a student project connecting people with local shops. That gave me a setting for a statistics question. If one store has an 80% coupon redemption rate and another has 20%, did half of all recipients use a coupon? The campaign numbers in this lesson are fictional.

## When a correct answer hides the rule

With 50 recipients at each store, two calculations give 50%. Now suppose 8 of 10 people redeemed at one store and 18 of 90 at the other. Only 26 of 100 people used a coupon. Can you make 50% right without changing those records?

## What the learner builds

A ticket picks a store. Then a person is drawn at random from that store. Giving each store five tickets makes 50% correct, but a person at the smaller store is nine times as likely to be picked. To give everyone equal odds, assign one ticket to the smaller store and nine to the larger one.

## Why all three options give 50%

A learner can reach the target by moving tickets until the number looks right. The final challenge offers three draws that all give 50%. The learner has to choose a split and then explain why it gives every person the same chance.

## How it works

The React prototype records a number before asking for a method. If the evidence conflicts, the app leaves the pattern unclassified. Python checks all 91 ways to distribute twelve tickets across three stores, allowing zero tickets for a store. Seven give 50%. Only one gives equal odds to all 60 people.

## Challenges

Two parts were harder than expected. First, the routing rules were delicate: when evidence conflicted, the app had to withhold classification instead of giving a learner a definitive diagnosis the data did not support. Second, a fair three-store draw is rarer than it looks. An exhaustive Python check of all 91 ways to split twelve tickets across the three stores found that seven give 50%, and only one of those seven gives all 60 people the same chance.

## What still needs testing

These are software checks. I have no learner results yet. I plan to compare building a draw with reading the same worked example. The primary outcome is getting both values and weights right on the first attempt in two new contexts. A second check follows 48 hours later. The full protocol is in study/STUDY.md (planned; not yet run). Software checks: 6 unit tests, 684 two-store tables, and all 91 three-store ticket splits (verify.py).

## AI disclosure

I used ChatGPT and Codex to review public projects, develop the lesson and evaluation plan, generate and test the code, and prepare the demo and this draft.
