# AI notes

AI tool used: Claude (Anthropic), in the Claude app, from 22 Nov to 9 Dec 2026.

## What the student (T) did or decided

- Chose the question (can a small network recognise everyday sounds as well as people?) and the dataset (ESC-50).
- Wrote the guess before seeing any data: "I'm 60% sure the DNN beats the 81% human accuracy on the locked fold."
- Chose the split: folds 1–3 to train, fold 4 to choose settings, fold 5 locked until step 10.
- Wrote a prediction, with a confidence, before every run (steps 1–10), and kept them even when wrong.
- Ran every notebook on their own computer and GPU, and checked the outputs.
- Caught mistakes in the explanations (for example, that the jump from 49% to 87% mixed two changes: the input and the model), which led to an extra experiment.
- Wrote the interpretations and surprises for each step, and the thank-you text.
- Confirmed the final model choice in writing (step 9) before opening fold 5.
- Chose the website layout (following the course outline), the Stanford-style look, readability for people with weak eyesight, and interactive charts.

## What the AI did

- Planned the steps and explained each course idea in plain words, with analogies.
- Wrote all the notebook code (with a comment on every line), tested it on a copy of the data, and wrote the implementation notes.
- Suggested options at each decision point; the student picked.
- Wrote the Result lines from the student's outputs, and tidied the wording of the student's predictions and interpretations (the student accepted or rejected each change).
- Designed and wrote the website (App.tsx, App.css, results.json) and checked it with tools/check.mjs.
- Designed four logo options; the student chose the listening ear and the name "Machine vs. Ear". Made the thumbnail from it.
- Drafted the video script; the student reviewed it, asked for a neutral voice, the model's name, "kinds of sound" instead of "classes", and a short animation, and approved the final wording.
- Built the video (slides, the 5-second animation of how the CNN hears a sound, captions) and fitted it to the narration. The narration is an AI clone of the student's own voice, made by the student with ElevenLabs from the script; the AI shortened its pauses and sped it up 4.5% to fit 60 seconds.
- Wrote three extra notebook cells after the locked test, which the student ran: 10-7 (the CNN's guesses on fold 5, for the "Listen" section and the real probabilities in the strip and video), 10-8 (what each convolution layer outputs for one dog clip) and 7g (CNNs with 1, 2 and 3 layers, on folds 1–4 only). None of them changes the locked result; 10-7 and 10-8 check that they reproduce step 10 exactly before saving.
- Wrote cell 10-9, which the student ran: it exports how naive Bayes and logistic regression decided on the same dog clip, after checking both models reproduce step 10 exactly. Built the collapsible "How it decides, step by step" sections (Weeks 3 and 4) and the "Same dog bark, three models" summary from it; the student reviewed the content and asked for the formulas and worked examples.
- Added the interactive training curves, the layer viewer and the playable hardest sounds to the website, at the student's request. The sound clips are stored as numbers in app/sounds.json and played with the browser's built-in audio, because audio files are not allowed in the bundle.
