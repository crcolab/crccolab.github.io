### 1. Is Hosting in Taiwan Enough?

Can Digital Services Stay Up When the Internet Disrupt?

Your service, hosted in Taiwan, reaches abroad for:

- **Names**: DNS resolution
- **Certificates**: TLS/PKI and trust
- **Clocks**: time and validity windows
- **Embedded files**: CDN and third-party embeds
- **Map tiles, licences**: geo and media licensing

Cyborg Resilience Co-lab · Taiwan Network Resilience Report · Dec 4, 2026

### 2. Cyborg Resilience Co-lab

A network that joins research and practice to understand digital resilience where war, disaster and technology risk meet.

Founded in July 2025 by Mei-chun Lee, Associate Research Fellow at the Institute of Ethnology, Academia Sinica. Not a traditional research centre.

Researchers · Developers · Digital-rights workers · Artists

- **Drones**: emerging technology
- **Anthropological fieldwork**: digital ethnography and interviews
- **Network disruption**: decentralised communication and digital infrastructure (today’s talk)
- **Art practice**: creation, exhibitions and workshops

### 3. Three disruption levels, defined by effect, not cause

- **50% Degradation**: ~50% of bandwidth to the global internet lost; domestic network intact. Looks like a brownout.
- **Global Cutoff**: 100% of global bandwidth lost; the domestic network keeps working. Looks like a hard edge.
- **Island Partition**: The north cannot reach the south, and global access is gone too. Looks like a split between the halves.

### 4. Ten simulated scenarios, each with a precedent

**50% Degradation**

- Multi-Cable Loss: Hengchun earthquake, 2006 (applies directly)
- Gateway Throttle: Russia throttles Twitter, 2021: 130–150 kbps (applies partly)
- Compromised Transit: Kherson, 2022 (applies partly)

**Global Cutoff**

- Administrative Cutoff: Iran, 2019: 5–7% of normal connectivity (applies partly)
- All-Cable Loss: Tonga, 2022: reconnected after 38 days (applies partly)
- Satellite Trickle: Ukraine: Starlink 0.22–0.3% of traffic (applies partly)
- Protocol-Clock Cascade: .de key-rollover failure, May 2026 (in mechanism only)

**Island Partition**

- Partial-Access Partition: Kherson, via Crimea (applies partly)
- Single-City Isolation: Kherson, one upstream (applies partly)
- Site-Level Blackout: by construction from the level (applies directly)

### 5. Global Cutoff looks like a hard edge, whatever the cause

- **Tonga, 2022: every cable cut.** All-Cable Loss. Recovery means repair, or rebuild if landing stations go.
- **Iran, 2026: a government order.** Administrative Cutoff. Cables intact; recovery is political reversal.

### 6. “People may no longer know what a very slow connection feels like, only a page that in the end does not open.”

Paraphrased in the report from a research interview with a volunteer ambulance crew member with a Taipei fire brigade, 2026

### 7. “the connection out is usually what fails”

A city’s own network; the rest of the internet, abroad.

Research interview with a developer of a civilian-communications system deployed in wartime Ukraine, June 2026

### 8. 23 of 300 well-known Taiwanese services had every name server offshore

Banks, news media and transport all lead to name servers abroad, every one of them.

When a shared dependency fails, the services that rely on it fail together.

### 9. Is hosting in Taiwan enough?

A server in Taiwan is the price of entry, not the answer.

### 10. What one service sits on

Hosted on the island, it still fails to load as shipped.

Your users load your service: every line must hold (AND).

- DNS resolution: names
- TLS/PKI and trust: certificates
- Time holds: certificate validity
- CDN and third-party embeds: render-critical files
- Geo and media licensing: tiles, assist data, licences
- Access networks and address translation
- Delivery path: domestic origin

### 11. Cached names keep working until their lifetime runs out

Chart: answers (OK, SERVFAIL, No answer) by minutes after start, 0 to 110; a cache-only phase, then cache-expired.

### 12. Then the names run out

- The cut
- 5 min: half of address records expired
- 1 hour: 86.6% expired

**138** rendered normally (53%) · **60** the rest · **61** could not resolve their own name

### 13. Push is lost in every posture; build the pull path

- Platform push gateways: Apple’s answered at 132.8 ms, offshore
- Your origin: long-poll or server-sent events, with a cursor or event ID, randomised backoff and a connection cap

It reaches only a running app. A closed app on iOS or Android receives nothing.

### 14. The card at the counter clears; the checkout online does not

