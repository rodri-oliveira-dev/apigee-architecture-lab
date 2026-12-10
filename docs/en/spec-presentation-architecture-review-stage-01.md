# Specification — presentation architecture review, stage 01/05

**Source of truth:** `presentation/slides.md`. **Branch:** `feature/presentation-architecture-review`. **Audience:** experienced Apigee practitioners. **Duration:** 28 minutes, excluding Q&A.

## Requirements

| ID | Verifiable requirement |
|---|---|
| RF01 | Place a four-topic, 20–30 second agenda between the cover and About the speaker, with brief notes. |
| RF02 | Distinguish Control Plane, Runtime Plane, configuration/deployment, processing, and lifecycle governance without prescribing a universal physical topology. |
| RF03 | Delineate consumer, gateway, identity provider, and backend; keep business rules, persistence, and domain authorization normally with the backend, as contextual guidance. |
| RF04 | Explain endpoint order, internal order, first matching condition, faults, and PostClientFlow after delivery with official sources. |

## Constraints

Preserve the About slide, visual identity, fictitious orders domain, independent bundle progression, and 1,680-second talk. Do not alter example XML, assume an organization's internal standards, teach an introductory course, deploy, or open a PR. Regenerate the Portuguese speaker script from the slides and keep Portuguese and English guides aligned.

## Acceptance evidence

| AC | Expected evidence |
|---|---|
| AC01–02 | Agenda is slide 2, About is slide 3, agenda timing is 20–30 s. |
| AC03–04 | Slides 5–6, notes, diagrams, and architecture cover planes and responsibility boundaries accurately. |
| AC05 | Slide 9 and its diagram cover the execution paths with official references. |
| AC06–08 | Notes, Mermaid, both guides, architecture, and generated script agree on content, numbering, and timing. |
| AC09 | Bundle validation, Python and Node tests, Mermaid, build, and presentation validator pass. |
| AC10 | Chromium inspection of 17 slides, Speaker View, and mobile finds no clipping, broken images, or legibility regression; XML is untouched. |

Official sources: [terminology](https://cloud.google.com/apigee/docs/api-platform/get-started/basic-concepts), [proxy configuration](https://cloud.google.com/apigee/docs/api-platform/reference/api-proxy-configuration-reference), [flows](https://cloud.google.com/apigee/docs/api-platform/fundamentals/what-are-flows), [fault handling](https://cloud.google.com/apigee/docs/api-platform/fundamentals/fault-handling), and [deployment](https://cloud.google.com/apigee/docs/api-platform/deploy/ui-deploy-overview).
