# Reporting an Authorization Bug in the CBSE PVR Portal

While checking my exam application in the CBSE PVR portal, I found that my signed-in session could receive another student’s record. I stopped testing and reported it.

## The missing permission check

The portal recognized my session, but the response included personal and exam information that my account wasn’t entitled to see. That’s an insecure direct object reference, or IDOR. An application that serves individual records needs to check the caller’s permission to access each record.

I saw information from one other student’s record. I didn’t establish how many records were accessible or whether anyone else had encountered the issue.

## Reporting the issue

I reported the finding to CBSE’s IT Directorate, then sent it to CERT-In on May 20, 2026. CERT-In asked for a recording, registered the report and said it was working with the relevant authority.

I later checked the same behavior and told CERT-In that the portal now refused the access I had reported.

A useful authorization test for this kind of system checks both sides of the permission rule. The owner should be able to read their own record, and another signed-in account should be refused access. [OWASP’s guidance on object-level access checks](https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html) describes how to restrict record lookups to the objects the caller is allowed to access.