- Online checkout: gateway, 3-D Secure, issuer servers, often foreign-operated. Global Cutoff: lost
- A card at the counter: NCCC / FISC domestic hub, holds with a measure

At Island Partition the hub itself splits, and its host locations are unpublished. The fallback is a cash and stored-value float.

### 15. Certificates run out on a clock

Of 287 measured certificates on Taiwanese services, expired with no renewals:

- day 30: 5.9%
- day 47: 18.5%
- day 90: 57.5%

### 16. A Taiwan-hosted page failed on one certificate fetched abroad

`ERR_CERT_AUTHORITY_INVALID`

taaze.tw, hosted in Taiwan → leaf certificate, sent without its full chain → the missing intermediate, crt.sectigo.com (abroad)

The browser completes the chain from a foreign network at connection time. The fix: serve the full chain.

### 17. After the cut, the calendar keeps breaking things

- **1 h**: 1-hour ID tokens can no longer be validated (demonstrated)
- **1 d**: foreign CDN edges stop serving stale copies (12 h to 1 day) (documented)
- **7 d**: an isolated root instance reaches its expire timer; 1.7% of certificates expired (measured)
- **13 d**: the root’s signature over .tw expires: every .tw name fails at a validating resolver (demonstrated)
- **30 d**: Microsoft 365 Apps reduced mode; 5.9% of certificates expired (documented · measured)
- **47 d**: 18.5% of certificates expired (measured)
- **~70 d**: Chrome stops enforcing certificate transparency (documented)
- **90 d**: 57.5% of certificates expired; Entra refresh tokens reach their 90-day default (measured · documented)
- **180 d**: “KMS activations are valid for 180 days” (documented)

### 18. People are dependencies too

The admin; someone at the keyboard.

“if a city is totally offline our only recourse is to just wait … just have somebody on the ground looking like near the server who can actually go and attach a keyboard”

Research interview with a developer of a civilian-communications system deployed in wartime Ukraine, June 2026

### 19. One booking, edited on both sides of a partition

- Node A: confirmed
- Node B: cancelled
- Merged: one value shown, the other recorded only as a conflict

Convergence is not correctness.

### 20. Will people adopt a tool during the crisis?

A new tool for a crisis:

“no people joining because no people joining”
Research interview with a self-hoster who ran a Matrix server for about a year, June 2026

“when internet is done [= down] people will join and if it’s the only choice they don’t have other options”
Research interview with an experimenter who built and tested a three-node Wi-Fi mesh network, June 2026

The report follows the administrator of a Mastodon instance: people have to already have them. Do you agree?

### 21. LoRa mesh: the one direct urban link measured is about 500 m

- about 500 m: a direct urban link, measured
- 200 m to 5 km: a lab projection
- 8.7 km median, 105.6 km farthest: across relays and bridges
- 120 km, once: under chosen conditions

Taipei, 13 Aug 2026: channel use at one node. Firmware holds back periodic packets at 25%. 13.0% before → 20.1% during → peak 25.2%; 58% of texts were bot commands or replies.

“An ACK proves that the other node received it, and only a human reply proves that the person saw it.”
Public account by a practitioner who publishes videos on Meshtastic, August 2026 (the report’s translation)

### 22. The dependency map

What does my service sit on, and what happens to each dependency at each level?

1. Pick a capability
2. Pick a top event
3. Read its AND/OR gate
4. Open a dependency
5. Jump to each level

### 23. Open a dependency: one link to its trace at each level

### 24. The preparation measures: choose a level and a capability

Choose a level → Choose a capability → 91 measures narrow → Property traded away → Abuse case

### 25. Every measure names what it spends and how it could be abused

- **Property traded away**: what the measure spends: integrity, confidentiality, availability, possession, or nothing
- **Abuse case**: how an adversary could force or exploit it

### 26. The guided walk: four stops from a capability to a measure

Your users load your service → DNS resolution → Domestic resolution and cache survival → Site LAN, sync-when-possible

### 27. A continuity plan sets targets; a recovery drill measures them

Impact analysis (which activities matter most, and what they need) → Strategy (a standby site, where the recovery time needs one) → Plan (sets the targets) → Exercise (the disaster-recovery drill) → Review (an after-action report); corrective actions go back into the plan.

- **Business continuity plan**: keeps operations running through a disruption, and sets the targets
- **Disaster-recovery drill**: brings the service up on the island from what the team holds, measures it, and comes back

