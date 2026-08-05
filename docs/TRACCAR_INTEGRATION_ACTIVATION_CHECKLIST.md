# Traccar integration activation checklist

Live Fleet2/Traccar integration must not resume until every applicable item below is satisfied.

Status values: `NOT PROVIDED` | `PROVIDED` | `VERIFIED` | `NOT APPLICABLE`

Installation-specific items default to **NOT PROVIDED** unless the repository already contains authoritative, non-secret evidence.

| # | Prerequisite | Status | Notes |
| --- | --- | --- | --- |
| 1 | Confirmed non-production Fleet2/Traccar base URL | NOT PROVIDED | Must be explicitly staging/test, not production |
| 2 | Written confirmation that the environment is approved for integration testing | NOT PROVIDED | Named authorisation artefact required |
| 3 | Authorised read-only account or token | NOT PROVIDED | Store outside git; never in chat commits |
| 4 | Named person or role authorising access | NOT PROVIDED | |
| 5 | Authentication method | NOT PROVIDED | Session, token, Basic, OAuth/SSO — as actually used |
| 6 | Installed Traccar version | NOT PROVIDED | From running system metadata, not OpenAPI master alone |
| 7 | Fleet2 product/version and relationship to Traccar | NOT PROVIDED | Skin, façade, fork, or other — verified |
| 8 | Organisation or tenant scope | NOT PROVIDED | |
| 9 | One approved test device | NOT PROVIDED | |
| 10 | Intended JapakGIS vehicle mapping | NOT PROVIDED | |
| 11 | Confirmation that the test device contains no sensitive customer data | NOT PROVIDED | |
| 12 | Browser-direct versus backend-for-frontend decision | NOT PROVIDED | |
| 13 | CORS and cookie implications | NOT PROVIDED | |
| 14 | WebSocket access decision | NOT PROVIDED | |
| 15 | Rate-limit information, if applicable | NOT PROVIDED | Or NOT APPLICABLE when confirmed absent |
| 16 | Secret-storage location | NOT PROVIDED | `.env.local` / GitHub `traccar-staging` / host secret manager |
| 17 | Credential rotation owner | NOT PROVIDED | |
| 18 | Revocation procedure | NOT PROVIDED | |
| 19 | Staging rollback procedure | NOT PROVIDED | |
| 20 | Confirmation that CI will not contact staging | NOT PROVIDED | Ordinary CI must stay offline |
| 21 | Confirmation that production writes and device commands remain prohibited | NOT PROVIDED | |

## Acceptance rule

Activation may begin only when every row is `PROVIDED`, `VERIFIED`, or `NOT APPLICABLE`, and a dedicated **Traccar Activation Phase** PR records the evidence without embedding secrets.
