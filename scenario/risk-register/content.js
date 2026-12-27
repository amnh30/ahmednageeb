// One content file. Scenes, options, outcomes and the closing notes live here.
// Everything in it is a hypothetical client plus my own reading of each decision.

const intro = {
    tag: 'GRC scenario',
    title: 'Ninety days, no risk register, one auditor already booked',
    fact: 'Seven decisions',
    lead:
        "A 120-person software company signed an enterprise customer in November. The contract promises a SOC 2 Type II report by the end of May. The observation window opens on 1 February and runs for ninety days. There is no risk register. The last one anyone remembers was a spreadsheet in 2021 that nobody can find. You are the GRC lead they hired in November to build one before the window opens. Each situation below is how I read the room. You decide first, then you see what it costs.",
    how:
        'Pick one option each time. There is no single right answer for every company. At the end you see where the path you took leaves the register, and what I would have done differently.',
    reviewNote:
        'A hypothetical client. The reading of each decision is mine, written from the risk work I have done inside ISO 27001 and SOC 2 builds.',
};

const scenes = [
    {
        id: 'source',
        kicker: 'Week 1',
        title: 'Where does a register come from?',
        situation:
            "Nobody has one. The CTO points at the AWS diagram and says start there. The Head of People says there was a spreadsheet in 2021, and then says she thinks it was 2020. The auditor's readiness call is in nine days, and the first thing they will ask for is the method you used.",
        options: [
            {
                id: 'source-interviews',
                label: 'Two days of interviews with the process owners, and build it from what they run',
                consequence:
                    'Forty risks, each with a system, a data flow and a person who answered the question. It is not complete. Every line has a name behind it, so when the auditor asks where risk 12 came from the answer is a meeting, a date and a person who will take the call.',
                why:
                    'A register is a record of what this company has decided to worry about. Somebody has to have said it out loud first.',
                status: 'Register: forty lines, each traced to a person',
                weight: 'sound',
            },
            {
                id: 'source-template',
                label: 'Start from a consultancy template and delete what does not apply',
                consequence:
                    'Four hundred lines written for a company with a data centre and a call centre. The week goes on deleting instead of thinking, and line 212 survives with a likelihood of 4 that nobody can explain to the person who asks.',
                why: 'The template answers a question you did not ask. You spend the week removing it.',
                status: 'Register: borrowed, half deleted',
                weight: 'costly',
            },
            {
                id: 'source-pentest',
                label: 'Run a penetration test and use the findings as the register',
                consequence:
                    'Twenty technical findings, no supplier risk, no availability risk, nothing about the regulation the customer contract actually cites. The register cannot explain why the billing database matters more than the marketing site.',
                why:
                    'A pen test says what an attacker found in a week. A register says what the business cannot afford to lose.',
                status: 'Register: a pen test with a risk column',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'scale',
        kicker: 'Week 1',
        title: 'What does a 4 mean?',
        situation:
            "Forty risks, four owners, one spreadsheet, first workshop on Thursday. The CTO thinks high means the customer will notice. The Head of Finance thinks it means a fine. Both of them are scoring the same risk on Thursday.",
        options: [
            {
                id: 'scale-anchors',
                label: "Write the anchors in the company's own language before anyone scores",
                consequence:
                    'Likely means more than once a quarter. Major means customer data exposed or a full day of downtime. Every cell of the 5x5 has a sentence under it, and the workshop spends its hour on the risks instead of on the scale.',
                why: 'The matrix is not the hard part. The sentence that says what a 4 means is the part an auditor can test.',
                status: 'Scoring: written anchors in every cell',
                weight: 'sound',
            },
            {
                id: 'scale-three',
                label: 'Three levels, high medium low, and let each owner pick',
                consequence:
                    'Two thirds of the register comes back high. There is no order in it, so the treatment plan has no first item, and the budget conversation in week six starts from a list where everything is the same size.',
                why: 'Three levels collapse into two in practice: urgent, and ignored.',
                status: 'Scoring: high, medium, and everything else',
                weight: 'costly',
            },
            {
                id: 'scale-copy',
                label: 'Copy the scoring table out of a textbook example',
                consequence:
                    'The numbers look defensible and describe a different company. The CTO scores the admin plane at 20 because 4 times 5 is severe, and cannot say what the 4 was standing for when he picked it.',
                why: 'Borrowed scales produce numbers nobody can defend in the room where they were made.',
                status: 'Scoring: borrowed table, unexplained numbers',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'disagreement',
        kicker: 'Week 3',
        title: 'The CTO disagrees with your score',
        situation:
            "You have the admin console with no MFA at 16. He has it at 6, because the console sits behind the VPN and the VPN has MFA. He is right about the architecture, and he is the one who signs the treatment budget.",
        options: [
            {
                id: 'disagree-record',
                label: 'Let his number stand, and write both scores and the reason on the line',
                consequence:
                    'The line says 6. The note says the GRC lead scored 16 and why the owner went lower. Six months later, when the console ends up exposed through a partner integration, that note is the only thing showing anyone thought about it at all.',
                why: 'The number belongs to the person who can fund the fix. My job is the method and the evidence.',
                status: 'Scores: the owner scores, disagreements recorded',
                weight: 'sound',
            },
            {
                id: 'disagree-overwrite',
                label: 'Overwrite it with yours, you are the risk person',
                consequence:
                    'He stops coming to the workshops. The register becomes your document carrying his name on the lines, and the audit finds an owner who does not recognise the risks he is now accountable for.',
                why: 'A register written over its owners is a register with no owners.',
                status: 'Scores: yours, on his lines',
                weight: 'risky',
            },
            {
                id: 'disagree-average',
                label: 'Average the two and move on',
                consequence:
                    'Eleven. Neither of you can defend it, it sits in the middle of the register, and it gets treated after the things nobody argued about.',
                why: 'An average of two opinions is a third opinion with no owner.',
                status: 'Scores: averaged to 11',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'granularity',
        kicker: 'Week 4',
        title: 'Forty risks or two hundred?',
        situation:
            "The Head of Engineering wants to know why the platform is one line. He runs nine services and wants a risk for each of them. Two hundred lines would be more accurate, and nobody in the company would read them.",
        options: [
            {
                id: 'granularity-forty',
                label: 'Forty lines at the level a person owns, with the services named inside each one',
                consequence:
                    'The platform line lists the nine services and the owner is the Head of Engineering. The quarterly review takes an hour. When a service is added, a line gets edited instead of the register being rebuilt.',
                why: 'If one person cannot treat the line, it is two lines. If nobody owns it, it is a paragraph.',
                status: 'Granularity: forty lines, one owner each',
                weight: 'sound',
            },
            {
                id: 'granularity-twohundred',
                label: 'Two hundred service-level lines, because accuracy',
                consequence:
                    'The register turns into an inventory. The review takes a week, the treatment plan has two hundred rows and no order, and by the second quarter three owners have quietly stopped opening it.',
                why: 'Accuracy nobody maintains is a snapshot with a maintenance bill.',
                status: 'Granularity: two hundred lines, reviewed once',
                weight: 'costly',
            },
            {
                id: 'granularity-ten',
                label: 'Ten lines, only the ones that would actually hurt',
                consequence:
                    'The auditor samples a service with no line against it. The engineering team cannot find their own work in the register either, so it goes back to being the security spreadsheet they were told to ignore.',
                why: 'A short register is only better if the lines you cut were not the ones the business runs on.',
                status: 'Granularity: ten lines, three services uncovered',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'budget',
        kicker: 'Week 6',
        title: 'The first budget it has to win',
        situation:
            'Budget planning. There is money for one thing: MFA on the admin plane, or the SIEM the SOC has wanted for a year. The CTO asks what the register says, in front of both teams.',
        options: [
            {
                id: 'budget-lines',
                label: 'Answer with the register: the line, the score, the treatment, and what each option moves',
                consequence:
                    'Risk 4 sits at 6, risk 11 at 12, and the treatment plan already carries dates against both. The question becomes which number the company wants to move this quarter. MFA gets funded now and the SIEM gets a date instead of a maybe.',
                why:
                    'The first decision the register wins is the one that keeps it alive. After that nobody asks whether it is worth maintaining.',
                status: 'Budget: decided against two lines in the register',
                weight: 'sound',
            },
            {
                id: 'budget-opinion',
                label: 'Give your opinion, which is MFA, without pointing at the line',
                consequence:
                    'You are right and you have nothing in front of you. The SIEM wins on a vendor demo, the register stays a compliance document, and next quarter the same conversation starts from the same place with the same slides.',
                why: 'The register is load bearing only when people hear the number, not the recommendation.',
                status: 'Budget: the right answer, without the register',
                weight: 'costly',
            },
            {
                id: 'budget-both',
                label: 'Say do both and find the money',
                consequence:
                    'Nothing is prioritised, both teams start, neither finishes, and the register has taught the business that it does not decide anything. The SIEM sits half installed when the window opens and the auditor asks what changed.',
                why: 'A register that never says no is a wish list with a review cycle.',
                status: 'Budget: both, funded halfway',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'acceptance',
        kicker: 'Week 8',
        title: 'Who signs for what is left?',
        situation:
            'Twelve risks are treated. Eight are not: the billing system that cannot take MFA before 2027, two suppliers with no security addendum, a branch office on a consumer router. The register needs a signature and the CEO is travelling until the 14th.',
        options: [
            {
                id: 'acceptance-owner',
                label: 'Acceptance at the level that owns the consequence, in the register, with a date and an expiry',
                consequence:
                    'The CEO signs three, the CFO signs billing, the COO signs the branch office. Every signature has a review date, so none of them is permanent. The auditor reads eight acceptances and eight names that match the org chart.',
                why: 'Acceptance belongs to whoever can approve the money to fix it. Anyone else is leaving a note.',
                status: 'Acceptance: signed where the budget is',
                weight: 'sound',
            },
            {
                id: 'acceptance-it',
                label: 'IT signs all eight, since IT runs them',
                consequence:
                    'The residual risk is accepted by the people with the least authority to change it. The auditor asks who accepted the billing risk and gets a system administrator, and the finding is no longer about billing.',
                why: 'A signature below the budget line tells the auditor nobody above it was told.',
                status: 'Acceptance: one sysadmin, eight risks',
                weight: 'risky',
            },
            {
                id: 'acceptance-wait',
                label: 'Leave them open until the treatment plan is funded',
                consequence:
                    'The audit opens with eight risks in limbo. The auditor reads that as no acceptance process at all, which is a larger finding than the eight risks would have been.',
                why: 'An unaccepted risk is not cautious. It is a gap that has not been written down properly.',
                status: 'Acceptance: eight risks waiting for a meeting',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'evidence',
        kicker: 'Week 12',
        title: 'The auditor takes one risk and pulls the thread',
        situation:
            'The window opens in three weeks. The auditor picks risk 4, the admin plane, and asks three things: where the line came from, what you did about it, and how you know it worked. You have twenty minutes and the enrolment report has not been pulled yet.',
        options: [
            {
                id: 'evidence-thread',
                label: 'Open the line, the treatment, the ticket, then the evidence, in that order',
                consequence:
                    'The line traces to an interview in November, the treatment is a ticket closed in July, the evidence is fourteen accounts enrolled and one documented exception with an expiry date. The auditor samples two more and stops early.',
                why:
                    'A risk is closed when you can show what you did and the record it left. The register is the question, the evidence is the answer.',
                status: 'Evidence: one risk traced end to end',
                weight: 'sound',
            },
            {
                id: 'evidence-policy',
                label: 'Show the register and the policy that requires MFA',
                consequence:
                    'The policy is a claim about how the company works. Without the enrolment report it is an intention. The auditor writes an observation and samples harder everywhere else.',
                why: 'A policy says what was decided. Only the record says what happened.',
                status: 'Evidence: a policy and no record',
                weight: 'costly',
            },
            {
                id: 'evidence-progress',
                label: 'Explain that the register is new and the evidence is being assembled',
                consequence:
                    'In progress, inside an observation window, is a gap. The report carries it for twelve months, the enterprise customer reads it in the bridge letter, and their security team asks for the next report early.',
                why: 'The auditor can only audit what exists on the day. Being assembled is the same as absent.',
                status: 'Evidence: in progress',
                weight: 'risky',
            },
        ],
    },
];

const outcome = {
    heading: 'The outcome',
    bands: [
        {
            min: 6,
            title: 'The register survives the audit, and the year after it.',
            body:
                'The window opens with a method, forty lines with names on them, eight acceptances signed where the budget sits, and one risk you can trace from the interview to the enrolment report. The report comes back with two observations and no exception against the risk assessment. In the summer the CTO cites it in a budget meeting without being asked, which is the only test that matters.',
        },
        {
            min: 4,
            title: 'The audit passes. The register quietly stops being used.',
            body:
                'The report is clean enough for the customer. What does not survive is the habit: the quarterly review slips, two owners leave, the lines written by committee stay exactly where they were written, and by autumn the register is a document you open when somebody asks for it.',
        },
        {
            min: 0,
            title: 'The exception lands on the risk assessment itself.',
            body:
                'The register exists and nobody can show how it was made, who accepted it, or what changed because of it. The auditor does not write about a missing register. They write that the risk assessment does not drive anything, which is harder to answer and follows the company into the next audit.',
        },
    ],
};

const lessons = {
    heading: 'What I would do differently',
    items: [
        'I would spend the first week on the method and the owners, not on the template. At BLITZX the register only started working when the treatment plan had names and dates on it. Before that it was a well organised document nobody argued with.',
        'The short version is the one people use. My BLITZX library ended up with twenty-odd policies and forty-plus procedures, and the risk register was the document that got opened between audits, because it fit in a conversation.',
        'At DDG I work across ISO 27001, SOC 2, PCI DSS and NIST CSF, and the same register fails all four in the same way: written for the auditor, with no line that ever changed a decision.',
    ],
    note: {
        heading: 'In the real world',
        body:
            'Every framework asks for a risk assessment and none of them describe a good one. The auditor can see the method, the owners and the evidence trail. The business only sees whether the register changed anything. It is the same test, asked by two people who never meet.',
    },
};


// One place to edit every word on the page.
window.GRC_SCENARIO = {
    siteHome: 'https://amnh30.github.io/ahmednageeb/',
    recapHeading: 'Your seven decisions',
    intro,
    scenes,
    outcome,
    lessons
};
