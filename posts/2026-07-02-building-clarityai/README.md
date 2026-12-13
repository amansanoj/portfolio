# Building ClarityAI at the USAII Hackathon

My teammate and I built ClarityAI for the USAII Global AI Hackathon in 2026. It was a prototype that took a document and produced a plain-language list of actions to review.

A deadline buried in a notice was the kind of problem we were working with. A useful result would tell the reader what the document asks them to do and let them find the sentence it came from.

## Getting text out of a document

The first step was reading the file. We used `pypdf` to extract embedded text from PDFs and `pytesseract` for optical character recognition on images. The browser sampled PDFs for selectable text and rendered likely scans as images for OCR. The FastAPI backend passed the extracted text to the model to generate a summary and proposed actions. A single PDF can contain both kinds of pages. The distinction matters because the extracted text is what the rest of the system has to work with. If OCR reads a date incorrectly or misses a title that gives a paragraph its context, the generated list can carry that error forward.

## Making the output checkable

The task view let readers open the extracted text and compare it with the proposed actions. The prototype displayed the model’s confidence rating. The Resources view asked readers to acknowledge the limitations before it showed a separate button to open the suggested resource.

The source text gave readers a place to check whether a date or instruction appeared in the document itself. A confidence score alone doesn’t show how likely an action is to be correct.

## Evaluating the output

There are two separate things to check. Did the prototype read the right text, and did it turn that text into the right action? A scan could have the right passage but a misread date. A PDF with perfectly extracted text could still generate an action the passage never asked for. Returning a list of actions says little about either error on its own.

## Hackathon result

Our core judge feedback listed a weighted score of 70 out of 70. We didn’t advance to the final judging panel.

## Sources

- [ClarityAI prototype source](https://github.com/falakme/clarityai/tree/8a6ab9526da75168c1fbf843671cbf3499531049)
- [USAII’s guide to the 2026 Global AI Hackathon](https://www.usaii.org/ai-insights/usaii-unveils-the-official-guide-to-global-ai-hackathon-2026)
- [pypdf’s explanation of text extraction and OCR](https://pypdf.readthedocs.io/en/latest/user/extract-text.html)
- [pytesseract, the Python wrapper for Tesseract OCR](https://github.com/madmaze/pytesseract)
