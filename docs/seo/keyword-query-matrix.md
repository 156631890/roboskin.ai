# RoboSkin.ai Keyword Query Matrix

Use this matrix to prevent keyword cannibalization. Do not create a new page when an existing canonical route already owns the intent.

Canonical owners and supporting routes are defined in the [keyword registry](../../config/keyword-intent-contract.json) and checked against actual routes and sitemap output by the [validator](../../scripts/lib/keyword-intent-contract.mjs). Editorial roles, priorities and measurement rules remain below.

## Strategic 20-cluster ownership

These are the agreed authority targets. Each cluster has one canonical owner; supporting pages add evidence and links without competing for the same definition-level intent.

| Tier | Keyword cluster | Page role |
| --- | --- | --- |
| 1 | robot skin | Primary technology and research definition. |
| 1 | tactile AI | Primary sensing-to-action intelligence pillar. |
| 1 | humanoid robot skin | Humanoid coverage, safety, hands, arms, and body stack. |
| 1 | robotic skin | Synonym intent consolidated into the robot-skin pillar. |
| 1 | robot tactile sensing | System-level sensing, representation, and control path. |
| 1 | tactile sensing robotics | Robotics sensing architecture and learning context. |
| 2 | tactile sensors for robots | Structured sensor directory; the guide supports selection workflow. |
| 2 | tactile sensor robot hand | Hand-level grasp, slip, and manipulation intent. |
| 2 | humanoid tactile sensing | Humanoid-specific tactile system intent. |
| 2 | electronic skin robotics | Electronic-skin materials and robotics use. |
| 2 | robot e-skin | E-skin terminology and technology route. |
| 2 | artificial skin for robots | Artificial-skin category and soft-skin applications. |
| 2 | tactile manipulation | Canonical contact-to-action and closed-loop manipulation pillar. |
| 2 | visuo-tactile manipulation | Canonical vision-touch fusion pillar; the guide owns world-model comparison intent. |
| 3 | tactile dataset robotics | Filterable, source-reviewed dataset directory. |
| 3 | tactile benchmark robotics | Structured benchmark directory; the guide owns sensor-comparison method. |
| 3 | whole body tactile sensing | Full-hand, arm, torso, and whole-body coverage. |
| 3 | soft tactile sensor | Soft-material sensor applications and design tradeoffs. |
| 3 | tactile foundation model | Model scope, representations, transfer, and evidence limits. |
| 3 | Physical AI tactile sensing | Touch as a perception and feedback channel for Physical AI. |

## High-interest robotics parent clusters

These broader routes capture higher-volume robotics interest without changing RoboSkin.ai into a generic robotics publication. Each parent must route readers and crawlers toward the tactile child pages that provide the site's distinctive evidence.

| Query cluster | Scope boundary |
| --- | --- |
| AI and robotics / AI in robotics / artificial intelligence and robotics | The parent owns the relationship between AI model roles and robot embodiment, control, action, and feedback. Supporting routes retain learning, VLA, model-transfer, prediction, and Physical AI intent. |
| humanoid robots / humanoid robotics | The parent owns the broad embodiment and research map. `/humanoid-robot-skin` remains canonical for skin, touch, and whole-body tactile sensing. |
| robot learning / robotics machine learning | The parent owns learning paradigms, robot data, sim-to-real, and evaluation. Tactile pages retain touch-specific dataset, model, and control intent. |
| robot VLA models / vision-language-action models | The parent owns the VLA definition and model-role map. Existing pages retain tactile-model and world-model comparison intent. |
| robot foundation models / generalist robot models | The parent owns broad model-role, pretraining, transfer, access, and evidence intent. VLA, predictive-world, and tactile-model pages retain their narrower technical roles. |
| robot manipulation / robotic manipulation | The parent owns broad task families and system evaluation. `/tactile-manipulation` retains the contact-to-action technical loop. |
| robot hands / robotic hands / dexterous robot hand | The parent owns hand-versus-gripper architecture, actuation, sensing, and evaluation. Tactile child pages retain sensor-specific and closed-loop touch intent. |
| robot safety / humanoid robot safety / industrial robot safety | The parent owns a scope-aware standards and system map. It does not replace a current standard, a risk assessment, certification, or legal advice. |
| robotics datasets / robot learning datasets | The parent owns broad embodiment-observation-action dataset evaluation. `/datasets` remains canonical for tactile-only dataset discovery. |
| robot world models / world models for robotics | The parent owns predictive-model roles and evaluation questions. Existing pages retain VLA, visuo-tactile comparison, and tactile-model intent. |
| robot teleoperation / teleoperation data robotics | The parent owns operator interfaces, synchronized demonstrations, data quality, and handoff into learning. It does not imply that teleoperation data alone proves autonomy. |

Do not create separate synonym pages for `humanoid robotics`, `robotic manipulation`, `VLA robotics`, or `generalist robotics foundation model` until Search Console proves a materially different intent.

## Priority query clusters

