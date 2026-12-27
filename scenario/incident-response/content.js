// One content file. Scenes, options, outcomes and the closing notes live here.
// Everything in it is a hypothetical client plus my own reading of each decision.

const intro = {
    tag: 'GRC scenario',
    title: 'Eleven days, one phished password, 40,000 customers',
    fact: 'Seven decisions',
    lead:
        'A 600-person digital lender in Cairo, 40,000 customers, and a bank partner whose contract has a 72-hour notification clause. On a Tuesday night a customer calls the call centre: someone rang him quoting his loan balance, his national ID and his last payment. You are the GRC lead, and the next seventy-two hours are mostly decisions. Each situation below is how I read it. You decide first, then you see what it costs.',
    how:
        'Pick one option each time. There is no single right answer for every company. At the end you see where the path you took leaves the incident file, and what I would have done differently.',
    reviewNote:
        'A hypothetical client. The reading of each decision is mine, written from the incident handling I teach and the response work inside the ISMS builds I have run.',
};

const scenes = [
    {
        id: 'declare',
        kicker: 'Day 0, 21:40',
        title: 'Is this an incident?',
        situation:
            'The call centre supervisor sends it to the IT on-call as a customer complaint. The details in the call are three things that only exist inside the loan system: the balance, the national ID, the last payment amount. Nobody has touched the support account since Friday.',
        options: [
            {
                id: 'declare-p1',
                label: 'Declare a P1, open the channel, and preserve the evidence before anyone resets anything',
                consequence:
                    'The on-call is told to leave the agent mailbox and the API logs alone, the incident channel opens at 22:10 with a named lead, and by midnight you have the sign-in records for the support account. The customer is called back by someone who knows what to ask.',
                why: 'The first hour decides what you will be able to prove in week six. Preserve before you touch.',
                status: 'Declared: P1, evidence held, lead named',
                weight: 'sound',
            },
            {
                id: 'declare-complaint',
                label: 'Treat it as a complaint, get the agent to change her password and move on',
                consequence:
                    'The password changes at 22:30 and the attacker keeps the session token that was issued on Friday. Nothing is scoped, nothing is written down, and the same access is used again on Thursday from a different address.',
                why: 'A password reset closes one door in a house with the windows open. It also tells the attacker you noticed.',
                status: 'Declared: a complaint and a password reset',
                weight: 'costly',
            },
            {
                id: 'declare-nuke',
                label: 'Reset every account in the company tonight, to be safe',
                consequence:
                    'Four hundred people cannot work in the morning, the session logs that would have shown which documents were read are overwritten, and the attacker is out but nobody can say what he took. The scope conversation restarts from zero on day three.',
                why: 'Containment by demolition is not containment. It is the same incident with no timeline attached.',
                status: 'Declared: everything reset, nothing scoped',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'scope',
        kicker: 'Day 1, 06:00',
        title: 'How many customers?',
        situation:
            'The support console can open any customer record, and it logs the account that opened it, not the person using it. The attacker had the account for eleven days. The bank partner will ask for a number before lunch.',
        options: [
            {
                id: 'scope-timeline',
                label: 'Pull the mailbox, the API logs and the document access logs, and build an eleven-day timeline',
                consequence:
                    'By 09:00 you can name every record opened from the support account, every export, and the two accounts created in the same window. The number is 1,240 customers, and you can show how you got it.',
                why: 'The number is the whole conversation. A number with a method behind it survives, a number from a hunch does not.',
                status: 'Scope: 1,240 customers, timeline built',
                weight: 'sound',
            },
            {
                id: 'scope-one',
                label: 'Go with the one customer who called, notify him and watch',
                consequence:
                    'One letter goes out on Wednesday. Two more customers call on Thursday with the same story, and the bank partner hears about the second one before you do. The scope you published is now the thing you are defending.',
                why: 'A customer finding out before you is the worst possible discovery channel, and it always means there are more.',
                status: 'Scope: one customer, by guess',
                weight: 'risky',
            },
            {
                id: 'scope-wait',
                label: 'Wait for the platform vendor to send their report before acting',
                consequence:
                    'The report arrives on day four with three days of the clock already gone. It covers the platform, not the support console, so it answers a different question and the scope still has to be built by hand.',
                why: 'A vendor report is an input. It is never the investigation, and it never arrives inside your clock.',
                status: 'Scope: waiting on a vendor, day four',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'contain',
        kicker: 'Day 1, 11:00',
        title: 'Do you pull the plug?',
        situation:
            'The attacker still has a working API token and used it forty minutes ago. The lending platform is up, 40,000 customers are using it, and the CEO is asking whether to take it offline.',
        options: [
            {
                id: 'contain-surgical',
                label: 'Revoke the token and the sessions, block the source addresses, and watch for re-entry with new detections',
                consequence:
                    'The attacker is out at 11:25 and the platform stays up. Two rules go into the SIEM that afternoon for the same pattern, and one of them fires on Saturday from a different address, which is how you learn there was a second account.',
                why: 'Contain the access, not the business. Every hour the platform is down costs more than the attacker does.',
                status: 'Containment: token revoked, platform up',
                weight: 'sound',
            },
            {
                id: 'contain-offline',
                label: 'Take the lending platform offline until you are sure',
                consequence:
                    'Forty thousand customers lose access for two days, the outage is reported in the press before any notification goes out, and you still cannot prove the attacker is gone because the logs you needed went down with the platform.',
                why: 'An outage is a second incident with its own clock, and it usually starts before you have the first one scoped.',
                status: 'Containment: platform down, scope unknown',
                weight: 'costly',
            },
            {
                id: 'contain-watch',
                label: 'Leave the access in place and watch what he does next',
                consequence:
                    'You learn his tooling over three days and he exports another 900 records in the same window. The observation is good intelligence and it is also 900 more customers in the notification.',
                why: 'Watching an active intruder is a decision for someone with a full picture and a plan. On day one you have neither.',
                status: 'Containment: watching, still losing records',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'extortion',
        kicker: 'Day 2, 08:15',
        title: 'They want money',
        situation:
            'An email to the support inbox: a sample of 200 customer records attached, 50,000 dollars in a wallet, forty-eight hours, or the rest goes to a data broker and a journalist. The CEO forwards it to you with one line: what do we do.',
        options: [
            {
                id: 'extortion-brief',
                label: 'Bring legal, the CEO and the cyber insurer into one call, do not reply, and plan on the assumption it gets published',
                consequence:
                    'The decision is made with the people who own the money and the liability, in writing, at 09:30. Nobody replies to the email. Customer notification moves forward on the assumption of publication, which turns out to be the right assumption on Friday.',
                why: 'A payment decision is not a security decision. It belongs to the people who own the legal and financial consequence, and it has to be recorded.',
                status: 'Extortion: decision recorded, no reply',
                weight: 'sound',
            },
            {
                id: 'extortion-pay',
                label: 'Pay quietly and get it deleted',
                consequence:
                    'The wallet is funded on Thursday. The records are published anyway on Friday from a copy taken on day one, and the payment is now a fact in the file that the regulator and the insurer both ask about, along with who approved it.',
                why: 'Payment buys a promise from someone whose business is breaking promises, and it leaves a trail that outlives the incident.',
                status: 'Extortion: paid, published anyway',
                weight: 'risky',
            },
            {
                id: 'extortion-ignore',
                label: 'Ignore it and carry on with the investigation',
                consequence:
                    'No decision is recorded, the insurer is never told, and the forty-eight hours pass with nothing prepared. The publication lands on Sunday with no statement, no call centre script and no line for the bank partner.',
                why: 'An extortion email is a decision with a deadline. Doing nothing is a decision, just an unwritten one.',
                status: 'Extortion: ignored, nothing prepared',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'clock',
        kicker: 'Day 2, 16:00',
        title: 'The clock started when?',
        situation:
            'The bank partner contract says notification within 72 hours of discovery. Discovery was Tuesday at 21:40. The scope is 1,240 customers and may grow. The partner relationship manager is a friend of the CEO and has not been called.',
        options: [
            {
                id: 'clock-now',
                label: 'Notify the partner inside the window with what you know, what you do not, and the date you will update',
                consequence:
                    'The call happens on Thursday morning, thirty-eight hours after discovery, with a written summary and a named contact. The partner adds their own monitoring, and the update on Monday is a two-paragraph email because the relationship was handled on day two.',
                why: 'The clock runs from discovery, not from certainty. The notice can carry a range and a date, and it must carry a name.',
                status: 'Notification: partner told inside 38 hours',
                weight: 'sound',
            },
            {
                id: 'clock-wait',
                label: 'Wait until the scope is final so the number is right',
                consequence:
                    'The scope settles on day five, seventy-two hours late. The partner finds out on day three anyway, from a customer who called their fraud line, and the conversation is no longer about the incident but about why they heard it second.',
                why: 'Late and accurate is still late. The contract does not have a clause for a good excuse.',
                status: 'Notification: late, partner heard elsewhere',
                weight: 'risky',
            },
            {
                id: 'clock-all',
                label: 'Notify all 40,000 customers at once, before the scope is settled',
                consequence:
                    'The call centre takes 3,000 calls in a day, most from customers who were never affected. The 1,240 who were get the same letter as everyone else, and the correction two weeks later costs more trust than the breach did.',
                why: 'Over-notifying is not the safe option. It hides the real notice inside a general one and it burns the channel you need later.',
                status: 'Notification: everyone, and therefore nobody',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'comms',
        kicker: 'Day 4, 10:00',
        title: 'What do you tell them?',
        situation:
            'A journalist has emailed asking to confirm a breach. The CEO wants to say there is no evidence that customer data was accessed, because the insurer told him that line would reduce claims. The call centre is working from a script written on Tuesday night.',
        options: [
            {
                id: 'comms-facts',
                label: 'One spokesperson, lines that state what you know, what you do not, and when you will update',
                consequence:
                    'The statement names 1,240 customers, the data involved, what you have done to the access, and the date of the next update. It is less reassuring than the CEO wanted and it is still true next week, which is the only test that matters.',
                why: 'The sentence you cannot repeat a week later becomes the story. Say the true version first and it stays yours.',
                status: 'Comms: one voice, dated facts',
                weight: 'sound',
            },
            {
                id: 'comms-deny',
                label: 'Say there is no evidence customer data was accessed',
                consequence:
                    'You have the access logs showing 1,240 records opened. On Saturday the sample arrives at the journalist and the sentence becomes the headline, with the timeline of who said it and when.',
                why: 'A denial you cannot evidence is worse than the incident. It converts a security failure into a credibility one.',
                status: 'Comms: a denial that does not hold',
                weight: 'risky',
            },
            {
                id: 'comms-silent',
                label: 'Say nothing and let legal handle the journalist',
                consequence:
                    'Legal sends a holding line that evening. The article runs on Monday with the sample, the timeline and one quote from a customer, and the bank partner reads it at breakfast with no statement from you to point at.',
                why: 'Silence is not neutral. It hands the framing to whoever is willing to write first.',
                status: 'Comms: silence, then someone else\'s version',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'review',
        kicker: 'Week 6',
        title: 'What changes because of it?',
        situation:
            'The incident is closed, the notification is out, and the insurer wants a report. The three failures are clear: no MFA on the support console, no alert on bulk document access, and nobody watching outbound sessions on a shared service account. The support agent has been quiet since Tuesday.',
        options: [
            {
                id: 'review-blameless',
                label: 'A blameless review with the timeline, the three failures, an owner and a date for each, fed back into the register',
                consequence:
                    'The report names the control gaps and not the person. MFA on the console lands in six weeks, the bulk-access alert in three, and the three failures go into the risk register and the internal audit programme, so the next audit tests them instead of discovering them.',
                why: 'The review has one job: make the next incident smaller. Blame makes the next one later, because people stop reporting early.',
                status: 'Review: three gaps, three owners, three dates',
                weight: 'sound',
            },
            {
                id: 'review-insurer',
                label: 'Write the report for the insurer and close the file',
                consequence:
                    'The document is accurate and shaped for a claims process. None of the three failures gets an owner, the console still has no MFA in March, and the internal audit finds it as a new finding in an area everyone believed was settled.',
                why: 'A report written for someone outside the company rarely changes anything inside it.',
                status: 'Review: a claims document, no owners',
                weight: 'costly',
            },
            {
                id: 'review-blame',
                label: 'Close it as human error and put the agent on a warning',
                consequence:
                    'The file is tidy and the agent tells nobody the next time she sees something odd. The same phish works on a different agent in April, and this time it runs for three weeks before a customer calls.',
                why: 'Phishing is a design problem. If one click can open 40,000 customer records, the click is not the failure.',
                status: 'Review: human error, nothing changed',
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
            title: 'The incident closes with a timeline you can defend.',
            body:
                'A declared P1 with the evidence held, a scope of 1,240 with the method attached, containment that kept the platform up, a notification inside the window and a review that put three owners and three dates against three failures. The regulator gets a file it can follow. The bank partner stays, and asks you to run the next tabletop.',
        },
        {
            min: 4,
            title: 'It closes. The file has holes the next auditor will find.',
            body:
                'Most of the response works and one join does not: the scope that was guessed, the notification that went out late, the review that went to the insurer and not to the register. The incident ends. The control that caused it is still there in the spring, waiting for the next click.',
        },
        {
            min: 0,
            title: 'The incident becomes a governance finding.',
            body:
                'The response was improvised and the file shows it: no timeline, no recorded decision on the extortion, a notification the partner heard about elsewhere, and a review that blames a person. The breach is now the smaller problem. The report asks who was in charge and what the process was.',
        },
    ],
};

const lessons = {
    heading: 'What I would do differently',
    items: [
        'I would have the runbook written before the alert fires, with names and a clock in it. Incident response was one of the forty-plus procedures in the BLITZX library, and the part that survives a real night is never the steps. It is the phone numbers and the order.',
        'GCIH is where I learned the order: preserve, scope, contain, then talk. The instinct in the room is always to reset everything in the first hour, and it always costs you the timeline you need for the notification.',
        'I teach a 160-hour SOC programme, and in every tabletop the first question a new analyst asks is who to call. That answer has to be on a page before the alert, because nobody reads a procedure at 21:40 on a Tuesday.',
    ],
    note: {
        heading: 'In the real world',
        body:
            'Every incident ends in one of two documents: a review that changes something, or a report written for someone outside the company. The regulator, the customer and the next auditor can all tell which one you wrote, usually in the first two pages.',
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
