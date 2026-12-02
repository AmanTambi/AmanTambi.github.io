---
title: Wet-lab automation
short: Wet-lab automation
org: Carnegie Mellon University
role: MRSD capstone
period: Aug 2025 – May 2027
order: 4
featured: true
summary: It takes well plates through a liquid handler, a shaker and two plate readers, plans its own route, and gets itself out of trouble.
page_summary: false                 # the summary stays for the search description and the work list, not on the page
tags: [Mobile manipulation, Learned insertion, Task planning, Navigation]
media:
  type: video
  src: /media/lab/tile_home.mp4
  poster: /media/lab/tile_home.jpg
  alt: The robot and its orchestrator screen, side by side
hero:
  type: video
  src: /media/lab/hero_loop.mp4
  poster: /media/lab/hero_loop.jpg
  alt: The robot placing a plate (left) and its orchestrator screen (right), played at 4x
  full: /media/lab/run_4x.mp4
  full_poster: /media/lab/run_4x.jpg
  full_label: Watch the whole run
  full_note: 8 minutes at 4x. Three experiments, 32 minutes of real time.
highlights_big: true
highlights:
  - value: "38"
    label: experiments one robot can run; only the route through the stations changes
  - value: "95 %"
    label: of pick and place cycles finished without a person (456 of 480)
  - value: "99 %"
    label: of drives arrived without a person (455 of 458)
  - value: "15 h"
    label: of logged runs behind these numbers, 56 tasks, Nov 12–22
links: []
---
## One experiment is one route

The robot needs no chemistry. Each experiment on the lab's list is a fixed order of stations for one plate, and the planner turns that order into drives, picks and places.

<div class="routes">
<div class="route"><p class="route-name"><strong>Single pass</strong><span>16 experiments</span></p><p class="chain"><span>Hamilton</span><span>Shaker</span><span>Reader</span></p><p class="route-note">Prepare, mix, read once: how much DNA is in a sample.</p></div>
<div class="route"><p class="route-name"><strong>Multi-stage</strong><span>18 experiments</span></p><p class="chain"><span>Hamilton</span><span>Shaker</span><span>Hamilton</span><span>Shaker</span><span>Reader</span></p><p class="route-note">Reagents added in rounds, up to four: antibody tests such as ELISA.</p></div>
<div class="route"><p class="route-name"><strong>Time course</strong><span>4 experiments</span></p><p class="chain"><span>Hamilton</span><span>Shaker</span><span>Reader</span><span>Shaker</span><span>Reader</span></p><p class="route-note">Shake and read in turns: bacterial growth curves.</p></div>
</div>

Every route starts with a new plate from the dispenser and ends in the trash. Clear, black and white plates; reads on either reader.
{: .wide }

## How it works

<div class="tiles subtiles">
<a class="tile" href="/work/lab-automation/manipulation/"><div class="tile-media"><video class="media" data-autoplay muted loop playsinline preload="none" poster="/media/lab/tile_manipulation.jpg"><source src="/media/lab/tile_manipulation.mp4" type="video/mp4"></video></div><h3>Manipulation</h3><p>Find the plate, pick it, and seat it with a learned policy.</p></a>
<a class="tile" href="/work/lab-automation/planning/"><div class="tile-media"><video class="media" data-autoplay muted loop playsinline preload="none" poster="/media/lab/tile_search.jpg"><source src="/media/lab/tile_search.mp4" type="video/mp4"></video></div><h3>Planning</h3><p>Experiments chosen from the list become a goal; an anytime weighted A* finds the plan.</p></a>
</div>
