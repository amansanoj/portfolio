# Reporting an Authorization Vulnerability in the CBSE PVR Portal

On May 20, 2026, while checking my examination application on the Central Board of Secondary Education’s (CBSE) post-result services portal, I discovered an authorization vulnerability that exposed another student's personal information.

I reported the vulnerability to CBSE and the Indian Computer Emergency Response Team (CERT-In). By May 22, I could no longer reproduce the unauthorized access. On May 26, CERT-In communicated the concerned organization's confirmation that the vulnerability had been fixed.

I received formal recognition from CERT-In for the responsible disclosure on June 2, 2026.

## Background

CBSE declared its Class XII examination results on May 13, 2026. That year's examinations introduced On-Screen Marking (OSM) for Class XII, replacing conventional answer book evaluation with a digital process.

Following the announcement of results, CBSE provided students with facilities to obtain scanned copies of their evaluated answer books and request verification or re-evaluation.

Applications for scanned answer books opened on May 19, according to [contemporary reporting by Press Trust of India](https://www.tribuneindia.com/news/india/cbse-extends-class-12-scanned-answer-book-application-date-to-may-23/).

I discovered the vulnerability the following day.

## The authorization vulnerability

While using the PVR portal with my own candidate account, I discovered that the application returned another student's personal information without my account having permission to access that record.

The exposed information included:

- Full name
- Mobile number
- Email address
- Residential address

The vulnerability was an Insecure Direct Object Reference (IDOR), a form of broken access control in which an application fails to enforce authorization over individual records.

The server recognized my authenticated session, but it did not adequately enforce the boundary between my account and another student's information.

**Authentication establishes who a user is. Authorization establishes what that user is permitted to access.**

The portal was enforcing the former without adequately enforcing the latter for the affected operation.

## Security and privacy implications

Educational platforms hold information about students who have limited control over how their personal data is collected, stored and protected. This includes information belonging to minors.

The combination of names, contact details and residential addresses is particularly sensitive. Unauthorized access to such information could facilitate targeted phishing, impersonation, harassment and other privacy violations.

The scale of CBSE's post-result services provides further context.

According to a CBSE status bulletin [reported by Press Trust of India](https://education.economictimes.indiatimes.com/news/school-education/over-8-98-lakh-answer-books-furnished-digitally-in-class-12th-post-result-process-cbse/131340142), by May 26, 2026:

- 404,319 student applications had been received.
- 1,131,961 scanned answer books had been requested.
- 898,214 answer books had been furnished digitally.

These figures establish the scale of the post-result services, not the extent of the vulnerability.

I confirmed unauthorized access to another student's record. I did not establish the total number of accessible records, the duration of the exposure or whether anyone else had previously exploited the vulnerability.

## Reporting the vulnerability

I initially sent a technical vulnerability report to CBSE's IT Directorate and Controller of Examinations.

I also posted a public alert requesting attention to the issue without publishing the technical reproduction details.

Given the sensitivity of the information involved, I escalated the report to CERT-In, India's national computer emergency response team operating under the Ministry of Electronics and Information Technology.

CERT-In responded on May 20, requesting timestamped video evidence to support its investigation. I submitted the requested evidence that evening.

On May 21, CERT-In registered the incident and informed me that it was coordinating with the concerned authority.

## Disclosure timeline

The following chronology is based on my original correspondence with CERT-In.

| Date | Event |
|---|---|
| 20 May 2026 | Vulnerability reported to CBSE and CERT-In. |
| 20 May 2026 | CERT-In requested timestamped evidence. |
| 20 May 2026 | Requested video evidence submitted. |
| 21 May 2026 | Incident registered and coordination initiated by CERT-In. |
| 22 May 2026 | Independently verified that the reported unauthorized access was no longer possible. |
| 26 May 2026 | CERT-In communicated the concerned organization's confirmation of the fix and requested independent verification. |
| 26 May 2026 | Repeated the verification and confirmed the remediation to CERT-In. |
| 2 June 2026 | Received formal appreciation from CERT-In. |

## Remediation and verification

On May 22, I checked whether the behavior described in my original report was still present. The previously observed unauthorized access was no longer possible.

I communicated this finding to CERT-In.

On May 26, CERT-In provided an additional update:

> With reference to trailing mail, the concerned organization has confirmed that, the reported vulnerability is fixed.
>
> You are requested to verify at your end and confirm.

I independently verified the fix again and submitted my confirmation that day.

This established both the organization's reported remediation and my independent verification of the previously vulnerable behavior.

I did not have access to CBSE's internal source code, deployment records or security logs. The exact implementation changes and any historical exposure therefore remain unknown to me.

## Recognition from CERT-In

On June 2, 2026, I received a PGP-signed email of appreciation from CERT-In's Responsible Vulnerability Disclosure Coordination Team.

The correspondence stated:

> This email is written in appreciation and recognition of your efforts for bringing our attention to the "Indirect Object Reference (IDOR) vulnerability" in one of the Indian website on 20.05.2026.

The team also acknowledged the role of responsible security researchers in identifying vulnerabilities and supporting their subsequent remediation.

In a further response, CERT-In thanked me for confirming the vulnerability fix and confirmed that the appreciation email had been issued in recognition of my report.

The disclosure was handled through CERT-In's vulnerability coordination process, with the affected organization given the opportunity to investigate and remediate the reported issue.

## The wider examination infrastructure

My disclosure occurred during a period of considerable scrutiny of CBSE's digital examination and post-result infrastructure.

On May 24, the Ministry of Education [announced the involvement of technical experts from IIT Madras and IIT Kanpur](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2264774) to assist CBSE with technical challenges affecting its post-result services.

Their responsibilities included reviewing infrastructure reliability, authentication, user access and payment systems.

On May 28, the Union Education Minister [chaired a high-level review at CBSE headquarters](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2266366) concerning Class XII evaluation and post-result processes.

These developments provide context for the importance of secure and reliable examination infrastructure.

My finding specifically concerned unauthorized access to student records through the PVR portal. It was distinct from the concerns surrounding the On-Screen Marking system. I have no evidence that my disclosure initiated the subsequent government reviews.

## Preventing object-level authorization failures

Applications handling private records must enforce authorization on the server whenever protected information is accessed.

A valid session should never, by itself, grant access to every record an application manages.

Authorization should be enforced consistently across the application, with regression tests covering both permitted and prohibited access. Such tests should form part of development and release validation rather than being limited to the login process.

[OWASP's IDOR prevention guidance](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) explains the importance of enforcing permissions on individual objects.

For systems managing educational records, these checks protect information that students are required to entrust to institutions. Their effectiveness is fundamental to the privacy of the people those systems serve.

## References

- [CBSE examination circulars and post-result notices](https://www.cbse.gov.in/cbsenew/Examination_Circular.html)
- [CBSE's May 26 post-result statistics, reported by PTI](https://education.economictimes.indiatimes.com/news/school-education/over-8-98-lakh-answer-books-furnished-digitally-in-class-12th-post-result-process-cbse/131340142)
- [Ministry of Education announcement, May 24, 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2264774)
- [Ministry of Education review meeting, May 28, 2026](https://www.pib.gov.in/PressReleasePage.aspx?PRID=2266366)
- [CERT-In Responsible Vulnerability Disclosure and Coordination Policy](https://www.cert-in.org.in/RVDCP.jsp)
- [OWASP Insecure Direct Object Reference Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html)

The disclosure chronology and recognition are documented in my original correspondence with CERT-In.

---

Originally published on May 22, 2026. Subsequently expanded to include remediation confirmation, formal recognition and additional historical context. Technical reproduction details and student information have been withheld.
