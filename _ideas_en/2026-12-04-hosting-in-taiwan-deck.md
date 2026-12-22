---
title: Is Hosting in Taiwan Enough?
date: 2026-12-04
last_modified_at: 2026-12-23
category: SLIDES
locale: en-US
summary: "CHENG PENG’s slides from the December 4 dialogue on civil society and digital resilience in Taiwan and the Indo-Pacific. A server in Taiwan is the price of entry, not the answer: names, certificates, clocks and embedded files still answer from abroad. Full slide text and PDF."
og_description: "Your service is hosted in Taiwan; the cables go down. Does it still load? 23 of 300 well-known Taiwanese services had every name server offshore, and 57.5% of 287 certificates expire within 90 days without renewal. Slides from December 4, with an egress-blocked drill to run next week."
image: /assets/2026-DEC-04-hosting-in-taiwan-deck.jpg
image_width: 1600
image_height: 900
image_alt: "Title slide. Large black lettering on the left reads “Is Hosting in Taiwan Enough?” with the subtitle “Can Digital Services Stay Up When the Internet Disrupt?”. At lower left a code-window icon labelled “Your service hosted in Taiwan” sends out five lines, blue, green, orange, lime and magenta, across a dashed line into a pale blue area marked “Abroad”, where they end at “Names: DNS resolution”, “Certificates: TLS/PKI and trust”, “Clocks: time and validity windows”, “Embedded files: CDN and third-party embeds” and “Map tiles, licences: geo and media licensing”. Along the bottom, the CRC logo and “Cyborg Resilience Co-lab · Taiwan Network Resilience Report · Dec 4, 2026”."
author: CHENG PENG
author_slug: cheng
fulltext: fulltext/hosting-in-taiwan-deck.md
fulltext_kind: slides
download_url: /ideas/2026-12-04-hosting-in-taiwan-deck/is-hosting-in-taiwan-enough.pdf
download_name: CRC-Is-Hosting-in-Taiwan-Enough.pdf
download_size: 6.1 MB
tags:
  - Digital Resilience
  - Internet Outage
  - Outage Drill
  - Submarine Cables
  - Digital Critical Infrastructure
  - Hosting in Taiwan
  - DNS
  - TLS Certificates
  - Business Continuity Planning
  - Disaster Recovery Drill
  - Taiwan
about:
  - Availability of digital services during internet outages
  - Business continuity and disaster-recovery drills
  - Taiwan's internet infrastructure
mentions:
  - name: Open Culture Foundation (OCF)
    url: https://ocf.tw/
  - name: ARTICLE 19
    url: https://www.article19.org/
  - name: DSET
    url: https://dset.tw/
  - name: National Credit Card Center of R.O.C. (NCCC)
    url: https://www.nccc.com.tw/
  - name: Financial Information Service Co. (FISC)
    url: https://www.fisc.com.tw/
  - name: Atlassian
    url: https://www.atlassian.com/
  - name: Cloudflare
    url: https://www.cloudflare.com/
  - name: GitHub
    url: https://github.com/
  - name: GitLab
    url: https://about.gitlab.com/
citations:
  - name: "RFC 2308: Negative Caching of DNS Queries (DNS NCACHE)"
    url: https://www.rfc-editor.org/rfc/rfc2308
    publisher: IETF
  - name: "RFC 2181: Clarifications to the DNS Specification"
    url: https://www.rfc-editor.org/rfc/rfc2181
    publisher: IETF
---

[CHENG PENG](/en/team/cheng/) gave the talk “Is Hosting in Taiwan Enough?” on December 4 in the first session of [Civil Society for Resilient Connectivity in Taiwan and the Indo-Pacific](/en/events/2026-11-25-civil-society-indo-pacific-dialogue/), co-hosted by the Open Culture Foundation (OCF), ARTICLE 19 and DSET. These are the slides from that day, 48 in all.

The slides draw on the Taiwan Network Resilience Report that [CRC](/en/) is writing, and they ask whether hosting in Taiwan is enough. Their answer: a server in Taiwan is the price of entry, not the answer. Even hosted on the island, a service still reaches abroad to resolve its names (DNS), validate its certificates (TLS/PKI), keep its clocks, and load CDN and third-party embeds, map tiles and licences.

## Highlights

- **Three disruption levels, defined by effect, not cause**: 50% Degradation, Global Cutoff and Island Partition, simulated through ten scenarios that each have a precedent, such as the 2006 Hengchun earthquake and Tonga's loss of every cable in 2022.
- **A shared dependency takes services down together**: 23 of 300 well-known Taiwanese services had every name server offshore, among them banks, news media and transport.
- **Caches do not last long**: five minutes after the cut, half of address records had expired, and 86.6% after an hour; in the lab, 138 of 259 pages (53%) rendered normally and 61 could not resolve their own name.
- **The calendar keeps breaking things**: of 287 measured certificates on Taiwanese services, 5.9% expire with no renewals by day 30, 18.5% by day 47 and 57.5% by day 90; on day 13 the root's signature over .tw expires, and every .tw name fails at a validating resolver.
- **Push, payments and people**: push is lost in every posture, so build the pull path; a card at the counter clears through the domestic NCCC / FISC hub with a measure in place, while online checkout runs through gateways, 3-D Secure and issuer servers that are often foreign-operated. People are dependencies too: when a city is offline, someone has to be near the server to attach a keyboard.
- **Measure it with a drill**: run the egress-blocked drill next week, then bring the service up on a standby on the island, measure recovery time and data age, and come back. Taiwan publishes drill duties, and the report found no published account of how a Taiwanese switch-over drill went.

The interactive tool in the slides is CRC's [internet resilience dependency map](/en/pub/net-resil-report-2026/), where you can open each dependency at each disruption level and see what every preparation measure spends and how it could be abused. The drill cards come from [your 30-minute network survival guide](/en/ideas/2026-07-28-30-minute-network-survival-guide/).

To hear when the full report is ready, fill in the [report notification form](https://forms.gle/QnRJyzhagcoKR9JS9){: target="_blank" rel="noopener"}.
