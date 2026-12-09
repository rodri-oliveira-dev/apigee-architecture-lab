# Specification — governance, observability, and deployment, stage 04/05

**Editorial source:** `presentation/slides.md`. **Audience:** developers and architects experienced with Apigee. **Boundary:** declarative lab, with no runtime, executable Terraform, or deployment.

## Requirements and evidence

| ID | Requirement | Evidence |
|---|---|---|
| RF01 | Separate proxy artifact, import, deployment, readiness, and runtime test. | Slide 14 and PT/EN `deployment-lifecycle.md`. |
| RF02 | Make Shared Flow, KVM, and environment dependencies and protected remote state explicit. | Slide 14 notes, deployment guide, and architecture decisions. |
| RF03 | Distinguish traffic, latency, and fault signals and classify policy, target, and backend origins. | Slide 15, PT/EN `architecture.md` operational section, and HTTP scenario guide. |
| RF04 | Distinguish API Monitoring capabilities, operational recommendations, and implemented controls. | Slide 15 disclaims telemetry; documentation claims no measured SLO or configured alert. |
| RF05 | Preserve 28 minutes, limit projected density, and align guides and generated script. | 18 slides; blocks of 5 + 6 + 6 + 5 + 4 + 2 minutes; validator and visual inspection. |

## Decisions and limits

The 18 slides remain. The first nine receive 5 minutes; the intermediate pair 6 minutes; the advanced pair remains at 6 minutes; deployment and operations receive 5 minutes; the demonstration remains at 4 minutes; the conclusion receives 2 minutes. Each slot includes a transition and brief pause. Architectural context in the notes is optional. Exact speaking feasibility needs a timed rehearsal by the presenter.

API Monitoring is a documented platform capability, not an installation in this repository. Threshold, owner, runbook, retention, SLO, and rollback are environment-dependent recommendations. HTTP status alone cannot establish cause, especially because the teaching example groups `JWT.failed` into 401. A deployed revision needs readiness verification after Terraform resource creation. This lab has no Apigee environment or real backend to prove that behavior.

References: [API Monitoring](https://cloud.google.com/apigee/docs/api-monitoring), [Apigee observability](https://cloud.google.com/apigee/docs/api-platform/get-started/understand-apigee-observability), [deployment](https://cloud.google.com/apigee/docs/api-platform/deploy/ui-deploy-overview), [Terraform remote state](https://developer.hashicorp.com/terraform/language/state/remote).
