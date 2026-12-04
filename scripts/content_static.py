SECTIONS = [
    ("01", "1", "Purpose", "S17 §1 · G3 §1", [
        "The baseline policy states why government IT security rules exist.",
        "Read it before the control catalogue so later sections have a purpose.",
        "This hub paraphrases. The PDF wording is the authority.",
    ]),
    ("02", "2", "Scope", "S17 §2 · G3 §2", [
        "Applicability covers B/D staff and the vendors, contractors, and consultants who provide IT services.",
        "The document stack runs from the Security Regulations to S17, to G3, to practice guides, to local B/D policy.",
        "Ordinary (Tier 1) systems take the mandatory baseline. Tier 2 and Tier 3 also take Appendix C.",
        "Local policy may be stricter. It does not weaken a Shall.",
    ]),
    ("03", "3", "Normative references", "S17 §3 · G3 §3", [
        "These are the other documents the policy relies on.",
        "Use the official list in the PDF. Do not treat this hub as that list.",
    ]),
    ("04", "4", "Definitions and conventions", "S17 §4 · G3 §4", [
        "Tier 1 is the ordinary related set of hardware and software handling information.",
        "Tier 2 is crucial to government or society, where failure would have a serious impact or could cause public turmoil or catastrophe.",
        "Tier 3 is a Tier 2 system directly related to an essential service, where disruption could seriously harm the economy, livelihood, or public safety.",
        "Shall is mandatory. Should means implement whenever possible. May is a desirable best practice.",
    ]),
    ("05", "5", "Organisation", "S17 §5 · G3 §5", [
        "Central bodies include the ISMC, ITSWG, GIRO, and GovCERT.HK.",
        "In a B/D, know the DITSO, the steering committee, the Departmental Security Officer, the ISIRT Commander, and the IT security management unit.",
        "Other roles: security administrators, information owners, LAN/system administrators, application teams, and users.",
        "App C for Tier 3: a steering committee shall exist, and at least one security-unit member holds a recognised certification.",
    ]),
    ("06", "6", "Core security principles", "S17 §6 · G3 §6", [
        "Objectives are confidentiality, integrity, and availability.",
        "Work is risk-based. Someone owns each risk and accepts what remains after treatment.",
        "Security-by-design puts requirements into the life cycle early.",
        "Also plan to prevent, detect, respond, and recover; protect information in processing, transit, and storage; treat external systems as insecure; build resilience where the system is crucial; keep acts auditable; and improve continuously.",
    ]),
    ("07", "7", "Management responsibilities", "S17 §7 · G3 §7", [
        "Name roles, segregate duties, and budget for security.",
        "Classified protection means every system, including shared services, gets a tier and controls to match.",
        "Judge criticality with defence and safety, financial effect, government image, and interdependency, plus scope, severity, and downtime tolerance.",
        "App C for Tier 3: use the risk framework and keep risk registers.",
    ]),
    ("08", "8", "IT security policies", "S17 §8 · G3 §8", [
        "Each B/D has a departmental policy aligned with S17 and G3.",
        "Review it periodically and tell users where it is.",
        "G3 Appendix A is a sample of end-user instructions, not your B/D’s issued policy.",
    ]),
    ("09", "9", "Human resource security", "S17 §9 · G3 §9", [
        "Joiners learn their duties. Persons changing jobs or leaving lose access that no longer fits.",
        "Training and awareness are part of employment, not a poster.",
        "App C for Tier 3: a structured training programme, including vendors where feasible, or a contract that makes them train their own staff.",
    ]),
    ("10", "10", "Asset management", "S17 §10 · G3 §10", [
        "Know the assets, who owns them, and how information about systems is protected.",
        "Classify and label. Return assets when the person leaves.",
        "Control media and erase information before disposal or reuse.",
    ]),
    ("11", "11", "Access control", "S17 §11 · G3 §11", [
        "Start from least privilege.",
        "Manage user access, special privileges, and removal. Persons have duties for their own credentials.",
        "Cover application access, mobile and remote access, and IoT at the depth your role needs.",
        "App C for Tier 2 (and therefore Tier 3): independent privileged-account checks at least every six months, administrative procedures where technology cannot limit privileged data access, a strong password policy, and MFA for interactive privileged logon where feasible.",
    ]),
    ("12", "12", "Cryptography", "S17 §12 · G3 §12", [
        "Use cryptography when classification or the channel requires it.",
        "Think about data in transit and at rest.",
        "Unprotected wireless is a common weak point when classified information moves.",
    ]),
    ("13", "13", "Physical and environmental security", "S17 §13 · G3 §13", [
        "Secure areas and equipment controls reduce theft, peeking, and casual misuse.",
        "Clear desk and clear screen are part of this, not a separate hobby.",
    ]),
    ("14", "14", "Operations security", "S17 §14 · G3 §14", [
        "Procedures, malware protection, backup, logging, the operational environment, vulnerabilities, and threat management.",
        "App C for Tier 2: off-site backup, a capacity plan, an end-of-support plan at least six months ahead, and timely patching with DITSO visibility if a fix slips past a month.",
        "App C for Tier 3 adds 24×7 monitoring of a SIEM class.",
    ]),
    ("15", "15", "Communications security", "S17 §15 · G3 §15", [
        "Network security management: segmentation, gateways, wireless, Internet-facing systems.",
        "Information transfer: classified material, email, and external parties use the allowed channel and markings.",
    ]),
    ("16", "16", "System acquisition, development and maintenance", "S17 §16 · G3 §16", [
        "Security requirements, a secure build environment, change control, and test-data protection.",
        "App C for Tier 2: shift-left and a pre-production security risk assessment that checks design-review follow-ups; harden before production and keep that build as the baseline.",
    ]),
    ("17", "17", "Outsourcing security", "S17 §17 · G3 §17", [
        "Providers who can reach government systems or data are inside the security problem.",
        "Monitor and review the service. Know where data is hosted.",
        "Cloud computing splits responsibility. Write down what remains yours.",
    ]),
    ("18", "18", "Security incident management", "S17 §18 · G3 §18", [
        "Report when you are reasonably aware of harm. Do not wait to be certain.",
        "The departmental ISIRT phones GIRO Standing Office within 60 minutes and sends the preliminary form within 48 hours. Confirm the current text before you quote it.",
        "Only the ISIRT Commander authorises sharing outside the handling team.",
        "Keep a response plan, test it, log actions, and keep two 7×24 contact points.",
        "Some cases also follow General Circular No. 6/2024 toward the Director of Bureau. Use the circular, not this page, for that path.",
        "A personal-data breach also uses the PCPD notification route.",
    ]),
    ("19", "19", "Continuity", "S17 §19 · G3 §19", [
        "IT contingency and disaster recovery support business continuity.",
        "Plans are documented and tested, including a return to the primary site.",
        "App C for Tier 2: documented, tested IT contingency tied to the business continuity plan.",
        "App C for Tier 3: resilience for essential services, tested so failover works.",
    ]),
    ("20", "20", "Compliance", "S17 §20 · G3 §20", [
        "Identify legal, regulatory, and contractual duties, including personal data.",
        "Security risk assessments, audits, and technical reviews show whether controls work.",
        "App C for Tier 2: vulnerability scans at least yearly and before production or major change; penetration testing inside the security risk assessment; Internet-facing Tier 2 tested at least yearly.",
        "App C for Tier 3: an annual security risk assessment with scanning, an independent accredited penetration test, and configuration and source review, endorsed by the DITSO.",
        "Appendix D is the submission route for Tier 2 and Tier 3. Your B/D owner files it. This hub does not.",
    ]),
]

