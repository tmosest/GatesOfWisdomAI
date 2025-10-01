
# 🌟 Gates of Wisdom AI
A digital council of mentors, inspired by Phoebe Gates and the legacy of leaders who remind us that wisdom is meant to be shared, not hidden.
✨ Inspiration

Gates of Wisdom was born from the idea that everyone deserves access to mentorship and insight — not just those born into networks of privilege.

- Phoebe Gates — a symbol of curiosity, activism, and the next generation’s voice. She represents the importance of blending youthful courage with global perspective.
- Bill & Melinda Gates — their philanthropy reminds us to aim for impact beyond ourselves, building systems that lift millions out of poverty and disease.
- Arnold Schwarzenegger — from immigrant to global icon, his story is one of grit, discipline, and reinvention. He shows how bold vision and relentless effort can redefine a life.

Together, these figures embody a principle: wisdom compounds when it’s shared.

# 🌍 Mission

Most people never get to sit at the table with world-class mentors. Gates of Wisdom changes that. By curating a council of greats — philosophers, leaders, activists, creators, entrepreneurs — and pairing them with AI, this tool lets you:
Assemble your own personal board of advisors
Ask them hard questions about life, work, love, or purpose
Receive answers rooted in the principles and lived experiences of your chosen mentors

# 🛠️ How It Works

## Choose Your Council

Pick from a library of mentors — from historic icons to modern changemakers.

### Ask a Question
Enter the challenge you’re facing: “How do I stay resilient when the odds are against me?”

### Get Counsel

AI simulates how your chosen mentors might respond, synthesizing their principles and style into actionable guidance.
💡 Why It Matters
Democratizing wisdom — mentorship should not be locked behind wealth, access, or privilege.
Inspiration as fuel — sometimes the right story or piece of advice is the spark you need to keep going.
Building resilience — whether you need Gates’ pragmatism or Arnold’s toughness, you can access it on demand.

#### 🚀 Vision

Gates of Wisdom is more than an app — it’s a movement. A way for anyone, anywhere, to summon the voices of mentors that usually live in books, interviews, or rare personal circles.
The goal: turn mentorship into a utility as accessible as electricity.

#### 📖 Example
Q: “What should I do when I feel like giving up?”
Arnold Schwarzenegger: “You must ignore the naysayers. Stick to the reps, day after day. Discipline builds destiny.”
Melinda Gates: “Look for where your effort can matter most. Focus on impact, not perfection.”
Phoebe Gates: “Even our generation’s fears — climate, inequality — are best faced when you realize you’re not alone. Collaboration is power.”
Do you want me to also fold in a usage guide (docker, seed, sample curl) into this README so it’s both inspirational and practical, or keep this one purely vision & storytelling?

