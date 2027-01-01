# Sources

List every dataset and outside source here: its name, where you got it (a
link), and its license. Your agent should add to this as you go.

| Data | Where it came from | License |
| --- | --- | --- |
| ESC-50: Dataset for Environmental Sound Classification (2,000 five-second clips, 50 classes, 5 folds) | K. J. Piczak, 2015. https://github.com/karolpiczak/ESC-50 | CC BY-NC 3.0 |
| Human listener accuracy, 81.3% | Same paper: K. J. Piczak, "ESC: Dataset for Environmental Sound Classification", ACM Multimedia 2015 | (cited figure) |
| Human accuracy for each kind of sound (website "Listen" section) | ESC-50 listening-test results, `meta/esc50-human.xlsx` in the ESC-50 repository: https://github.com/karolpiczak/ESC-50 | CC BY-NC 3.0 |
| app/sounds.json: 14 ESC-50 clips from fold 5, resampled to 16 kHz, volume evened out, stored as 8-bit mu-law numbers | ESC-50 (above). Each clip comes from a Freesound recording, credited by its Freesound ID on the page (link: `https://freesound.org/s/<ID>/`). The 12 recordings (the fireworks and washing-machine cards each use two takes of one recording): 160614, 243635, 207836, 254832, 241846, 103415, 117250, 235956, 215445, 207811, 254160, 262957 | CC BY-NC 3.0 (ESC-50); see each Freesound page for the original recording's licence |
| Video narration | An AI clone of the student's own voice, made by the student with ElevenLabs | Student's own voice |
| app/results.json | Computed by me from ESC-50 in my own notebooks (steps 1–10, plus 10-7, 10-8 and 7g, which were run after the locked test and do not change it): accuracies, probabilities, calibration and bootstrap results. No simulated or invented numbers, except the step 3 alarm curve, which is calculated from Bayes' theorem with a hit rate of 0.95 and a false-alarm rate of 0.05. | same as ESC-50 |
