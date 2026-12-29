# Follow-ups — redesign-app-experience

## Finding things without help (task 5.3)
The test was made by an AI agent that had not seen the design, the code or the texts, and that decided every tap from
pictures of a phone of 390 px. It is not a person: repeat it with one before relying on it. The sample month was over its budget.

| Looked for | Found | Taps | What it missed on the way |
|---|---|---|---|
| Last month's groceries | yes | 4 | It went through Spending and not through the filters of Activity. The categories are below the daily chart and nothing says so, and their rows have no arrow, so it guessed that they open |
| Where to add a card | yes | 3 | On Cards it expected the plus to add a card at once; Credit card is the last of the choices |
| What is left of the budget | yes | 0 | It looked for the word "left"; when the budget is passed, Home says by how much, and that nothing is left |

## Not changed, to decide
- **Categories in Spending, Month.** Put them before the daily chart, or give their rows an arrow.
- **Card payment and Credit card have the same icon** in Add, with other colours and their names. The mockup had a wallet for the card, but the wallet means "Paid with".
- **"Daily average" on Home** leaves out what comes every month, so it is lower than spending divided by days. Its information button and Spending say so; the label does not.
- **The mark and the handle of each limit in Budget** are told apart only by the sentence above them.
- **"Needs your review" in Activity** counts this month, also when the list shows another one.
- **"Your plan is now here"** also greets someone who signs in on a new device and has a budget: the device cannot know that they never used Plan.