CHEATS = [
    {
        "id": "P-CHEAT-MOD",
        "file": "cheatsheets/modality.html",
        "title": "Shall, Should, May, and the reading flow",
        "source": "S17 §4.2 · G3 §4.2 · G3 §2.3",
        "blocks": [
            {"type": "table", "headers": ["Word", "Meaning", "What you do"], "rows": [
                ["Shall", "Mandatory requirement. Must do.", "Adhere to these lines. They are not optional."],
                ["Should", "Best practice. Implement whenever possible.", "Do it unless you document with a reason."],
                ["May", "Desirable best practice.", "Use it when it helps."],
            ]},
            {"type": "h2", "text": "Reading flow"},
            {"type": "flow", "steps": [
                (
                    "Security Regulations [RESTRICTED]",
                    "Authorised by Security Bureau. Provide directives on what documents, material and information need to be classified and to ensure that they are given an adequate level of protection in relation to the conduct of government business.",
                ),
                (
                    "Baseline IT security policy (S17) : the what",
                    "A top-level directive statement that sets the minimum standards of a security specification for all B/Ds. It states what aspects are of paramount importance to a B/D. Thus, the Baseline IT Security Policy can be treated as basic rules which shall be observed as mandatory while there can still be other desirable measures to enhance security.",
                ),
                (
                    "IT Security Guidelines (G3) : the how",
                    "Elaborates on the policy requirements and sets the implementation standard on the security requirements specified in the Baseline IT Security Policy. B/Ds shall comply with the IT Security Guidelines for effective implementation of the security requirements.",
                ),
                (
                    "Appendix C of G3 : tighten controls",
                    "For Tier 2 and Tier 3 systems.",
                ),
                ("Departmental IT Policies, Procedures and Guidelines", ""),
                (
                    "Practice guides",
                    "Provide guidance notes on specific security areas to help B/Ds address and mitigate risks brought by emerging technologies and security threats.",
                ),
            ]},
        ],
    },
    {
        "id": "P-CHEAT-CIA",
        "file": "cheatsheets/cia.html",
        "title": "CIA, risk, and security-by-design",
        "source": "S17 §6 · G3 §6",
        "blocks": [
            {"type": "p", "text": "Write one sentence for each objective on a system you actually use."},
            {"type": "table", "headers": ["Objective", "In plain words", "A question to ask"], "rows": [
                ["Confidentiality", "Only authorised persons and systems can learn the information.", "Who can read this, and who just did?"],
                ["Integrity", "Only authorised persons and systems can change it.", "Who can alter a record, and would we notice?"],
                ["Availability", "Authorised users can use the system when they need it.", "What happens if it is down for an hour, a day, a week?"],
            ]},
            {"type": "h2", "text": "Risk-based"},
            {"type": "ul", "items": [
                "Assess impact and likelihood. Treat the risk. Someone owns what remains.",
                "Criticality looks at harm to persons and order, money, government image, and knock-on effects between systems.",
                "The tier follows that judgement. You propose. The Information Owner or DITSO unit confirms Tier 2 or Tier 3.",
            ]},
            {"type": "h2", "text": "Security-by-design"},
            {"type": "p", "text": "Put security requirements into every phase of the life cycle. Late testing is not a substitute for an early requirement."},
            {"type": "h2", "text": "Other principle names to recognise"},
            {"type": "ul", "items": [
                "Prevent, detect, respond, recover.",
                "Protect information while it is processed, in transit, and in storage.",
                "Assume an external system is insecure until you have a reason not to.",
                "Resilience for crucial systems.",
                "Auditability and accountability.",
                "Continual improvement.",
            ]},
        ],
    },
    {
        "id": "P-CHEAT-TIER",
        "file": "cheatsheets/tier.html",
        "title": "Tier 1, 2, and 3",
        "source": "G3 §4.1 · G3 §7.2 · Appendix B · Appendix C",
        "blocks": [
            {"type": "table", "headers": ["Tier", "Plain sense", "Appendix C"], "rows": [
                ["1", "An ordinary information system: hardware and software that collect, process, store, communicate, or dispose of information.", "Baseline S17/G3. No Appendix C."],
                ["2", "Crucial to government or society. Failure or disruption would seriously affect operations, or could cause public turmoil or catastrophe.", "All Tier 2 Appendix C controls."],
                ["3", "A Tier 2 system directly related to an essential service, where disruption could seriously harm the economy, people’s livelihood, or public safety.", "Every Tier 2 App C control, plus the Tier 3-only rows."],
            ]},
            {"type": "h2", "text": "When you propose a tier"},
            {"type": "ul", "items": [
                "Look at data classification and what a disruption would do.",
                "Include defence and safety, financial effect, government image, and interdependency.",
                "Also look at how many persons are hit, how bad it is, and how long you can be down.",
                "G3 Appendix B is guidance for the assessment. It is not a self-service stamp.",
                "Do not self-finalise Tier 2 or Tier 3.",
            ]},
            {"type": "callout", "text": "Trigger for Appendix C: Tier 2 or Tier 3. Inheritance: Tier 3 includes Tier 2. Verify the row in the official Appendix C before you brief management."},
        ],
    },
    {
        "id": "P-CHEAT-IR",
        "file": "cheatsheets/incident.html",
        "title": "Incident report path",
        "source": "S17 §18 · G3 §18 · General Circular No. 6/2024",
        "blocks": [
            {"type": "p", "text": "Use your departmental procedure first. These reminders match G3 §18.1 as a learning aid. Check the current PDF and circular before you quote a clock time in a real event."},
            {"type": "h2", "text": "What"},
            {"type": "p", "text": "An information security incident is an event you are reasonably sure has harmed confidentiality, integrity, or availability, or has compromised operations. You do not need a finished investigation to report."},
            {"type": "h2", "text": "Who, in order"},
            {"type": "ol", "items": [
                "You, as soon as you see it: line manager and the departmental ISIRT contact named in the reporting procedure. Use the after-hours number if the office is shut.",
                "Departmental ISIRT: phone GIRO Standing Office within 60 minutes of becoming aware, then send the preliminary reporting form within 48 hours.",
                "ISIRT Commander: the person who may share, or authorise sharing, outside the handling team.",
                "If critical e-government services, significant implications, or media interest are involved, share scope, impact, containment, and the line-to-take with GIRO Standing Office as those facts exist.",
                "If the case also goes to the Police, the PCPD, or the media, tell GIRO Standing Office.",
                "Where General Circular No. 6/2024 applies, the project person-in-charge or the DITSO reports to the Director of Bureau on that circular’s timetable, and the full report goes on to DPO. Follow the circular’s own site.",
                "A personal-data breach is also reported to the PCPD through their data-breach notification route.",
            ]},
            {"type": "h2", "text": "After the dust settles"},
            {"type": "ul", "items": [
                "A post-incident report should reach GIRO Standing Office no later than one week after resolution. Longer investigations use interim reports.",
                "Log events, actions, persons, and external correspondence.",
                "The practice guide for information security incident handling lives on ITG InfoStation. This hub does not host it.",
            ]},
            {"type": "callout", "text": "A drill uses fake data and is labelled a drill. Do not invent a live incident to finish a walkthrough."},
        ],
    },
    {
        "id": "P-CHEAT-PRIV",
        "file": "cheatsheets/privileged.html",
        "title": "Privileged accounts and patch timing",
        "source": "G3 §11 · G3 §14 · Appendix C §11 and §14",
        "blocks": [
            {"type": "p", "text": "One production system. One page. Fill the blanks in pencil or in your own note. Do not paste passwords here."},
            {"type": "h2", "text": "Privileged accounts"},
            {"type": "ul", "items": [
                "System name and tier proposal (confirmed tier, if you have it).",
                "Inventory: account, purpose, named holder, where the password or key is held, last review date.",
                "Least privilege still applies. Shared admin accounts need a written reason and a control.",
                "Strong password policy. For Tier 2/3, MFA on interactive privileged logon where it is feasible.",
                "If technology cannot limit what a privileged account can read, use an administrative procedure such as split knowledge or a sealed envelope held by someone else.",
                "Independent check of privileged use at least every six months for Tier 2 and Tier 3.",
            ]},
            {"type": "h2", "text": "Patch and end of support"},
            {"type": "ul", "items": [
                "Known vulnerabilities are fixed as soon as possible, typically within a month of the patch.",
                "If you cannot, document the risk view and tell the DITSO: why, the risk, and the schedule. Update monthly until it is done.",
                "End of support: a migration plan at least six months before the date, and the security measures in place by that date.",
                "Tier 3 also needs 24×7 monitoring of a SIEM class. That is not a patch substitute.",
            ]},
            {"type": "callout", "text": "Artefacts to keep for yourself: the inventory, the last independent-review date, open patch exceptions, and end-of-support dates. This page does not store them."},
        ],
    },
    {
        "id": "P-CHEAT-SDLC",
        "file": "cheatsheets/sdlc.html",
        "title": "Nine-stage security checklist",
        "source": "S17 §7 · S17 §16 · S17 §17 · S17 §14 · S17 §18 · S17 §20 · S17 §10",
        "blocks": [
            {"type": "p", "text": "One line per stage. Open the stage pack for the checklist. Shall first. Appendix C if the system is Tier 2 or Tier 3."},
            {"type": "table", "headers": ["Stage", "Ask this first"], "rows": [
                ["01 Project initiation", "Who owns it, what information, what tier intent?"],
                ["02 Design", "Where do access, cryptography, and logging live?"],
                ["03 Procurement", "What does the supplier still owe, in the contract?"],
                ["04 Build/Implementation", "Does the build match the design, without shared admin passwords?"],
                ["05 Testing", "Does a Shall fail a test, including the negative case?"],
                ["06 Go-live", "Are open Shall gaps owned, and is the incident route known?"],
                ["07 Operations", "Are backup, patch, access review, and reporting actually running?"],
                ["08 Change", "Does this change reopen requirements, tier, or assessment?"],
                ["09 Decommissioning", "Are access, media, and supplier copies closed?"],
            ]},
            {"type": "callout", "text": "Not every word of S17 and G3. Deep-read the Shall line for the stage you are in, then the same-numbered G3 section."},
        ],
    },
]

