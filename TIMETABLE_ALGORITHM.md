# Timetable Generation Algorithm - Issues Found

## Current Problems:
1. Theory subjects appearing for 2 hours instead of 1 hour
2. Not all 4 labs being scheduled
3. Labs not properly rotating across batches
4. Time slots not starting from configured start time

## Required Logic:

### Step 1: Create Time Slots
- Start from config.startTime (e.g., 9:00 AM)
- End at config.endTime (e.g., 5:00 PM)
- Each slot is 1 hour
- Format: "9:00 AM - 10:00 AM"

### Step 2: Mark Fixed Slots
- Lunch: 12:00 PM - 12:45 PM (one slot)
- Wednesday afternoon: HALF DAY (no classes after lunch)

### Step 3: Schedule Labs (Priority)
- Each lab is 2 CONSECUTIVE hours
- Schedule pattern:
  - Monday: Morning (9-11 AM)
  - Tuesday: Afternoon (2-4 PM)
  - Wednesday: Morning (9-11 AM)
  - Thursday: Afternoon (2-4 PM)
  
- For each lab day:
  - ALL batches get labs at SAME time
  - Each batch gets DIFFERENT lab
  - Rotation example with 4 labs, 3 batches:
    - Monday: A→Lab1, B→Lab2, C→Lab3
    - Tuesday: A→Lab2, B→Lab3, C→Lab4
    - Wednesday: A→Lab3, B→Lab4, C→Lab1
    - Thursday: A→Lab4, B→Lab1, C→Lab2

### Step 4: Fill Theory Courses
- Each theory course is 1 hour ONLY
- No same course in consecutive slots
- No same course twice on same day
- Distribute based on hours/week requirement

### Step 5: Add Break Notes
- Show "15-minute break" between periods (not taking a slot)
- Display in yellow row between time slots

## Expected Output:
- Labs: Merged 2-hour display (e.g., "9:00 AM - 11:00 AM")
- Theory: 1-hour slots
- All 4 labs visible for all batches
- Wednesday: Half day (only morning)