Recovery time objective (RTO) → Recovery time, measured\\
Recovery point objective (RPO) → Data age, measured

### 28. Put it in your next design review

- **Six organization profiles**: foreign-cloud SaaS, financial institution, retailer, hospital, media or civil society, hosting provider
- **Effort tiers by who has to say yes**: configuration change, build project, procurement, regulator or operator
- **The egress-blocked drill**: gives your organization its own row of the matrix

### 29. Run the egress-blocked drill next week

- **Choose a mode**: client-side rehearsal with the lab harness, or an egress block in staging, run at both bounds
- **Before the day**: every hostname from one normal week of logs; a control channel with no foreign egress; a way to remove the rule
- **During**: works / degraded / fails for each top event; every blocked host, mapped to its dependency; which admin tools still work
- **Stop if**: any effect on production; loss of the control channel; any clinical or safety effect
- **After**: restore, confirm the baseline; write your own row of the matrix; repeat after each fix

### 30. Then bring the service up on the island, and come back

Users; Primary (where the service runs today, abroad); Standby on the island (smaller, started from what the team holds).

- **Recovery time**: from the declared start of the switch-over to the first user served
- **Data age**: from the primary’s loss back to the newest record that came back
- **The return**: back to the primary, timed and recorded like the switch-over

### 31. Taiwan publishes drill duties, not drill results

- **Security level A**: a continuity drill on all core systems, once a year
- **Levels B and C**: the same drill, once every two years
- **Levels D and E**: no continuity drill listed
- **Member banks**: a yearly drill, records and a review meeting: an industry norm, not law

**0** published accounts found of how a Taiwanese switch-over drill went. Announcements report standby projects instead: a backup data centre for the stock exchange, due 2029, and a financial cyber-resilience blueprint.

In the report’s reading, three of the six organization profiles carry no drill duty: the software company on a foreign cloud, the retailer, the media or civil-society group.

### 32. What gets announced instead: a backup data centre, due 2029

30 July 2026: The Taiwan Stock Exchange and Chunghwa Telecom sign for a backup data centre at Chunghwa Telecom’s Taichung base, due 2029.

The announcement reports no drill and no switch-over time.

Photo: Taiwan Stock Exchange, via Economic Daily News

### 33. Before the day: a standing kit on the island

An answer from Taiwan is not an origin in Taiwan: 245 of 299 front pages answered on the island, and no origin behind the 123 on-island edges proved to be there.

- **A name**: a .tw domain, name servers answering from Taiwan, a short lifetime on the switching record
- **A certificate**: from a domestic certificate authority, issued before the day
- **A standby**: small and always on, on a local cloud or colocation site with its control plane in Taiwan
- **Data**: a copy brought home hourly to daily; a replica across the partition line
- **Control paths**: staff access, alerts and pages that do not end abroad
- **Power, a second line**: rack power and fuel terms; an access line from another carrier

Publish the backup name before the drill, not during it: a resolver may cache the answer that the name does not exist, and RFC 2308 suggests one to three hours as a limit.

### 34. Three sizes of drill, and what each one proves

- **Tabletop**: Discussion only; touches no system. The team knows the steps and roles, and where it does not. Cannot show that backups restore.
- **Restore test**: Load a backup into a working service. The backup restores, and how old its data is. Cannot show full live operation.
- **Switch-over**: Take the primary offline; serve users from the standby in Taiwan. Users can be served from the island, and how long the move took. The engineer’s suggestion: stay a week, verify everything, switch back.

### 35. Take the whole primary away, not one part of it

**Cloudflare** never took the whole third facility offline; when it lost power, missed dependencies took down the control plane and analytics (tested offline, tested offline, only partly tested; 2 Nov 2023: power lost).

**14 days.** Atlassian, April 2022, could restore any single data store, but not a large set of customer sites with their connected products together; some outages lasted up to 14 days.

Published failover times stay inside one cloud: about 60 s for Cloud SQL, 60 to 120 s for RDS Multi-AZ. None covers leaving a foreign cloud for a standby in Taiwan. The drill measures that.

### 36. Atlassian, 2022: every data store could be restored; the sites together took up to 14 days

Restoration as a share of affected users, day by day, from the outage on 5 April. Atlassian could restore any single data store to a point in time, but not a large set of customer sites with their connected products together.

### 37. The switch-over, in order

Lower record lifetimes → Stop the primary → Finish replication → Copy the latest data → Start the standby → Promote the database → Switch DNS → First user served → The return. Recovery time runs from stopping the primary to the first user served.

