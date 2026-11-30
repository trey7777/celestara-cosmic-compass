# Requirements: CELESTARA Intelligence

## 1. Sky answers from real calculations
User story: as an explorer, I want to ask what I am looking at and get positions calculated for my place and time.
- WHEN an observer location is set THEN the system SHALL compute altitude and azimuth with astronomy-engine for the current UTC time.
- WHEN no location is set or coordinates are out of range THEN the system SHALL give no current positions.
- WHEN an object is below the horizon THEN the system SHALL say so and SHALL NOT describe it as visible.

## 2. Sourced history and myth
- WHEN a topic has a reference note THEN the system SHALL show it under "History & myth" with source links.
- WHEN a topic has no note THEN the system SHALL say so instead of inventing a story.

## 3. Labelled sections
- Every answer SHALL separate Astronomy, History & myth and CELESTARA fiction.
- Astrology questions SHALL be answered as a symbolic tradition, with no claim about personality or fate.

## 4. Player context
- WHEN asked about progress THEN the system SHALL report rank, XP, and what the next sphere still needs.
- WHEN asked about the companion THEN the system SHALL report its stats and its real home star.

## 5. Honest mode
- WHILE open-ended AI conversation is not connected THE system SHALL label answers as reference answers.