WALKS = [
    {
        "id": "P-WALK-R1",
        "file": "walkthroughs/role-1.html",
        "role": "1",
        "title": "Elevated end user — report-path tabletop",
        "alt": "Alternative: a joiner or leaver checklist for an elevated account. List the account, the approver, the day access starts or stops, and where the ticket lives. Do not perform a real removal unless it is your authorised work.",
        "source": "G3 §18 · G3 §11 · G3 §9",
        "steps": [
            {"title": "Label it a drill", "text": "Pick a plausible story, such as a colleague opening a suspicious message. Write DRILL on the note. Do not use a real person’s mail or a live attachment.", "keep": "A one-line scenario.", "defer": "Shall: do not turn a drill into a real incident report."},
            {"title": "Write the facts you would report", "text": "What happened, when, which system, and whether classified information or personal data might be involved. Unknown is an acceptable answer.", "keep": "A five-line fact note.", "defer": ""},
            {"title": "Name who you would call", "text": "From the reporting procedure, name the line manager, the ISIRT contact, and the after-hours number. If you do not know one, that is a gap to fill with your unit, not to invent.", "keep": "The names, or a list of blanks.", "defer": ""},
            {"title": "Walk the departmental steps on paper", "text": "Follow the published local procedure. Remember G3 §18: report once harm is reasonably apparent. The ISIRT’s clock toward GIRO is theirs to run.", "keep": "The step list from the local procedure.", "defer": "Shall: use the real path for a real event."},
            {"title": "Note who may speak outside the team", "text": "Sharing beyond the handlers is for the ISIRT Commander to authorise. Your drill note should say you would not post details in a wide chat.", "keep": "One sentence on sharing.", "defer": ""},
            {"title": "List the artefacts a real event would keep", "text": "Timeline, who was told, form or ticket reference, and what was preserved. For the drill, keep only the informal note.", "keep": "The informal drill note.", "defer": "Should: a personal copy. Do not build a second official record."},
            {"title": "Separate Shall from Should", "text": "Reporting and preserving evidence as the procedure requires are Shall. Extra tidy-ups you postpone are Should, with a reason.", "keep": "Two short lists.", "defer": "Record any Should you defer, and why."},
            {"title": "Flag the tier question", "text": "If the story touched a system that might be Tier 2 or 3, mark App C for a later read. Do not declare the tier yourself.", "keep": "A question for the Information Owner.", "defer": ""},
        ],
    },
    {
        "id": "P-WALK-R2",
        "file": "walkthroughs/role-2.html",
        "role": "2",
        "title": "System / LAN administrator — privileged access, request to review",
        "alt": "Alternative: one host’s patch or vulnerability item. Record the advisory, the decision, the date, and whether DITSO must be told if it will pass a month.",
        "source": "G3 §11 · Appendix C §11 and §14",
        "steps": [
            {"title": "Name one production system", "text": "Write the system name and the tier if it has already been confirmed. If not, write “tier not confirmed”.", "keep": "System name.", "defer": ""},
            {"title": "Describe the privilege", "text": "What is requested, for whom, and why a lesser right is not enough.", "keep": "The request text.", "defer": "Shall: least privilege."},
            {"title": "Check password and MFA expectations", "text": "Note the strong-password rule. If the system is Tier 2 or 3, note MFA for interactive privileged logon where feasible.", "keep": "A yes/no on MFA, with the reason if it is not feasible.", "defer": ""},
            {"title": "Name the approver", "text": "Who grants, who is informed, and where the ticket will live. Do not grant anything as part of this learning note.", "keep": "Approver and ticket location.", "defer": ""},
            {"title": "Decide drill or real work", "text": "If this is not an authorised live request, mark the walkthrough “tabletop — not executed”. Execute a grant only when it is your real job and you are allowed to.", "keep": "The tabletop or the real ticket number.", "defer": ""},
            {"title": "Diary the independent check", "text": "For Tier 2/3, an independent party reviews privileged use at least every six months. Put the next date in your own calendar.", "keep": "Next review date.", "defer": "App C Shall when the tier is 2 or 3."},
            {"title": "Gather artefacts", "text": "Request, approval, ticket, and review date. No passwords in the note.", "keep": "Those four pointers.", "defer": ""},
            {"title": "Note a deferral", "text": "If a Should item waits (for example a nicer inventory tool), write why and a date to revisit.", "keep": "The deferral line.", "defer": ""},
        ],
    },
    {
        "id": "P-WALK-R3",
        "file": "walkthroughs/role-3.html",
        "role": "3",
        "title": "Application developer — requirement, design note, test",
        "alt": "Alternative: a test-data check. Where did the data come from, is it anonymised, who can read the test store, and when is it deleted?",
        "source": "G3 §16 · Appendix C §16",
        "steps": [
            {"title": "Pick one change", "text": "A small feature you know. If you use a real backlog item, do not paste secrets or personal data into the note.", "keep": "Change name.", "defer": ""},
            {"title": "Write one security requirement", "text": "Tie it to confidentiality, integrity, or availability. “Make it secure” is not a requirement.", "keep": "The requirement sentence.", "defer": "Shall: security-by-design."},
            {"title": "Add a design note", "text": "Where the control lives: authentication, authorisation, session, cryptography, or logging. One paragraph.", "keep": "The design note.", "defer": ""},
            {"title": "Write a test", "text": "A test that fails if the requirement is absent. Include the negative case, such as a user who should not see the record.", "keep": "The test case.", "defer": ""},
            {"title": "Say where secrets go", "text": "Name the secret store. State that the value is not in source.", "keep": "The store name.", "defer": ""},
            {"title": "Test data", "text": "State whether the test uses production-like data and how it is protected or anonymised.", "keep": "One line on test data.", "defer": "Shall when the data is production-like."},
            {"title": "Tier 2/3 extras", "text": "If the system might be Tier 2 or 3, note shift-left, the pre-production security risk assessment checking design-review follow-ups, and hardening as the production baseline.", "keep": "A question for the assessment owner.", "defer": "App C Shall once the tier is confirmed."},
            {"title": "Hand-off", "text": "What operations need from you: log events, and who patches the libraries.", "keep": "Two bullets for operations.", "defer": ""},
        ],
    },
    {
        "id": "P-WALK-R4",
        "file": "walkthroughs/role-4.html",
        "role": "4",
        "title": "IT security administrator / unit — privileged-account review sample",
        "alt": "Alternative: an alert drill. Pick a past benign alert or a vendor advisory. Triage it on paper: what it might mean, who you would call, and what you would not do (do not probe systems you do not run).",
        "source": "G3 §5.3.1 · G3 §11 · Appendix C §11",
        "steps": [
            {"title": "Choose a sample of accounts", "text": "Five privileged accounts on one system, or fewer if that is all there are. Use identifiers your policy allows in a working note.", "keep": "The sample list.", "defer": ""},
            {"title": "Check the purpose", "text": "Each account still has a job. Orphaned and shared accounts are findings.", "keep": "A column: keep, change, or remove.", "defer": "Shall: least privilege."},
            {"title": "Check independence", "text": "For Tier 2/3 the reviewer is not the person whose use is under review. Say who the independent party is.", "keep": "Reviewer name or role.", "defer": "App C Shall at least every six months."},
            {"title": "Look at log integrity", "text": "Could the account holder edit the log of their own use? If yes, that is a finding.", "keep": "Yes/no and the control.", "defer": ""},
            {"title": "MFA and passwords", "text": "Interactive privileged logon: is MFA there where feasible? Is the strong-password policy actually enforced?", "keep": "Two yes/no answers.", "defer": ""},
            {"title": "Joiner-mover-leaver spot check", "text": "Pick one recent leaver. Was privileged access removed?", "keep": "The example, with no extra personal data.", "defer": ""},
            {"title": "Write findings as gaps", "text": "Control, evidence, gap, owner, due. Use the gap template if you want a table.", "keep": "The gap rows.", "defer": ""},
            {"title": "Do not collapse roles", "text": "If the same person is both security admin and system admin, record that against the Should on segregation. Do not “fix” it by sharing a password.", "keep": "The segregation note.", "defer": "Should: separate the seats whenever possible."},
        ],
    },
    {
        "id": "P-WALK-R5",
        "file": "walkthroughs/role-5.html",
        "role": "5",
        "title": "Management support — one-page management brief",
        "alt": "There is no technical alternate. If you need a drill, ask the unit to walk you through one red item on their status view.",
        "source": "G3 §5.2 · §7 · §20 · Appendix C",
        "steps": [
            {"title": "State the audience", "text": "Steering committee, directorate, or DITSO. One audience only.", "keep": "Audience line.", "defer": ""},
            {"title": "Draft the tier inventory", "text": "System, proposed or confirmed tier, owner. Mark unconfirmed tiers as proposals.", "keep": "The inventory table.", "defer": "Shall: do not self-finalise Tier 2 or 3."},
            {"title": "Name three residual risks", "text": "Each risk has likelihood, severity, and the mitigation already in train. Stop at three.", "keep": "Three rows.", "defer": ""},
            {"title": "App C red / amber / green", "text": "For confirmed Tier 2/3 systems, ask the unit for a status on privileged review, patch exceptions, backup, and the latest security risk assessment. You are not collecting packet captures.", "keep": "The status the unit gives you.", "defer": ""},
            {"title": "One decision", "text": "The paper asks for one decision: fund or fix the top residual risk. Say what “done” means.", "keep": "The decision sentence.", "defer": ""},
            {"title": "Assurance dates", "text": "Next security risk assessment, audit, or Appendix D submission. The owner’s dates, not guesses.", "keep": "The dates.", "defer": ""},
            {"title": "Training and committee", "text": "If any system is Tier 3: is the steering committee meeting, and is there a certified security-unit member? Those are App C Shall items.", "keep": "Yes, no, or unknown.", "defer": ""},
            {"title": "Keep the paper unofficial until it is issued", "text": "This walkthrough produces a learning draft. It becomes a management paper only through your B/D’s own route.", "keep": "The draft, marked draft.", "defer": ""},
        ],
    },
    {
        "id": "P-WALK-SDLC",
        "file": "walkthroughs/sdlc-secure.html",
        "role": "",
        "title": "Secure life-cycle walkthrough",
        "alt": "If you are not on a project this month, walk an old change that already shipped and mark it as a retrospective.",
        "source": "S17 §16 · G3 §16 · S17 §7 · S17 §20",
        "steps": [
            {"title": "Name one change", "text": "A small change you know. If you use a real backlog item, keep secrets and personal data out of the note.", "keep": "Change name.", "defer": ""},
            {"title": "Mark the stage", "text": "Say which of the nine stages you are actually in. Do not start at go-live if you are still in design.", "keep": "The stage name.", "defer": ""},
            {"title": "Write one Shall requirement", "text": "Tie it to confidentiality, integrity, or service availability. “Make it secure” is not a requirement.", "keep": "The requirement sentence.", "defer": "Shall: security-by-design."},
            {"title": "Name the owner and the tier state", "text": "Information owner, and whether the tier is confirmed or only a proposal. Do not finalise the tier yourself.", "keep": "Owner and tier state.", "defer": ""},
            {"title": "Add the test", "text": "A test that fails if the requirement is missing, including someone who should not see the record.", "keep": "The test case.", "defer": ""},
            {"title": "Supplier line", "text": "If a supplier is involved, one sentence on what they own and what the B/D still owns.", "keep": "The split.", "defer": "Skip only when no supplier is in the path. Say so."},
            {"title": "Appendix C question", "text": "If the tier might be 2 or 3, write the Appendix C question you will ask. Do not answer it from memory.", "keep": "The question.", "defer": "App C once the tier is confirmed. Tier 3 inherits Tier 2."},
            {"title": "Hand the note to the stage pack", "text": "Open the matching SDLC pack and tick only what you actually did. The tick stays in this browser.", "keep": "The pack name.", "defer": ""},
        ],
    },
]