- **Lower the switching record’s lifetime at least one old lifetime before the drill.** A lifetime is a ceiling, not a promise (RFC 2181). The root’s record for .tw lives 24 hours.
- **Promotion is a decision a named person takes** after replication catches up and the old primary stops; then run the application against it, not only the database.
- **Run it once with warm caches and once with cold**: at the lab’s upper bound, 180 of 259 pages worked with warm caches and 138 with cold ones.

### 38. Two outages behind the drill’s rules

- **GitHub, October 2018**: the failover tool promoted primaries on the other coast; unreplicated writes stayed behind. 43 s network cut; 24 h 11 min degraded.
- **GitLab, January 2017**: no usable backup when needed; the dump job had been failing unseen. About 18 h to copy the data, at about 60 Mbps.

So the drill makes promotion a named person’s decision, and times the copy and the start-up as separate steps. A copy already on the island removes the longest step.

### 39. GitHub, 2018: the broken topology, and the plan to fail forward, then back

- Primaries promoted on the other coast; replication back broken
- The return: restore, synchronize, fail back, churn through the backlog

### 40. GitLab, 2017: the database gone just before midnight, then a slow copy back

Copying the data back from a staging copy took around 18 hours, at about 60 Mbps. GitLab’s own disk-usage panel, published in its incident notes that night. No backup method could restore the database in time.

### 41. One record sheet: the numbers a continuity plan lacks

- **Recovery time**: first user served minus declared start
- **Data age**: primary lost minus newest record restored
- **Nine step rows below**: manual steps, missing credentials, foreign hosts, stop conditions

### 42. Run it at each level: each proves something different

- **50% Degradation**: Slow offshore flows; do not block them. Pass: it degrades gracefully, and the team chooses not to switch. Modelled slow tail, 38 offshore-served pages: 4 s, 7.2 s, 12.4 s.
- **Global Cutoff**: Block all foreign egress; start from the copy in Taiwan. Pass: the standby starts with no foreign reach. Pages working, warm: 74 strict, 180 if island edges serve. Cold: 0, 46, 138.
- **Island Partition**: Cut the link between the halves as well. Pass: each half serves its own users; only one half writes any record. No lab run at this level: the report’s reading.

### 43. Taiwan’s 2026 exercise already throttled mobile data for 30 minutes

- A public drill at reduced capacity on the access side, not a model of international loss
- 10 and 13 August; calls, SMS and emergency numbers unaffected

### 44. Rehearse the users, not only the servers

Users → Maintenance page (its only job: a 302 redirect to the backup name) → Backup address (shown to users monthly, brought up monthly or quarterly so they remember where to look)

- Learned in ordinary times, from the service’s own channel
- A name under the service’s own domain
- A valid certificate for that name
- The same sign-in and second factor as the primary

**An unfamiliar backup address is an opening for phishing.** Anyone who sees a switch-over announced can publish a look-alike. Announce the drill’s window in advance, so a switch-over is not read as an incident.

### 45. Before a drill, tell people it is coming; after it, write down what stalled

- **Announce the window**: so a switch-over in a drill is not read as an incident
- **Record what stalled most**: a real outage gives no advance notice

Cards from the presenting group’s public guide to the 2026 throttling drill

### 46. Cold start: from a USB stick to working HTTPS

Install media → Linux → Network → A .tw name → A TWCA certificate → HTTPS, checked from a phone

The engineer’s estimate: a few hours by hand, if everything goes smoothly. The drill replaces the estimate with a measured time, without the cloud and without online AI assistants.

Your build reaches the npm registry and the Docker Hub blob store, and abroad PyPI, GitHub, crates.io and the Docker Hub registry API.

### 47. What would change the report’s mind

- **Do island edges of foreign networks keep serving when cut off?** decides where a real cutoff lands between 29% and 69%
- **Where do the origins sit?** no origin behind 123 on-island edges was shown to be on the island
- **Other vantages and mobile networks**: everything so far comes from one fixed line on one night, IPv4
- **Resolvers that serve stale names for hours**: would change the cold-DNS reading

“there’s weirdly like a lot of precedent now in the past few years not a lot of lessons learned”

Research interview with a developer of a civilian-communications system deployed in wartime Ukraine, June 2026

### 48. Notify me when the full report’s ready · Get today’s deck

crc@cpeng.me

Cyborg Resilience Co-lab · g0v DigiResiTh0n · Icons by Hilmy Abiyyu A. from Flaticon
