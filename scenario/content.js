// One content file. Scenes, options, outcomes and the closing notes live here.
// Everything in it is a hypothetical client plus my own reading of each decision.

const intro = {
    tag: 'GRC scenario',
    title: 'Six months, one IT person, no risk register',
    fact: 'Seven decisions',
    lead:
        'A 40-person fintech has promised its bank partner ISO 27001 by June. You are the GRC lead they hired in January: one IT admin, no risk owner, no asset register. Each situation below is how I read the room. You decide first, then you see what it costs.',
    how:
        'Pick one option each time. There is no single right answer for every company. At the end you see where the path you took leaves the build, and what I would have done differently.',
    reviewNote: 'A hypothetical client. The reading of each decision is mine, written from the ISO 27001 builds I have run.',
};

const scenes = [
    {
        id: 'scope',
        kicker: 'Week 1',
        title: 'What exactly are you certifying?',
        situation:
            'The bank partner that wants the certificate is also the customer. The CEO has already told them June. Nobody has counted the offices, and the last person who asked about laptops was the insurance broker.',
        options: [
            {
                id: 'scope-all',
                label: 'Everything the company touches',
                consequence:
                    'Three offices, every laptop, forty vendors. You need evidence for all of it in five months. The first month goes on an office in Alexandria with four people and one printer, and the audit still finds gaps in the places nobody works.',
                why: 'A wide scope is not a safer scope. It moves the gaps somewhere you cannot see them.',
                status: 'Scope: everything, and nobody can evidence it',
                weight: 'risky',
            },
            {
                id: 'scope-core',
                label: 'The product, the people who run it, and the vendors that touch customer money',
                consequence:
                    'One page, signed by the CEO, naming the platform, engineering and support, and the payment and hosting providers. Everything left outside it has a sentence saying why. Five months of work fits into five months.',
                why: 'Scope is a decision, not a discovery. I write it in week one and re-read it every month.',
                status: 'Scope: one page, signed by the CEO',
                weight: 'sound',
            },
            {
                id: 'scope-evidence',
                label: 'Whatever IT can produce evidence for by May',
                consequence:
                    'The scope shrinks to the systems with tidy documentation, which are not the ones the bank asked about. The certificate arrives with a scope statement the customer reads twice.',
                why: 'Letting the evidence choose the scope means the hard systems never get looked at.',
                status: 'Scope: written backwards from the paperwork',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'owners',
        kicker: 'Week 2',
        title: 'Who accepts the risk?',
        situation:
            'The risk register needs a name on every line. The IT admin offers to put his on all of them, because he is the one who will do the work anyway.',
        options: [
            {
                id: 'owners-it',
                label: 'Put IT on everything',
                consequence:
                    'Every accepted risk is now accepted by the person with the least authority to accept it. When the bank asks who signed off the residual risk on the payments API, the answer is a system administrator. Findings stop with him.',
                why: 'Risk accepted below the level that can fund the fix is not acceptance, it is a note.',
                status: 'Owners: one name, no authority',
                weight: 'risky',
            },
            {
                id: 'owners-exec',
                label: 'A named owner per domain, and the CEO signs the top risks',
                consequence:
                    'The CTO owns the platform, the CFO owns finance systems, the COO owns people and premises. Acceptance happens where the budget is. The first week is slower and every week after is faster.',
                why: 'My first ask in a build is not a tool. It is a name per domain, and one of them has to be able to approve a budget.',
                status: 'Owners: named per domain, CEO on the top risks',
                weight: 'sound',
            },
            {
                id: 'owners-later',
                label: 'Leave owners blank until the assessment is finished',
                consequence:
                    'A register without owners is a list. The assessment produces sixty risks nobody has agreed to, and the treatment plan waits for a meeting that keeps getting moved.',
                why: 'The assessment will not be finished. The names are what make it finishable.',
                status: 'Owners: to be decided later',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'assets',
        kicker: 'Weeks 2 to 3',
        title: 'Where does the asset register come from?',
        situation:
            'There is no asset register. Nobody can say how many laptops exist, and the person who knew left in October.',
        options: [
            {
                id: 'assets-rebuild',
                label: 'Rebuild it from what the company already pays for',
                consequence:
                    'Cloud billing, SaaS invoices, the HR list, laptop serials from the reseller. Two days gives you most of the estate with a name against each line, and the gaps show themselves while you build it.',
                why: 'The company has already bought every asset. The invoices are a better register than a workshop.',
                status: 'Assets: rebuilt from billing and HR in two days',
                weight: 'sound',
            },
            {
                id: 'assets-tool',
                label: 'Buy a GRC tool and start from its template',
                consequence:
                    'Three weeks of configuration before the first asset is listed, and the tool decides what you are able to see. The register becomes a project with a vendor and a renewal date.',
                why: 'A tool is a way to hold the register, not a way to build one.',
                status: 'Assets: still being configured',
                weight: 'costly',
            },
            {
                id: 'assets-skip',
                label: 'Skip it, the auditor cares about policies',
                consequence:
                    'Without assets you cannot scope the risk assessment, cannot justify the statement of applicability, and cannot answer where customer data lives. Every document written afterwards has the same hole in it.',
                why: 'Assets are the first thing I would fix. Everything else points back at them.',
                status: 'Assets: none',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'assessment',
        kicker: 'Weeks 4 to 6',
        title: 'How do you score the risk?',
        situation:
            'Four owners, sixty risks, one spreadsheet. Somebody has to decide what a 4 means before the first workshop starts.',
        options: [
            {
                id: 'assessment-criteria',
                label: 'Write the criteria first, then workshop each owner',
                consequence:
                    'Anchors written down before anyone scores: likely means once a quarter, major means customer data exposed. Owners score their own domain, disagreements are recorded instead of averaged. The auditor gets a method, not a set of numbers.',
                why: 'Scores without criteria are opinions with decimal places.',
                status: 'Assessment: written criteria, owners scoring their own domain',
                weight: 'sound',
            },
            {
                id: 'assessment-copy',
                label: "Take a consultancy's register and adjust the scores",
                consequence:
                    'The numbers look right and mean nothing. The first question in the audit is how you arrived at 12, and the honest answer is that someone copied it.',
                why: 'Borrowed scores survive the meeting and fail the sample.',
                status: 'Assessment: borrowed numbers',
                weight: 'costly',
            },
            {
                id: 'assessment-selfreport',
                label: 'Send the spreadsheet out and let teams self-report',
                consequence:
                    'Four scales, four definitions of impact, and the top risks belong to the loudest team. Six months later nothing in the register can be defended.',
                why: 'A register is only worth what its worst-defined line is worth.',
                status: 'Assessment: four scales, no method',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'soa',
        kicker: 'Weeks 8 to 10',
        title: 'Ninety-three controls. Which ones apply?',
        situation:
            'Annex A has 93 controls. The statement of applicability has to say which you are doing, which you are not, and why not.',
        options: [
            {
                id: 'soa-all',
                label: 'Mark all 93 applicable, to be safe',
                consequence:
                    'You now owe evidence for 93 controls, including ones the business has no use for. Half of them turn into findings, and the auditor spends the week on the ones you ticked without reading.',
                why: 'Every control you claim is a control you have to run.',
                status: 'SoA: all 93 claimed',
                weight: 'risky',
            },
            {
                id: 'soa-justified',
                label: 'Include what the risk assessment demands, exclude the rest with a reason',
                consequence:
                    'Around a dozen exclusions, each with a sentence an auditor can read and agree with, and a compensating control where it matters. The document explains the business instead of hiding it.',
                why: 'A justified exclusion is stronger than a claim you cannot evidence.',
                status: 'SoA: risk-led, exclusions justified',
                weight: 'sound',
            },
            {
                id: 'soa-copy',
                label: 'Copy the statement from a similar-sized company',
                consequence:
                    'It describes their infrastructure, their suppliers, their risks. You spend the pre-audit week rewriting it, which is the week you had set aside for the internal audit.',
                why: 'The SoA is the one document that has to be true about this company.',
                status: 'SoA: borrowed, being rewritten',
                weight: 'costly',
            },
        ],
    },
    {
        id: 'policies',
        kicker: 'Weeks 10 to 14',
        title: 'Twenty policies and forty procedures',
        situation:
            'The team is 40 people who have never read a policy. The certification auditor will ask an engineer what the access control policy says, and then ask for the record that proves it ran.',
        options: [
            {
                id: 'policies-short',
                label: 'Short policies with one owner each, and procedures for the processes that run',
                consequence:
                    'Twenty-odd policies that fit on two pages, each with a name and a review date, and procedures where the work actually happens: joiners, leavers, changes, backups, incidents. The auditor samples the process and finds the record.',
                why: 'Policies say what is decided. Procedures produce the record. The audit mostly asks for the record.',
                status: 'Policies: short, owned, with procedures underneath',
                weight: 'sound',
            },
            {
                id: 'policies-template',
                label: 'Adopt a template pack and put the logo on it',
                consequence:
                    'Three hundred pages written for a company with its own data centre. Nobody reads them. The auditor asks for evidence they were communicated and reviewed, and the answer is that they were uploaded to a folder.',
                why: 'A policy nobody has read is a document, not a control.',
                status: 'Policies: a template pack in a folder',
                weight: 'costly',
            },
            {
                id: 'policies-later',
                label: 'Write the policies now, the procedures after certification',
                consequence:
                    'The auditor does not audit the policy text, it audits what the procedure produced. Without the records, the policies are a claim about a company that has not been asked to do anything yet.',
                why: 'Procedures are where a policy becomes evidence.',
                status: 'Policies: written, procedures owed',
                weight: 'risky',
            },
        ],
    },
    {
        id: 'audit',
        kicker: 'Week 22',
        title: 'Four weeks to the certification audit',
        situation:
            'The internal audit has not happened. The management review is a calendar entry. The certification body arrives in four weeks, and the bank partner has started asking for a date.',
        options: [
            {
                id: 'audit-real',
                label: 'Run the internal audit now, on real samples, and let it find things',
                consequence:
                    'Fifteen nonconformities, twelve closed before the certification audit, three accepted with a reason and a date. The certification audit finds two minor ones and closes them. You pass, and you know exactly where you are thin.',
                why: 'An internal audit that finds nothing is a wasted audit. It is also the one an auditor trusts least.',
                status: 'Internal audit: run, findings closed',
                weight: 'sound',
            },
            {
                id: 'audit-desk',
                label: 'Do a desk review, no findings, go straight to certification',
                consequence:
                    'An internal audit with nothing in it tells the auditor the audit did not happen. They sample harder, in the areas you skipped, and they are not in a hurry.',
                why: 'The findings you do not write down do not go away. They move into the certification audit.',
                status: 'Internal audit: desk review, no findings',
                weight: 'risky',
            },
            {
                id: 'audit-skip',
                label: 'Skip it, the certification body audits anyway',
                consequence:
                    'Two major nonconformities in the opening meeting. Certification is deferred by a quarter, and the bank partner hears about it from their own team before you call them.',
                why: 'The internal audit is a requirement, and it is also the only rehearsal you get.',
                status: 'Internal audit: skipped',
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
            title: 'Certified in six months, and it holds.',
            body:
                'The certificate lands in June and the first surveillance audit is routine, because the work was built in the order an auditor reads it. The scope statement still describes the business, the register still has names on it, and the exclusions still have reasons.',
        },
        {
            min: 4,
            title: 'Certified in six months, with a hard year one.',
            body:
                'You get the certificate. Year one goes on the things written quickly: owners who never signed, a statement of applicability that needs rewriting, procedures the team follows in practice but never recorded.',
        },
        {
            min: 0,
            title: 'You get a certificate, and the surveillance audit is where it comes apart.',
            body:
                'The certification audit passes on the strength of the documents. Twelve months later the surveillance audit samples those documents against what people actually do, and the gap is the size of the shortcuts.',
        },
    ],
};

const lessons = {
    heading: 'What I would do differently',
    items: [
        'I would spend week one on scope and owners, not on a tool. Every build I have seen slip, slipped there.',
        'At BLITZX I led the full ISO/IEC 27001:2022 ISMS build: statement of applicability, risk treatment plan, internal audit programme, twenty-odd policies and forty-plus procedures. With six months and one IT admin I would write half as much and spend the rest of the time on the two things an auditor actually tests: owners who sign, and records that exist.',
        'At DDG I work across ISO 27001, SOC 2, PCI DSS and NIST CSF, and the rule is the same in all of them: the control that is written and not run is the one that fails.',
    ],
    note: {
        heading: 'In the real world',
        body:
            'Six months is possible for a 40-person company when the scope is small and the CEO shows up. It is not possible when the certificate is the goal and the system is the deliverable. The certification body can only audit what you show them. Your customer audits what you do.',
    },
};


// One place to edit every word on the page.
window.GRC_SCENARIO = {
    siteHome: 'https://amnh30.github.io/ahmednageeb/',
    intro,
    scenes,
    outcome,
    lessons
};