# Exact control wording from G3 v10.2 Appendix C (Digital Policy Office, April 2025).
# Letter labels and sentence text follow the official appendix; “—” means no App C row for that tier.
MATRIX = [
    {
        "section": "5",
        "area": "Government Organisation Structure on Information Security (Section 5)",
        "t2": "—",
        "t3": (
            "a) For B/Ds with Tier 3 information systems, an information security steering committee with the participation of senior management and DITSO shall be set up to ensure adequate resources and attention are devoted to information security. There shall be regular meetings for the information security steering committee. The outcome of the discussion for the committee, including management directive on information security related issues, shall be properly documented to facilitate follow-up actions. The committee’s structure and roles and responsibilities shall also be documented.\n\n"
            "b) For B/Ds with Tier 3 information systems, at least one of the members of the IT security management unit shall possess at least one of the industry-recognised IT security certifications (e.g. CISA, CISSP, CISP, etc.)."
        ),
    },
    {
        "section": "7",
        "area": "Management Responsibilities (Section 7)",
        "t2": "—",
        "t3": (
            "a) For B/Ds with Tier 3 information systems, the B/Ds shall adopt the IT security risk management framework specified in Section 7.2 (c). B/Ds shall maintain risk registers for their Tier 3 information systems. The risk registers shall at least document the IT security risks being identified, the likelihood and severity of the occurrence, the risk mitigation measures and monitoring required."
        ),
    },
    {
        "section": "9",
        "area": "Human Resource Security (Section 9)",
        "t2": "—",
        "t3": (
            "a) For B/Ds with Tier 3 information systems, the B/Ds shall formulate an IT security training programme to enable the provision of targeted and structured IT security awareness activities to their staff. The training programme shall also ensure that all personnel involved in the support and operation of Tier 3 information systems, including vendors, contractors and service providers, are familiar with the IT security requirements and the prevailing IT security threats, impacts and mitigation measures. In case it is infeasible to formulate or provide training programmes for vendors, contractors or service providers, B/Ds shall impose contractual obligations on those parties to provide relevant IT security training to their staff."
        ),
    },
    {
        "section": "11",
        "area": "Access Control (Section 11)",
        "t2": (
            "a) Regular check/audit by an independent party on the usages of privileged accounts shall be conducted at least once every six months to ensure the use of these accounts is for legitimate purposes.\n\n"
            "b) Administrative procedures shall be adopted to manage the access (e.g. obtaining passwords from a sealed envelope kept by another designated person, login by two staff members using split password) if there is no technical solution to limit the access to data in the systems and applications through privileged accounts.\n\n"
            "c) The strong password policy as specified Section 11.4(b) shall be enforced. In addition, if any information system, when compromised, could affect the security of Tier 2 information systems (e.g. an information system sharing the same network segment with a Tier 2 information system or specific machines which are allowed to perform administrative functions on Tier 2 information systems), the strong password policy shall also be enforced.\n\n"
            "d) Multi-factor authentication shall be implemented for any interactive logon to privileged accounts of Tier 2 information systems where technically feasible."
        ),
        "t3": "—",
    },
    {
        "section": "14",
        "area": "Operations Security (Section 14)",
        "t2": (
            "a) Local and off-site backups shall be maintained. Off-site data backup shall be stored at a secure and safe location remote from the site of the equipment.\n\n"
            "b) A capacity management plan shall be in place and documented.\n\n"
            "c) To mitigate the impact of end-of-support issues of software, a migration plan shall be in place at least six months before the end-of-support date, and the associated security measures shall be in place no later than the end-of-support date.\n\n"
            "d) All known vulnerabilities shall be fixed as soon as possible, typically within a month after the release of security patches. B/Ds shall perform risk assessments to determine the vulnerability mitigation approach and schedule by considering the potential impact and the possibility of the vulnerabilities being exploited. The risk assessment results shall be properly documented. If the vulnerabilities cannot be mitigated within one month, B/Ds shall inform their DITSOs of the rationale, the associated risks, and the mitigation approach and schedule to enhance the visibility of the vulnerability mitigation status. B/Ds shall also provide monthly interim updates to DITSOs regarding the mitigation status of the vulnerabilities until they are mitigated."
        ),
        "t3": (
            "e) For B/Ds with Tier 3 information systems, the B/Ds shall establish information security monitoring processes which includes 24 x 7 information security surveillance. The information security monitoring processes allows B/Ds to consolidate data from multiple sources (e.g. firewalls, IDS/IPS, EDR/NDR solutions), providing a holistic view of the security landscape and enabling a more rapid and effective response to potential security events. In addition, the security monitoring processes shall facilitate monitoring of the activities in the network and systems and provide continuous threat detection, monitoring, and incident response capabilities, which include the utilisation of security information and event management (SIEM) tools to aid in comprehensively analysing and correlating security event data from multiple sources."
        ),
    },
    {
        "section": "16",
        "area": "System Acquisition, Development and Maintenance (Section 16)",
        "t2": (
            "a) Security shift-left approach, including secure coding practices and conducting of security reviews as specified in Section 16.1(a) in the system design stage shall be adopted. The pre-production security risk assessment shall verify the follow-up actions of the security review to ensure necessary security measures and controls are implemented in the system properly before production rollout.\n\n"
            "b) System hardening shall be performed before production rollout, and the system hardened shall then be used as a baseline for any further changes."
        ),
        "t3": "—",
    },
    {
        "section": "19",
        "area": "IT Security Aspects of Business Continuity Management (Section 19)",
        "t2": (
            "a) An IT contingency plan shall be developed to enable sustained execution of Tier 2 information systems in the event of a disastrous disruption (e.g. fire, natural disasters such as floods) or emergency situation (e.g. terrorism, mass demonstrations or bomb threats requiring the evacuation of a site). Plans for disaster recovery shall be fully documented, regularly tested and tied in with the business continuity plan."
        ),
        "t3": (
            "b) Sufficient resilience shall be implemented to prevent disruption of the essential services provisioned. The resilience shall be tested regularly to ensure the component failover works as intended."
        ),
    },
    {
        "section": "20",
        "area": "Compliance (Section 20)",
        "t2": (
            "a) Vulnerability scanning shall be conducted for Tier 2 information systems at least once a year, before production rollout and prior to the major enhancements and changes associated with those information systems.\n\n"
            "b) Penetration testing shall be included in the respective security risk assessment exercises for all Tier 2 information systems. For Internet-facing Tier 2 information systems, B/Ds shall ensure penetration testing is conducted at least once a year."
        ),
        "t3": (
            "c) Security risk assessments shall be conducted for Tier 3 information systems at least annually, before production rollout and prior to the major enhancements and changes associated with those information systems. The security risk assessments shall include vulnerability scanning, penetration testing, configuration reviews and source code reviews. The penetration testing included in the security risk assessment shall be conducted by an independent service provider having professional accreditations or certifications (e.g., Certified Information Security Professional - Penetration Test Engineer (CISP-PTE), CREST Certified Web Applications Tester (CCT APP), GIAC Penetration Tester Certification (GPEN), Offensive Security Certified Professional (OSCP)). Upon the completion of security risk assessments, the security risk assessments reports, including the risk registers of the systems, the corresponding vulnerability scanning reports, penetration testing reports, and rectification plans for vulnerabilities, shall be endorsed by DITSO."
        ),
    },
]
