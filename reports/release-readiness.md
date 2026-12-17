# Field Index release candidate · 17 December 2026

**Application:** bb3696/personal-profile · **Branch:** feature/travel-atlases (local) · **Original parent:** d7ec1593b67ccc613ec76f0afddd7f0272215949.

## What changed
The two travel projects now share a recognizable Field Index imprint, but not a template. National Parks opens on a credited Yosemite photo, then links a continental/territorial map to a searchable dossier, region/state filters, editable passport and editorial contact sheet. Fifty States makes a Census-based map the primary object, with visible hatching, a distinct selected outline, a small-state key, linked region progress, a full named place index and an offline PNG poster. Homepage and Projects have individually illustrated entrance links. Sources, build-time assets, persistence and presentation are separated. No additional application runtime package, API key, account or backend was introduced.

**Records:** 32 original park marks retained. The source had 38 jurisdiction entries, of which one is the federal district; the new count is **37 of 50 states (74%) + DC**. Modern park catalog **64**, with Chiricahua added as an unvisited destination; no existing date, city, route, photo ownership or visit was inferred. Fresh browsers see Tony’s published preview without writing it; existing browser logs take precedence, including a stored empty state list. Inspecting a location never records a visit.

## Measured release results

Final, compressed root-domain static build, served locally in a clean real Chromium 143.0.7499.0. Lighthouse 13.9.0 lab measurements; desktop preset and default simulated mobile; one final measured pass per route/profile. These are not production field metrics or guarantees.

| Route | Profile | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---|---:|---:|---:|---:|---:|---:|
| /parks | Desktop | 100 | 100 | 100 | 100 | 0.55 s | 0 |
| /parks | Mobile | 94 | 100 | 100 | 100 | 2.75 s | 0 |
| /usmap | Desktop | 100 | 100 | 100 | 100 | 0.50 s | 0 |
| /usmap | Mobile | 92 | 100 | 100 | 100 | 2.44 s | 0 |

The intermediate Parks mobile run scored 88, with a 3.5 s LCP and a 143 kB image on the test phone. The route-specific static document now preloads the correct responsive hero (22.5 kB for the same profile) plus critical route assets. An original route-loader/footer flicker was eliminated. In staging, serve the emitted route documents and compressed text assets; a generic HTML fallback or uncompressed server will not reproduce these results.

- No test script existed at the original revision. The new CI-compatible Node suite passed **17/17**: catalog membership, geo provenance, boundary checksum, source licensing, data representation, explicit DC handling, territorial marker isolation, filters, metadata and cover size.
- ESLint and both production builds passed: custom domain at /, GitHub Pages at /personal-profile/. On a plain directory-index server without any SPA rewrite, /, /projects, /parks and /usmap under the latter prefix all reached their matching heading and returned 200; internal navigation retained the correct prefix. Production has **not** been changed or validated against a new release.
- Independent browser review: all **18** route/width combinations for Parks, States, and Projects at 320, 375, 390, 768, 1440 and 1920 px passed geometry, loaded image, resource-error and automated axe checks. Both atlas skip links come first; named alternatives exist for tiny map features. Distinguish an automated pass from a real screen-reader assessment.
- Separately, Home, Projects and both products were tested at all five requested widths: 20/20 views, no horizontal overflow, broken rendered images, uncaught errors or runtime third-party requests. Actual touch/keyboard editing and reload tests use synthetic browser records only. Valid PNG exports were downloaded and inspected, not just previewed.
- Authentic baseline: 1440px / 390px browser screenshots for all four routes using original production bytes from 88 recorded HTTPS responses, plus equivalent Tony-preset screenshots for comparing old and new data displays. Direct requests to /projects, /parks and /usmap redirected to trailing slashes and then returned HTTP 404; the live SPA navigation did work. New emitted route documents fix this on the tested static hosts.
- For design selection (six concepts, eight criteria), three visual correction rounds, and evidence for the independent **92/100 Parks and 92/100 States**, see [design](../docs/travel-atlas-design.md) and [independent review](independent-design-review.md). See [asset credits](../docs/atlas-sources.md) for the NPS/Census provenance, and [QA](../qa/atlas/README.md) for rerunning the browser checks.

## Deployment safety and limits

The repository has zero GitHub Actions workflows and the current main SHA reports zero checks/status records. All six most recent public GitHub Pages deployment records referenced gh-pages, not main. The Jenkinsfile builds/tests/archives; its stage labelled Deploy only lists the archive. amplify.yml builds dist for the root domain, but it does not declare the remotely configured auto-branch creation or domain-to-branch mappings. Public production headers identified CloudFront. No AWS configuration, DNS, billing, remote branch, pull request or deployment was touched.

**Decision:** candidate is ready for a private review/staging preview. A local dedicated branch and verified Git bundle preserve the exact Git history without creating an external ref that might trigger an unverified deployment hook. Before publishing remotely, confirm the GitHub-connected Amplify branch mapping and auto-build rules from the authorized console. Before production, manually check Safari/iOS + VoiceOver, actual CDN compression, direct 200s, cache headers and route metadata. Small geographic features have named alternatives; press/touch still cannot show all dense markers at once. Field metrics, back/forward from every external browser, and multidevice synchronization have not been demonstrated. Do not merge or deploy without explicit authorization.
