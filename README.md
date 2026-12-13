# Give Chairs a Leg Up

*A lounge shaped by the collective memory of its occupants.*

## Overview

Give Chairs a Leg Up is an interactive cybernetic design experiment that explores how individual spatial interventions can form collective preferences and inform future architectural configurations.

The system learns from users' seating arrangements and applies the accumulated knowledge to both the original lounge and alternative spatial environments.

## Getting Started

1. Open a terminal in the project folder containing `index.html`.
2. Start a local server: `python3 -m http.server 8000`
3. Open http://localhost:8000 in your browser.

The local server command requires Python 3. The app runs in a modern browser with no third-party dependencies or external APIs.

## User Guide

### 01 — Learning Lab

- **New Group:** Set the number of occupants and generate a layout based on the current collective memory.
- **Move and Rotate:** Adjust individual chairs to express spatial preferences.
- **Submit Feedback:** Submit each intervention to update the collective memory and regenerate the remaining unsubmitted chairs.
- **Layout Comparison:** The default and learned layouts remain visible side by side in the Learning Lab. Both use the same deterministic sequence of candidate positions.
- **Memory Influence:** Move the slider from neutral targets (0%) to the learned preferences (100%). These targets guide chair orientation and layout scoring. In the original lounge, the slider also adjusts how much the location heatmap contributes to the score. Changing the slider leaves stored preferences unchanged.
- **Learning Rate:** Adjust how strongly each new intervention updates collective memory.
- **Memory Map:** Visualize historical seating preferences.
- **Reset Memory:** Clear accumulated feedback and restart the experiment.

### 02 — Design Application

- Select one of the three alternative lounge environments.
- Set the number of occupants and memory influence.
- Generate and compare layouts based on default and learned preferences.
- Examine how collective spatial preferences are transferred across different architectural configurations.

## Recommended Demo Sequence

1. Reset the collective memory.
2. Generate a group of four occupants.
3. Repeatedly move chairs toward the windows and submit feedback.
4. Observe changes in collective memory and seating arrangements.
5. Generate a new group to examine the influence of accumulated preferences.
6. Switch to Design Application and compare the default and learned layouts across different lounge environments.

## Data Storage

Collective memory is stored locally in the browser. No personal information is collected or transmitted to external servers.

## Technical Implementation

HTML, CSS, JavaScript, Canvas API, and LocalStorage.
