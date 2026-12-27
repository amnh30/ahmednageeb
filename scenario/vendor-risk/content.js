// One content file. Scenes, options, outcomes and the closing notes live here.
// Everything in it is a hypothetical client plus my own reading of each decision.

const intro = {
    tag: 'GRC scenario',
    title: 'Eight weeks, one critical supplier, no questionnaire',
    fact: 'Seven decisions',
    lead:
        "An insurance company with three hundred suppliers on the payables list and one that matters: the SaaS the claims team runs on, holding health data for 200,000 policyholders. The contract renews in eight weeks. There is no security schedule, no questionnaire was ever sent, and the vendor's answer to due diligence is a link to their SOC 2 report. You are the GRC lead. Each situation below is how I read it. You decide first, then you see what it costs.",
    how:
        'Pick one option each time. There is no single right answer for every company. At the end you see where the path you took leaves the vendor file, and what I would have done differently.',
    reviewNote:
        'A hypothetical client. The reading of each decision is mine, written from the supplier and third party work I do inside ISO 27001, SOC 2 and PCI DSS.',
};

const scenes = [
    {
        id: 'tiering',
        kicker: 'Week 1',
        title: 'Which suppliers are actually critical?',
        situation:
            'Three hundred suppliers, and finance wants them ranked by spend. The call centre on the smallest invoice holds the claims recordings. The stationery supplier has a signed NDA and a questionnaire nobody has read since it arrived.',
        options: [
            {
                id: 'tier-data',
                label: 'Tier by what the supplier touches: data, systems, money, and whether you can operate without them for a week',
                consequence:
                    'Tier one comes out at nine suppliers, and the call centre and the hosting reseller are in it. The stationery supplier falls out with a sentence saying why. Eight weeks is now enough to do a real job on nine.',
                why: 'Spend tells you what a supplier costs. It does not tell you what happens on Monday if they are gone.',
                status: 'Tiering: nine suppliers by data and dependency',
                weight: 'sound',
            },
            {
                id: 'tier-spend',
                label: 'Rank by spend and take the top twenty',
                consequence:
                    'The list is easy to defend in a meeting and wrong. The call centre sits outside it, the hosting reseller sits outside it, and the auditor picks the one you never assessed because that is what auditors do.',
                why: 'The biggest invoice is rarely the biggest exposure. Spend measures the contract, not the data.',
                status: 'Tiering: top twenty by spend',
                weight: 'costly',
            },
            {
                id: 'tier-all',
                label: 'Send the same questionnaire to all three hundred',
                consequence:
                    'Forty come back, none of them from the ones that matter, and the critical vendor answers three questions because there is no reason for them to do more. The programme exists on paper and the tier one supplier is still unassessed in week eight.',
                why: 'Assessing everyone equally is how you assess nobody properly. The tier is the decision that makes the rest possible.',
                status: 'Tiering: none, three hundred questionnaires out',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'questions',
        kicker: 'Week 2',
        title: 'What do you actually ask them?',
        situation:
            "The vendor will not fill a SIG. They have a SOC 2 and a security page with four bullet points. The claims director wants the renewal signed so her team can get on with the quarter.",
        options: [
            {
                id: 'questions-own',
                label: 'Twenty-five questions written from your own control set, each with an evidence ask',
                consequence:
                    'Encryption and key management, admin access, subprocessor list, incident history, the scope and period of the SOC 2, the last penetration test summary, the exit route for your data. It comes back in four days, because it reads like a list of things they already know.',
                why: 'A questionnaire written from your own controls gets answered. A SIG gets a polite refusal and a PDF.',
                status: 'Questions: twenty-five, each with evidence',
                weight: 'sound',
            },
            {
                id: 'questions-sig',
                label: 'Send the full SIG because it is the standard',
                consequence:
                    'Three weeks of silence, then a half-filled form that says see SOC 2 on every question you cared about. Five of your eight weeks are gone and the renewal date has not moved.',
                why: 'The standard questionnaire is standard for the assessor, not for the supplier. Ask for what you can use.',
                status: 'Questions: SIG sent, three weeks lost',
                weight: 'costly',
            },
            {
                id: 'questions-soc2',
                label: 'Accept the SOC 2 and skip the questionnaire',
                consequence:
                    'The report answers for their environment, not for your integration: the SSO setup, the API key sitting in a claims team script, the nightly export to your data warehouse. None of that is in scope and all of it is where a breach would start.',
                why: 'A report describes the service. Your risk lives in the join between the service and your company.',
                status: 'Questions: none, one PDF accepted',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'soc2',
        kicker: 'Week 3',
        title: 'Reading the report properly',
        situation:
            'Sixty pages, twelve months old, three exceptions, four subservice organisations. Everyone else in the company has treated it as a pass mark, and it is filed in three different folders as evidence of due diligence.',
        options: [
            {
                id: 'soc2-read',
                label: 'Read the scope, the period, the exceptions and the subservice organisations, and write one page',
                consequence:
                    'The period ends three months before the renewal, one exception sits in change management, and the subservice list includes a hosting provider nobody in the company has heard of. That page becomes the vendor record, and it is the page the assessor reads.',
                why: 'A SOC 2 report is a description, not a certificate. The useful pages are the exceptions and the subservice organisations, and those are the pages nobody opens.',
                status: 'SOC 2: read, one page written',
                weight: 'sound',
            },
            {
                id: 'soc2-file',
                label: 'File the PDF as evidence of due diligence',
                consequence:
                    'It is evidence that a PDF arrived. The exception in change management is the one your own change process depends on, and the unknown hosting provider is holding the database that has the policyholder records.',
                why: 'A report you did not read is a document you can produce, not a question you answered.',
                status: 'SOC 2: filed, unread',
                weight: 'costly',
            },
            {
                id: 'soc2-bridge',
                label: 'Ask for a bridge letter and treat the gap as covered',
                consequence:
                    'The bridge letter covers the period between the report and today. It says nothing about the exception, and nothing about the hosting provider, who was never in scope. The gap you thought you closed is a date, not a control.',
                why: 'A bridge letter covers time. It does not cover findings, and it never covers what the report excluded.',
                status: 'SOC 2: gap dated, not closed',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'gap',
        kicker: 'Week 4',
        title: 'The gap you cannot fix from your side',
        situation:
            "Their admin console has no MFA. Their answer is that enterprise SSO is on the roadmap for Q3. Your own policy says admin access to systems holding customer data requires MFA, and they hold 200,000 policyholders' health records.",
        options: [
            {
                id: 'gap-compensate',
                label: 'Record it as a vendor risk with compensating controls you can actually see',
                consequence:
                    'IP allowlisting on console access, your own alerting on export volume and unusual query patterns, quarterly review of their admin list, and a contractual commitment with a date attached to it. The risk is real, written, owned and visible, and there is something in place while the roadmap slips.',
                why: 'A vendor gap is not yours to fix. It is yours to record, compensate for and put a date against.',
                status: 'Gap: recorded, compensated, dated',
                weight: 'sound',
            },
            {
                id: 'gap-roadmap',
                label: 'Accept it because the roadmap says Q3',
                consequence:
                    'A roadmap is not a commitment and Q3 slips to Q1. When it does, there is nothing on file saying who accepted the gap, what was done in the meantime, or that anyone above the security team knew about it.',
                why: 'They said Q3 is a sentence. A control is something you can point at while you wait.',
                status: 'Gap: accepted on a roadmap',
                weight: 'costly',
            },
            {
                id: 'gap-escalate',
                label: 'Escalate to the claims director and let the business decide whether to keep the vendor',
                consequence:
                    'The escalation is correct and arrives with no options: no compensating control, no cost of leaving, no date. It comes back as IT saying no to the business, the renewal signs anyway, and the next conversation starts with less trust than this one.',
                why: 'Escalating a risk without options turns a security decision into a turf argument, and the business wins those.',
                status: 'Gap: escalated bare, renewal signed',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'contract',
        kicker: 'Week 5',
        title: 'The contract is the only control you can enforce',
        situation:
            "The renewal is a two-page order form with the vendor's standard terms attached. No security schedule, no breach notification, no right to audit, no deletion obligation when the contract ends. Procurement signs these on a Friday afternoon.",
        options: [
            {
                id: 'contract-schedule',
                label: 'Put a one-page security schedule on the renewal',
                consequence:
                    'Twenty-four hour breach notification, an annual SOC 2 or a right to audit, notice before a new subprocessor, data return and deletion within thirty days of exit, and a clause that survives termination. Procurement has something the vendor wants this week, and nothing after the signature.',
                why: 'The contract is the only control you can enforce on a supplier you do not administer. Everything else is a request.',
                status: 'Contract: one-page security schedule attached',
                weight: 'sound',
            },
            {
                id: 'contract-later',
                label: 'Sign now and negotiate the security terms at the next renewal',
                consequence:
                    'Next renewal is twelve months away and the balance resets to zero, because the service is now embedded in the claims process. The terms you wanted become a change request with a price and a queue.',
                why: 'The week before a renewal is the only week a supplier needs something from you.',
                status: 'Contract: security terms deferred a year',
                weight: 'costly',
            },
            {
                id: 'contract-theirs',
                label: "Rely on the vendor's own terms, which do mention security",
                consequence:
                    'Their terms promise commercially reasonable measures, which is a sentence about their judgement rather than your requirement. It reads well in a negotiation and answers nothing when you need a notification inside a day.',
                why: 'Commercially reasonable is a standard for a courtroom. You need a number and an obligation.',
                status: 'Contract: their terms, their judgement',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'owner',
        kicker: 'Week 6',
        title: 'Who accepts what is left?',
        situation:
            'The claims director owns the relationship and wants the renewal signed. After your schedule and your compensating controls, the residual risk is not zero. Somebody has to accept it, and that person should be able to explain it to a board.',
        options: [
            {
                id: 'owner-business',
                label: 'The claims director accepts, written in the vendor register with what is left and a review date',
                consequence:
                    'The line records the tier, the gap, what was done about it, what remains, the date and the next review. The business owner now has a reason to chase the Q3 commitment that is not a security team chasing a roadmap.',
                why: 'A vendor risk accepted by the security team is a risk the business never agreed to carry.',
                status: 'Owner: claims director, in the vendor register',
                weight: 'sound',
            },
            {
                id: 'owner-procurement',
                label: 'Let procurement own the vendor record, since they own the contract',
                consequence:
                    'The register turns into a contract database with renewal dates and payment terms. The risk sits with people who do not know what data the vendor holds, so nothing gets chased and nothing gets reviewed.',
                why: 'Owning the paper is not owning the consequence. The register has to sit with the person whose work stops.',
                status: 'Owner: procurement, contract fields only',
                weight: 'costly',
            },
            {
                id: 'owner-security',
                label: "Keep it in the security team's risk register and out of the business",
                consequence:
                    'Security accepts a risk it cannot fund, on behalf of a business that never saw it. When the assessor asks who accepted the residual risk on the claims platform, the answer is the GRC lead, and that answer does not survive the next question.',
                why: 'Risk kept inside security is risk the business has decided not to know about. That is not acceptance, it is distance.',
                status: 'Owner: the security team, alone',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'after',
        kicker: 'Week 8',
        title: 'The renewal is signed. What stays behind?',
        situation:
            'It signs on Thursday. Two things are still open: the Q3 MFA commitment with no owner, and an exit plan nobody has written. The assessor arrives in September and will ask what happens if the claims platform is unavailable for a week, or gone.',
        options: [
            {
                id: 'after-record',
                label: 'Leave a one-page vendor record: tier, terms, the open commitment with a date, and an exit plan with a tested export',
                consequence:
                    'The Q3 date has a name against it and a calendar entry, and the exit plan says where the data goes and who has tested the export once. It is the page a successor reads, and the page the assessor asks for before you finish the sentence.',
                why: 'The renewal is the middle of the job. What you leave behind is what the next assessor, and the next person in your seat, will find.',
                status: 'File: one page, one owner, one tested export',
                weight: 'sound',
            },
            {
                id: 'after-close',
                label: 'Close the vendor file at renewal and reopen it next year',
                consequence:
                    'The commitment has no owner and no check. Q3 passes without anyone noticing, and the next renewal starts from a link to a PDF again, with a year of nothing in between.',
                why: 'A commitment with no calendar entry is a good intention recorded in a contract.',
                status: 'File: closed until next year',
                weight: 'costly',
            },
            {
                id: 'after-calendar',
                label: 'Add the vendor to the annual assessment calendar and wait',
                consequence:
                    'A year is longer than the Q3 date, so the thing you were waiting to check passes first. The exit plan never gets written, and the continuity question in September gets answered with the vendor disaster recovery page.',
                why: 'The annual cycle is for stable things. An open commitment and an untested exit plan are not stable.',
                status: 'File: a calendar entry and no exit plan',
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
            title: 'The supplier gets better, and you can prove it.',
            body:
                'Nine suppliers in tier one, twenty-five questions they could answer, a report you actually read, a security schedule on the renewal, and one acceptance signed by the person whose claims process stops if the platform does. The Q3 commitment gets chased in Q3, because it has a name and a date on a page someone reads.',
        },
        {
            min: 4,
            title: 'The renewal signs. The file is thinner than it looks.',
            body:
                'The contract has a schedule and the report has been read, but one join stays open: the tiering that missed the call centre, the acceptance signed by the wrong person, the exit plan that exists only as an intention. It holds until someone asks a question in September that the file cannot answer.',
        },
        {
            min: 0,
            title: 'The vendor is unchanged and the risk is recorded as accepted by nobody.',
            body:
                'Eight weeks produce a PDF in a folder and a renewal with their terms on it. The gap is still there, now documented in a way that shows the company knew about it and did not act. The assessor reads that as the difference between a supplier problem and a governance one.',
        },
    ],
};

const lessons = {
    heading: 'What I would do differently',
    items: [
        'I would spend the first day on the tier, not on the questionnaire. Vendor work fails at the sorting stage, because the list is always sorted by spend and the exposure never is.',
        'I would get the contract in the room early. Supply chain security was one of the forty-plus procedures in the BLITZX library, and the version that worked was the one procurement owned, because it happened at renewal, in the only week the supplier needed something from us.',
        'At DDG, SOC 2 and PCI DSS both come down to the same question about a supplier: what did you require, and what did you check. The report is what they say about themselves. The contract is what you can hold them to.',
    ],
    note: {
        heading: 'In the real world',
        body:
            'Most companies have a supplier list and a folder of PDFs. The difference between that and a vendor risk programme is four columns: the tier, the requirement, the acceptance and the date. One of them has to carry a signature from someone outside security.',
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
