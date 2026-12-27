// One content file. Scenes, options, outcomes and the closing notes live here.
// Everything in it is a hypothetical client plus my own reading of each decision.

const intro = {
    tag: 'GRC scenario',
    title: 'Four hundred staff, one shared admin account, one audit finding',
    fact: 'Seven decisions',
    lead:
        "The internal audit closed last week with one finding that keeps coming back: access. Twenty-three leavers still active, one shared domain admin account, and a quarterly access review that gets signed in eleven minutes. You have sixty days to close it, and the same controls are in scope for the PCI DSS assessment in April. Each situation below is how I read it. You decide first, then you see what it costs.",
    how:
        'Pick one option each time. There is no single right answer for every company. At the end you see where the path you took leaves the finding, and what I would have done differently.',
    reviewNote:
        'A hypothetical client. The reading of each decision is mine, written from the access control and privileged access work I do inside ISO 27001, SOC 2 and PCI DSS.',
};

const scenes = [
    {
        id: 'finding',
        kicker: 'Day 1',
        title: 'The finding names twenty-three accounts',
        situation:
            "The auditor's wording is that access rights are not removed in a timely manner. IT can disable twenty-three accounts by Friday and the finding closes on paper. The process that produced them stays exactly where it is.",
        options: [
            {
                id: 'finding-both',
                label: 'Clear the list this week, then fix the process that made it',
                consequence:
                    'The twenty-three go on Friday. The same week you get HR to trigger leavers in the ticketing system, with a same-day disable and a monthly reconciliation of the directory against the HR list. The finding closes with a sample and a process behind it.',
                why: 'A finding about a list is a finding about a process. Clearing the list closes the sample. Only the process closes the finding.',
                status: 'Finding: list cleared, trigger built',
                weight: 'sound',
            },
            {
                id: 'finding-policy',
                label: 'Disable the twenty-three and write a paragraph saying leavers are removed within 24 hours',
                consequence:
                    'Next quarter the auditor samples a leaver from June and finds the account live for nine days. A policy with nothing triggering it is a claim, and now there is a second finding about a control that was written and not run.',
                why: 'A paragraph is not a trigger. Nothing in the company changes because a document says it should.',
                status: 'Finding: closed on a list and a sentence',
                weight: 'costly',
            },
            {
                id: 'finding-argue',
                label: 'Argue it down, they were contractors and the risk was low',
                consequence:
                    'The auditor keeps the finding and adds a second one about how management responded to it. That second finding travels into customer questionnaires, where the question is not what happened but how you handled it.',
                why: 'Findings are rarely about the risk. They are about whether the process exists, and arguing the risk is how you prove it does not.',
                status: 'Finding: two findings now',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'joiner',
        kicker: 'Week 1',
        title: 'What access does a new hire get?',
        situation:
            "HR emails IT on Sunday morning with the week's starters. IT gives each one the access of the last person who had that job title, because it is faster than reading a role definition nobody has written.",
        options: [
            {
                id: 'joiner-roles',
                label: 'Four role baselines, an HR ticket to trigger them, exceptions in writing from the manager',
                consequence:
                    'Each role has a defined set of groups, HR raising the ticket is what starts the clock, and anything beyond the baseline is a written request with a name on it. The first month is slower and the first audit sample is boring, which is the goal.',
                why: 'Access control is a provisioning process, not a permission. Start it from a record somebody else already keeps.',
                status: 'Joiners: role baselines, HR-triggered',
                weight: 'sound',
            },
            {
                id: 'joiner-copy',
                label: "Keep copying the last person's access, but log it",
                consequence:
                    'A finance clerk inherits the reporting database rights of the analyst who left, and the log proves the company knew it was doing this. Access creep arrives on day one and the audit finds it in month seven.',
                why: 'Copying the previous holder is how a company accumulates permissions it never decided to give.',
                status: 'Joiners: copied, and logged',
                weight: 'costly',
            },
            {
                id: 'joiner-flat',
                label: 'One baseline for everybody, managers request the rest',
                consequence:
                    'Either everyone gets the shared drive with the salary file, or nobody can do their job and people start sharing logins to get through the week. Both outcomes end up in the same finding, one about excessive access and one about shared credentials.',
                why: 'A baseline that fits everyone is either too wide or too narrow. The role is what makes it precise.',
                status: 'Joiners: one baseline for 400 people',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'mover',
        kicker: 'Week 2',
        title: 'The transfer nobody recorded',
        situation:
            'A support agent moved to finance in September. HR changed her department in the HR system. Nobody changed the access, so in November she can still read support tickets with customer card data, and finance has already given her the payment run.',
        options: [
            {
                id: 'mover-review',
                label: 'A transfer triggers a review: new manager grants, old manager removes, both on one ticket',
                consequence:
                    'The ticket is the record. New access is granted against the new role baseline, old access is removed by the person who gave it, and the reviewer can see the before and after. The audit samples a transfer and finds the whole conversation.',
                why: 'Joiners and leavers have a date. A mover has an intention, and intentions do not get tickets unless you make them.',
                status: 'Movers: one ticket, two managers',
                weight: 'sound',
            },
            {
                id: 'mover-quarterly',
                label: 'Let the quarterly access review catch it',
                consequence:
                    'It catches it sixty days later, if the reviewer reads the department column and remembers who moved. For two months a support agent holds card data and the payment run at the same time, which is the exact combination the finding was about.',
                why: 'A quarterly review is a safety net. It is not a control you design for the thing you already know happens.',
                status: 'Movers: caught late, or not',
                weight: 'costly',
            },
            {
                id: 'mover-manager',
                label: 'Trust the manager to tell IT',
                consequence:
                    'Nobody told IT that the old manager left in May either. The review now compares access against an HR list that is three months out of date, so it approves access for people who moved and misses the ones who went.',
                why: 'A control that depends on someone remembering, on a busy week, in a system nobody owns, is not a control.',
                status: 'Movers: an email that never came',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'leaver',
        kicker: 'Week 3',
        title: 'The contractor whose VPN still worked',
        situation:
            "The finding started with one case. A contractor finished in July, his manager thanked him in a channel, and his VPN account stayed live until the audit in October. HR never knew he existed. He was paid through procurement.",
        options: [
            {
                id: 'leaver-hr',
                label: 'Make HR the single source for joiners and leavers, contractors included, with a nightly reconciliation',
                consequence:
                    'Procurement now has to route contractor starts through HR, and every morning the directory is compared against the HR list. Accounts with no matching person land in a report that IT clears within a day, and the report itself is the evidence.',
                why: 'The leavers that cause findings are the ones HR never knew about. The reconciliation is the control. The ticket is a hope.',
                status: 'Leavers: one list, reconciled nightly',
                weight: 'sound',
            },
            {
                id: 'leaver-ticket',
                label: 'Rely on managers to raise a ticket when someone leaves',
                consequence:
                    'Managers change, forget, or are the ones leaving. The contractor case happens again in October with a different name, and this time the auditor finds it in the follow-up sample.',
                why: 'Asking the person who benefits from the access to be the one who removes it is a design flaw, not a discipline problem.',
                status: 'Leavers: ticket, when someone remembers',
                weight: 'risky',
            },
            {
                id: 'leaver-expiry',
                label: 'Set the account to expire on the contract end date and leave it there',
                consequence:
                    'Half the contracts extend, and the extension is an email to procurement, not to IT. The account expires on the original date, the contractor is locked out mid-shift, procurement asks for it back, and IT starts setting expiry dates to 2099 to stop the calls.',
                why: 'An expiry date is only a control if the thing it depends on cannot change without you.',
                status: 'Leavers: expiry dates nobody maintains',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'privileged',
        kicker: 'Week 4',
        title: 'Five admins, one account',
        situation:
            "The IT team shares one domain admin account. The password lives in a spreadsheet on the file server, which is backed up nightly. Nobody can say who changed the group policy last Tuesday, and Tuesday is when the mail flow rule changed.",
        options: [
            {
                id: 'privileged-named',
                label: 'Named admin accounts, a vault with checkout, and just-in-time elevation for the rest',
                consequence:
                    'Each admin has a separate account for admin work, the vault records who took the password and when, and the two tasks that genuinely need domain admin are elevated for the length of the task. The vault log becomes the evidence for three controls at once.',
                why: 'A shared admin account is a control that exists in the document and nowhere in the log.',
                status: 'Privileged: named, vaulted, time-boxed',
                weight: 'sound',
            },
            {
                id: 'privileged-rotate',
                label: 'Keep the shared account, rotate the password monthly and record the rotation',
                consequence:
                    'The log proves the password changed. It does not say who used it, which is the only question anyone asks after an incident, and the one both the PCI DSS assessor and the SOC 2 auditor will ask in the same week.',
                why: 'Rotation protects the password. It does not make the activity attributable, and attribution is what the finding is about.',
                status: 'Privileged: rotated, still shared',
                weight: 'costly',
            },
            {
                id: 'privileged-standing',
                label: 'Give each admin their own account with permanent domain admin',
                consequence:
                    'Activity is attributable now, on five laptops that browse the web and read email all day. One phished machine and the attacker inherits the domain with a valid, named account that no rule flags.',
                why: 'Attribution without separation is a better log and a worse attack surface.',
                status: 'Privileged: named, standing, on daily laptops',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'review',
        kicker: 'Week 6',
        title: 'The review that gets signed in eleven minutes',
        situation:
            'The quarterly review is a spreadsheet of 400 accounts with an access column, exported from somewhere. It gets signed in eleven minutes by a manager who has 60 other things that day. The auditor has started asking what the reviewer was actually looking at.',
        options: [
            {
                id: 'review-app',
                label: 'Review by application, not by person: the twenty systems that matter, owner by owner, removals as tickets',
                consequence:
                    'Each system owner reviews the people in their system, sees what the role allows, and any removal comes back as a ticket that has to be closed. It takes a week and produces three removals, which is what makes the next review believable.',
                why: 'A review only counts if it removes something. Every quarter with no removals is a quarter where the reviewer approved everything.',
                status: 'Review: by application, three removals',
                weight: 'sound',
            },
            {
                id: 'review-second-signature',
                label: 'Keep the spreadsheet and add a second signature',
                consequence:
                    'Two people now attest to eleven minutes of the same reading. When the auditor asks for one access change that came out of a review, there is none, and a false record is treated far more harshly than a missing one.',
                why: 'A second signature on a review nobody performed is not extra assurance. It is a second person with a problem.',
                status: 'Review: signed twice, read once',
                weight: 'risky',
            },
            {
                id: 'review-tool',
                label: 'Buy the review module, let managers click approve',
                consequence:
                    'Ninety-four percent approved in the first hour, no removals, and a report that proves the review happened without proving anyone read it. The evidence looks modern and answers the same question the spreadsheet answered.',
                why: 'A tool makes a review faster. It cannot make it a review.',
                status: 'Review: automated, 94% approved',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'close',
        kicker: 'Day 60',
        title: 'Closing it, with April already booked',
        situation:
            'The finding closes in nine days. The auditor wants evidence for the whole quarter. The PCI DSS assessor arrives in April and will sample the same controls, with a different set of names on the checklist.',
        options: [
            {
                id: 'close-chain',
                label: 'Close with the chain: reconciliation reports, leaver tickets with times, the vault log, one review with three removals',
                consequence:
                    'Nine days of assembling, and what comes out is a folder that answers the question in the order it gets asked. In April the assessor samples a leaver and a privileged account, finds both, and moves on to something else.',
                why: 'Evidence from one quarter is also the cheapest rehearsal for the next auditor.',
                status: 'Evidence: a chain, not a screenshot',
                weight: 'sound',
            },
            {
                id: 'close-policy',
                label: 'Close with the new policy, the workflow diagram and a screenshot of the tool',
                consequence:
                    'It closes. In April the assessor samples a leaver from January and finds the same gap with a different clause number on it, which is the second time this control has failed in a year.',
                why: 'The same control fails twice when the first fix was documentation.',
                status: 'Evidence: a policy and a diagram',
                weight: 'costly',
            },
            {
                id: 'close-reclassify',
                label: 'Ask for the finding to be reclassified as an observation',
                consequence:
                    'The record keeps the finding and adds a note about how management handled it. The next auditor reads both, and the note is the part they quote back to you.',
                why: 'You can argue the severity of a finding. You cannot argue away the file.',
                status: 'Finding: still there, with a note',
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
            title: 'The finding closes, and the next audit is a sample.',
            body:
                'Sixty days gets you a trigger in HR, a ticket for every move, a vault log with names in it, and one access review that removed three things. The finding closes on evidence. In April the assessor samples the same controls, finds them running, and spends the rest of the visit somewhere else.',
        },
        {
            min: 4,
            title: 'The finding closes. The gap comes back under a different clause.',
            body:
                'The list gets cleared and most of the process gets built, but one of the joins stays loose: the mover nobody told IT about, the review that approved everything, the admin account still shared. The next assessor finds it with a different name on the checklist and a shorter temper.',
        },
        {
            min: 0,
            title: 'It closes on paper and reopens in April.',
            body:
                'The accounts get disabled and the documents get written, and the process that produced twenty-three leavers is untouched. Five months later the same control fails the same way, and this time the report also describes how management responded to the first one.',
        },
    ],
};

const lessons = {
    heading: 'What I would do differently',
    items: [
        'I would find the trigger in another system before writing a word. Access rights management was one of the forty-plus procedures in the BLITZX library, and the ones that survived were the ones that started with something the company already did: HR onboarding, a contract end date, a ticket.',
        'I would fix the privileged account first, because it is the one line that answers three frameworks at once. PCI DSS wants attributable admin access, SOC 2 wants it reviewed, ISO 27001 wants it controlled. One vault with checkout covers all three; three separate documents cover none.',
        'I teach a 160-hour SOC programme, and the first thing a new analyst asks for is admin rights to something, because the queue is slow. Slow provisioning is an access control problem too. The workaround is always a shared login.',
    ],
    note: {
        heading: 'In the real world',
        body:
            'Access control is the cheapest control to pass and the most expensive one to fake. The auditor can read a policy in a minute. They can also ask for one leaver and one removal from a review, which takes the same minute and tells them everything.',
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