| Query cluster | Search intent | Measurement rule |
| --- | --- | --- |
| robot learning / imitation learning robotics | Explain how robots learn from demonstrations, rewards, datasets, simulation, and multimodal feedback. | Track broad robot-learning queries together; do not create separate thin pages for each learning method without GSC evidence. |
| robot hands / dexterous robot hands | Compare end-effector architecture, actuation, degrees of freedom, tactile coverage, control, and task evidence. | Track hand and gripper variants separately in GSC, but keep one canonical comparison owner until intent diverges. |
| robot safety / industrial robot safety | Understand the safety stack and the public scope of standards such as ISO 10218-1/-2:2025. | Review the current official standard page before every substantive update; never infer compliance from tactile sensing alone. |
| robotics datasets / robot learning datasets | Find the fields needed to judge embodiment, observations, actions, tasks, collection, splits, access, and license. | Keep tactile dataset searches on `/datasets`; use GSC landing pages to detect overlap before changing headings. |
| robot world models | Explain predicted state, action conditioning, planning role, uncertainty, and evaluation without equating all predictive policies. | Supporting paper briefs should link upward and preserve each paper's embodiment, tasks, baselines, and release status. |
| robot teleoperation / robot demonstration data | Explain how operator inputs become synchronized trajectories and where collection bias enters policy training. | Monitor teleoperation and imitation-learning variants together; do not claim learned autonomy without a separate evaluation. |
| physical ai robot skin | Define the broad Physical AI system and how robot skin supports contact feedback. | Track impressions and average position for the query and close variants. |
| humanoid robot tactile sensing | Explain tactile coverage, robot hands, slip, and contact feedback for humanoid robots. | Strengthen the canonical pillar before adding another humanoid overview. |
| embodied ai touch | Connect embodied or physical-world AI to tactile sensing and contact data. | Keep the broad definition on `/physical-ai`; keep tactile intent on `/physical-ai-touch`. |
| robot manipulation tactile sensor | Compare tactile sensing methods by contact-rich manipulation task. | Add evidence to the benchmark instead of creating sensor-by-sensor thin pages. |
| VLA and world-action model for robots | Explain where touch, contact prediction, VLA context, and world-action models meet robot planning. | Preserve the guide as the comparison route and use research briefs for individual papers. |
| physical ai tactile feedback | Explain contact feedback loops, pressure, slip, and response paths for Physical AI. | Keep this as a supporting feedback-loop page under the top-level pillar. |
| robot skin for physical ai | Explain robot skin as the tactile surface and contact layer for embodied systems. | If the homepage ranks instead, add a stronger internal link to `/robot-skin`. |
| tactile ai robot skin | Explain the AI workflow that turns robot skin signals into behavior. | Compare CTR between `/tactile-ai` and `/technology` before title changes. |
| robot touch data | Explain tactile logs, contact events, and touch signal datasets. | Add source-backed examples if impressions appear with low average position. |
| humanoid robot skin tactile sensor | Match application-level humanoid and hand sensing searches. | If `/research` ranks first, link from the ranking research page to the humanoid route. |
| tactile sensor benchmark | Find shared tactile evaluation suites, protocols, metrics, and evidence boundaries. | Keep the directory as canonical; use the guide for task-first sensor-comparison methodology. |
| tactile datasets robot learning | Find and evaluate tactile datasets by signals, collection unit, split, and transfer fit. | Update a database row only after verifying the primary source, access path, and license status. |
| tactile foundation models | Compare reusable tactile representations, policy roles, model scope, and transfer evidence. | Keep the exact foundation-model definition and representation comparison on this page. |
| visuo-tactile world models robot manipulation | Compare action-conditioned visual-tactile prediction, contact and slip state, rollout generation, planning, and control evidence. | Track visuo-tactile, tactile world model, robot world model, and contact-rich manipulation variants together; supporting paper pages must link back to this canonical comparison. |

## Canonical ownership rules

| Rule | Action |
| --- | --- |
| Two URLs receive impressions for the same query cluster | Keep the primary URL as the only page with exact-match heading language. Use supporting pages to link to it. |
| A supporting page has higher position than the primary URL | Add a short contextual link from the supporting page to the primary URL using descriptive anchor text. |
| A query has impressions but no clicks | Rewrite the title and meta description only after confirming the page is indexed and has at least 20 impressions. |
| A query has no impressions after 28 days | Improve internal links, add evidence, or add a relevant image before creating a new page. |
| A new related query appears in Search Console | Add it to this matrix before adding content. |

## Weekly review order

1. Check Google Search Console query data for the six priority query clusters.
2. Check Bing Webmaster Tools for matching query and AI Performance data when available.
3. Record whether answer engines cite the homepage, `/ai-robotics`, `/physical-ai`, or a guide page.
4. Change one thing at a time: internal link, heading evidence, title/meta, or new content.
5. Wait at least one full crawl cycle before making another change to the same URL.


## 2026-10-12 tactile long-tail content batch

English-language search observations are exploratory and not a country-controlled ranking survey. No search volume, difficulty score or GSC baseline was available for this batch; low competition is not established.

| Query | Distinct intent / measurement |
| --- | --- |
| how to choose a tactile sensor | Decision workflow and acceptance worksheet. Existing guide remains the sensor-output overview. Compare query-to-page impressions and worksheet engagement after publication. |
| tactile sensing minimally invasive surgery | Optical palpation versus magnetic force sensing, with study limits. Measure the parent page in GSC; fragments are not separate indexed URLs. |
| tactile super-resolution explained | Explain inferred contact detail, physical pitch and evaluation. Monitor the technology URL for relevant queries. |
| magnet-based tactile skin explained | Explain the deformation-to-field-to-estimate path. Monitor e-skin queries without creating a duplicate magnetic-skin page. |

Recheck on 2026-10-26 for discovery and query matching if published by 2026-10-12. Assess the first complete 28 days after actual publication against the previous complete 28 days with identical country/device/search-type filters. If impressions are sparse, extend the observation period. Do not interpret average position across changing queries as a causal effect of this batch. These are manual review dates, not scheduled automations.
