# Who Counts?

Explore weighted means with three draws. Each has a 50% chance of picking a coupon user. Only one gives everyone equal odds.

[Try the lesson](https://bote8122-spec.github.io/who-counts/) · [Watch the narrated demo (1:31)](https://youtu.be/6YlrShdtB84) · [GitHub](https://github.com/bote8122-spec/who-counts)

## What does 50% tell a teacher?

Coupon use is 80% at Store A and 20% at Store B. Did half of all recipients use a coupon?

With 50 recipients per store, yes. Now suppose 8 of 10 at A and 18 of 90 at B used a coupon. Averaging the two rates still gives **50%**. Counting people gives **26%**.

A teacher can’t tell which rule produced that first 50%. I based this fictional example on my work with local shops for a student project.

On a preliminary test in a [1981 study](https://srri.umass.edu/sites/srri/files/PollatsekLimaWell1981/index.pdf#page=5), 14 of 37 undergraduates correctly combined two GPAs covering different numbers of semesters. The most common wrong answer was the unweighted mean.

## Same records, different draws

Can you make 50% right without changing a single record? Split ten tickets between the stores. Draw a ticket at random, then pick a random recipient from that store.

With five tickets each, the chance of picking a coupon user is **50%**. But a person at A is **nine times as likely** to be picked as someone at B.

The tickets are the weights. Give A one ticket and B nine. Now each person has a 1% chance, and the chance of picking a coupon user drops to **26%**.

## Why all three options give 50%

What if students just move tickets until they hit the target? I gave every option the same odds of picking a coupon user.

Three stores have 10, 40 and 10 recipients. Their rates are 80%, 50% and 20%. How would you split 12 tickets to give each person a 1-in-60 chance?

Try **4 / 4 / 4**, **2 / 8 / 2** or **5 / 2 / 5**. In all three, the first and last stores get equal weight. Their rates average to 50%, matching the middle store. To pass, students must lock in the right split and then select the correct reason.

## When the app holds back

The React lesson runs without a login. Students enter a number before seeing the methods. If the numbers and methods on two diagnostic questions point to the same rule, the app asks a third question.

Try entering **50** for the stores with 10 and 90 recipients. Select “I pooled all the people.” That method gives 26%. After the next question, the app says, “There is no clear pattern yet.”

## Software checks

[Six JavaScript tests](https://github.com/bote8122-spec/who-counts/blob/main/test.mjs) passed. In [Python checks](https://github.com/bote8122-spec/who-counts/blob/main/verify.py), both rules agreed in 144 of 684 synthetic two-store cases. The opening example is one of them, so the app excludes it when identifying a pattern.

Of all 91 ways to split 12 tickets among three stores, including zero-ticket allocations, seven give a 50% chance of picking a coupon user. The final question uses three of those seven. Only one gives everyone equal odds.

## Will the idea transfer?

**I haven’t run a student pilot yet.** My [study plan](https://github.com/bote8122-spec/who-counts/blob/main/study/STUDY.md) calls for randomly assigning 12–20 adults studying introductory statistics to build the draws or read matching worked examples.

I’ll compare first-attempt pass rates across groups. A pass requires the correct value and weights on both new tasks, one about reading time and one about deliveries. I’ll include everyone assigned and report missing results. Two different tasks follow about 48 hours later.

The two groups also differ in feedback and chances to retry. If the draw group does better on calculations alone, I’ll test asking students to enter their own weights.

## AI disclosure

I used ChatGPT and Codex to review public projects, design the lesson and evaluation plan, generate and test the code, and prepare the demo and this write-up.