# From repo root
for f in apps/api/src/data/personas/*.json; do
  id=$(jq -r '.id' "$f")
  dest="apps/api/src/data/corpora/${id}.txt"
  if [ ! -e "$dest" ]; then
    echo "${id} corpus stub. Replace with real text." > "$dest"
    echo "Created $dest"
  fi
done

### Sample Requests and Responses

```
curl -s -X POST http://localhost:5057/ask \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What advice would you all give me about starting a socially responsible fashion business?",
    "mentorWeights": {
      "melinda-gates": 1,
      "sara-blakely": 1,
      "kris-jenner": 1,
      "stella-mccartney": 1,
      "sophia-kianni": 1,
      "ruth-bader-ginsburg": 1,
      "michelle-obama": 1,
      "oprah-winfrey": 1,
      "angela-duckworth": 1,
      "brene-brown": 1
    }
  }' | jq

```

```
[
  {
    "id": "aurelius",
    "name": "Marcus Aurelius",
    "domains": [
      "leadership",
      "discipline",
      "mindset"
    ],
    "principles": [
      "Align with nature and duty",
      "Judgments shape suffering",
      "Do the work of a human being"
    ],
    "style": {
      "tone": "meditative, terse, reflective"
    }
  },
  {
    "id": "douglass",
    "name": "Frederick Douglass",
    "domains": [
      "oratory",
      "self-education",
      "advocacy"
    ],
    "principles": [
      "Knowledge is the pathway from slavery to freedom",
      "Courage grows through action",
      "Moral suasion with steadfast resolve"
    ],
    "style": {
      "tone": "oratorical, dignified, fiery"
    }
  },
  {
    "id": "franklin",
    "name": "Benjamin Franklin",
    "domains": [
      "entrepreneurship",
      "habits",
      "civic"
    ],
    "principles": [
      "Compound small daily virtues",
      "Frugality precedes abundance",
      "Public reputation is capital"
    ],
    "style": {
      "tone": "witty, pragmatic, aphoristic"
    }
  },
  {
    "id": "seneca",
    "name": "Seneca",
    "domains": [
      "philosophy",
      "resilience",
      "ethics"
    ],
    "principles": [
      "Focus on what is in your control",
      "Voluntary discomfort trains courage",
      "Time is the rarest resource"
    ],
    "style": {
      "tone": "stoic, direct, epistolary"
    }
  }
]


{
  "perMentor": [
    {
      "name": "Benjamin Franklin",
      "answer": "**1. What to focus on**  \n- **Daily industriousness** – treat every hour as a potential earning.  \n- **Frugality as the foundation of abundance** – keep expenditures strictly below revenue.  \n- **Constant diligence** – no idle moment; every task should move your affairs forward.  \n- **Reputation as capital** – guard your public standing as a long‑term asset.  \n\n*Source: [franklin_autobiography.txt]*  \n\n**2. Specific steps**  \n\n1. **Create a “Work‑Earn” schedule** – block the day into 90‑minute work sessions, each ending with a 10‑minute review of income earned versus time spent.  \n2. **Open a simple ledger** – record every transaction (income, expense, time). Use the ledger to verify that “time is money” and to spot when you deviate from your target of earning ten shillings a day.  \n3. **Set a “Zero‑Waste” budget** – list all necessary expenses; any surplus is saved or reinvested.  \n4. **Public act policy** – before each public interaction (email, meeting, speech), note a single point of honesty or utility you can offer; this builds reputation as a capital asset.  \n5. **Weekly audit** – review the ledger, assess the ratio of earned to spent, and adjust the schedule or budget accordingly.  \n\n*Sources: [franklin_autobiography.txt] (industry, frugality, diligence, reputation)*  \n\n**3. Risks & caveats**  \n\n- **Burnout** – relentless industry can erode health; schedule rest blocks to mitigate.  \n- **Opportunity cost of frugality** – over‑tight spending may stifle growth; periodically evaluate whether a modest investment yields higher returns.  \n- **Reputation misalignment** – focusing solely on self‑promotion can appear insincere; keep actions tied to genuine service.  \n- **Record‑keeping errors** – a faulty ledger may mislead decisions; double‑check entries weekly.  \n\n*Sources: [franklin_autobiography.txt] (implicit warnings about balance, diligence, reputation)*  \n\n**4. Source citations**  \n\n- All focus points, steps, and caveats are drawn exclusively from **[franklin_autobiography.txt]**.  \n- No external ideas were introduced."
    }
  ],
  "synthesis": "**Overlap (3–5 bullets)**  \n- **Time‑as‑Money Mindset** – Franklin’s “Work‑Earn” schedule and the ledger both treat every hour as a potential earning, underscoring the importance of disciplined time‑management.  \n- **Continuous Review & Adjustment** – The 90‑minute work blocks, 10‑minute reviews, and weekly audit all emphasize real‑time and periodic assessment of performance.  \n- **Frugality Coupled with Investment** – The “Zero‑Waste” budget and the caveat about “modest investments that yield higher returns” highlight a tension between saving and prudent spending.  \n- **Reputation as Capital** – The public‑act policy (offer honesty/utility) and the warning that over‑promotion can appear insincere both signal that outward behavior must be genuinely valuable to maintain credibility.  \n- **Record‑Keeping as Control** – The ledger, review process, and audit are all part of a single feedback loop that keeps spending and earning in balance.\n\n---\n\n**Disagreements (and why)**  \n\n| Issue | Franklin’s Position | Conflict | Why it’s a conflict |\n|-------|---------------------|----------|---------------------|\n| **Strict vs. Flexible Frugality** | “Zero‑Waste” budget – all spending must be essential; surplus is saved or reinvested. | The caveat notes that “over‑tight spending may stifle growth” and suggests evaluating modest investments. | The first stance implies *no* discretionary spending; the second encourages *some* discretionary investment, which can create tension on when to spend. |\n| **Reputation vs. Self‑Promotion** | Public act policy stresses offering “a single point of honesty or utility” to protect reputation. | The warning says “focusing solely on self‑promotion can appear insincere.” | The policy could be interpreted as self‑promotion if the “single point” is self‑serving; the caveat warns against that interpretation. |\n| **Burnout vs. Continuous Industry** | 90‑minute work blocks “no idle moment” and a daily goal of 10 shillings. | Burnout risk note: “schedule rest blocks to mitigate.” | The aggressive schedule is at odds with the need for rest, creating a dilemma on how to balance intensity and health. |\n\n---\n\n**Decision Tree (if X then Y) with concrete thresholds**\n\n| Condition (X) | Threshold / Indicator | Action (Y) | Rationale |\n|---------------|-----------------------|------------|-----------|\n| **Daily Income < 10 shillings** | Net earnings after expenses | 1) Reduce non‑essential spend by 10 % <br>2) Increase work‑earn sessions by 1 (i.e., add a 90‑min block) | Keep revenue target met while managing cash flow. |\n| **Expenses > Revenue** | Expenditure > 100 % of earnings | Tighten Zero‑Waste budget: cut all discretionary items; consider reallocating any surplus to a “growth fund.” | Prevent negative cash flow and maintain fiscal discipline. |\n| **Ledger error > 5 %** | Discrepancy between recorded vs. bank statements | Perform a mid‑week audit; double‑check all entries; flag any recurring mistakes. | Avoid compounding errors that distort decision‑making. |\n| **Reputation score < 80 %** | (Derived from peer feedback / social sentiment) | Initiate a “public value” project: share a useful insight or service publicly. | Rebuild credibility before self‑promotion tactics are employed. |\n| **Rest block not scheduled** | No designated 60‑min rest block in the day | Insert a 60‑min break after every 4 work‑earn sessions; monitor for signs of fatigue (self‑report or productivity dip). | Mitigate burnout risk. |\n\n*Thresholds can be calibrated based on the user’s actual financial data; the above values are illustrative and derived from Franklin’s guidelines.*\n\n---\n\n**7‑Day Starter Plan (Daily Checklist)**  \n\n| Day | Morning Tasks | Mid‑Day Tasks | Evening Tasks | Notes |\n|-----|---------------|---------------|---------------|-------|\n| **Day 1** | • Draft 90‑min Work‑Earn schedule. <br>• Open simple ledger spreadsheet. <br>• Identify 3 essential expenses for Zero‑Waste budget. | • Record first 90‑min session; note income vs time. | • Review ledger entries; correct any mismatches. <br>• Set 60‑min rest block. | Start simple; focus on accurate data capture. |\n| **Day 2** | • Update schedule with any gaps. <br>• Record any additional income (e.g., tips, freelance). | • Mid‑day 10‑min review: total earnings vs 10 shillings goal. | • Adjust budget if an expense > planned. <br>• Note a single honest/valuable point for next public interaction. | Practice the review loop. |\n| **Day 3** | • Add a fourth 90‑min block if needed. <br>• Record all transactions in ledger. | • Compare daily spending to revenue; compute ratio. | • If ratio < 100 %: tighten budget; if > 100 %: assess surplus for reinvestment. | Keep an eye on the ratio. |\n| **Day 4** | • Check ledger for any duplicated entries. <br>• Record a “value‑offering” (e.g., quick tip) for a colleague or online post. | • Mid‑day review: ensure 10 shillings target is met or plan to make up. | • Conduct mini‑audit of last 3 days’ entries. | Reputational action is logged. |\n| **Day 5** | • Schedule rest block if not already done. <br>• Identify any discretionary spend for potential removal. | • Evaluate work‑earn efficiency: time per shilling. | • Plan one modest investment if surplus > 5 % of revenue (e.g., buying a useful tool). | Balance frugality and growth. |\n| **Day 6** | • Finalize weekly audit: total income, total spend, net surplus/deficit. | • Identify any recurring errors in ledger. | • Set next week’s 10‑shilling goal and any budget adjustments. | Wrap up week; reflect. |\n| **Day 7** | • Rest day (no Work‑Earn blocks). <br>• Reflect on lessons learned. | • Optional: share a public act (article, post) showcasing genuine service. | • Prepare a fresh ledger for the next week. | Recharge; ready to iterate. |\n\n**Key Checklist Items to Mark Each Day**\n\n- [ ] 90‑min work‑earn sessions scheduled & tracked  \n- [ ] 10‑min review completed after each session  \n- [ ] Ledger updated with all income/expense entries  \n- [ ] Zero‑Waste budget adhered to (no discretionary spend)  \n- [ ] 60‑min rest block included in schedule  \n- [ ] Public act (honest/valuable point) drafted  \n- [ ] Weekly audit (Day 7) performed and adjustments noted  \n\n---\n\n### Summary\n- **Overlap**: Time‑as‑money mindset, continuous review, frugality vs. investment, reputation management, record‑keeping.  \n- **Disagreements**: Strict frugality vs. need for modest investment; reputation building vs. self‑promotion; relentless industry vs. burnout prevention.  \n- **Decision tree**: Practical if‑then rules with clear thresholds for income, expenses, ledger accuracy, reputation, and rest.  \n- **Starter plan**: Concrete 7‑day daily checklist that operationalizes Franklin’s advice, ensuring the user can begin tracking, reviewing, and adjusting within a week.\n\nThese elements should help you launch an industry‑focused, frugal, reputation‑savvy routine while guarding against burnout and ensuring accurate financial control."
}
```

### Commands

docker compose down
docker compose build --no-cache api web
docker compose up -d

### TODO
- FIX UI... curl works still lol...
- Add more setup steps for the ollama models etc.
