# Exploratory pilot protocol, v1.0

Planned study only. No participant results are included. Freeze this plan before the first assigned session.

This `study/` folder holds the optional pilot tooling (`pilot.py`, `test_pilot.py`) separately from the public lesson app. Run the commands below from this directory, and keep rosters and receipts outside the repository (the paths below use the repository's parent folder).

## Question

Do adults who build two ticket allocations do better on two new weighted-mean tasks than adults who read the worked examples? The treatment bundles action, corrective feedback and time on task. A difference cannot be attributed to any one component.

## Enrollment and allocation

Invite 12–20 consenting adult introductory statistics learners. Explain the activity, what will be stored, who can see the files, when they will be deleted, and how to withdraw. Record consent separately. Do not include anyone who has seen the solution video in the primary comparison.

Create a private randomized block schedule outside the project directory. For example:

```sh
python3 pilot.py --plan 16 --roster ../../plan.csv
```

Assign codes in order after agreement to participate. Each block of four contains A, A, B, B in shuffled order. Do not select the next allocation based on the learner. Use only assigned rows, including people who discontinue, in ../../assigned.csv with columns code,arm. The plan generator will not overwrite an existing file.

- A builds two draws. B sees the matching worked examples. Use the same calculator rules. Allow about 90 seconds in the lesson and record actual elapsed time.
- Append `?arm=A&code=AB1234` to the app URL, replacing both fields with the assigned values. For visit two add `&visit=2`. Use random codes only. Browser history and any web host can log URL parameters. Do not put names in URLs.
- At each visit the learner can download a JSON file. Collect files privately and voluntarily. There is no automated upload. Keep participant contact information away from records. Local state is browser-specific, can be cleared and is not tamper-resistant.
- Send the return link separately for about 48 hours after visit one. The accepted window is 42 through 54 hours from the end of visit one to the start of visit two. Use the same device clock when feasible.
- After the follow-up, offer everyone a chance to use the practice version.

## Primary analysis

Run this command from this `study/` directory. Put exported JSON files in the private receipts directory. Resolve duplicates from original records before analysis, without selecting whichever outcome is better.

```sh
python3 pilot.py --report ../../receipts --roster ../../assigned.csv
```

The numerator is the number passing both T1 and T2 on their first attempt, including the weights. The denominator is all assigned to each arm. Missing receipts count as no observed pass. Report A minus B in percentage points and descriptive [Wilson intervals](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm) for the individual rates. Show counts and receipt-only rates alongside the primary result. Do not convert this small exploratory comparison into a general effectiveness claim.

Secondary measures include both numbers correct, both weights correct, the three-store test (split and reason), unclassified traces, median elapsed lesson time, delayed transfer and follow-up coverage. Report missingness. Delayed results require a matched first visit within the stated timing rule. No valid denominator means unavailable.

If two or more learners confuse recipients with redeemers, revise the wording in the next version. If numerical performance improves without better weight choices, test asking students to enter the weights themselves. For an independent check, collect an optional short explanation, hide the app classification and condition, and ask a reviewer to label it. Disclose both abstention counts and the denominator for agreement. This review is separate from the automatic report.
